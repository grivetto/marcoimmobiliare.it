#!/usr/bin/env python3
"""
Automated FTP publisher for marcoimmobiliare.it (TB-Hosting /www/).
- Cleans up any auto-provisioned hosting/WordPress root hijacker files (index.php, wp-*.php, xmlrpc.php)
- Publishes .htaccess (DirectoryIndex index.html) and static site files
- Verifies exact byte sizes via FTP SIZE
- Runs content-verified HTTPS health checks confirming "Marco Grivetto" on /, /v1/, /v2/, /v3/
"""

import ftplib
import http.client
import os
import subprocess
import sys
import time
import urllib.parse

SKIP_ROOT_FILES = {
    "Dockerfile",
    ".dockerignore",
    "nginx.conf",
    "metadata.json",
    "README.md",
    "LICENSE",
}

ALLOW_ROOT_DOTFILES = {
    ".htaccess",
}

ROGUE_ROOT_FILES = (
    "index.php",
    "default.html",
    "default.htm",
    "index.htm",
    "wp-activate.php",
    "wp-blog-header.php",
    "wp-comments-post.php",
    "wp-config-sample.php",
    "wp-cron.php",
    "wp-links-opml.php",
    "wp-load.php",
    "wp-login.php",
    "wp-mail.php",
    "wp-settings.php",
    "wp-signup.php",
    "wp-trackback.php",
    "xmlrpc.php",
    "readme.html",
    "license.txt",
)


def is_publishable(rel_path: str) -> bool:
    norm = rel_path.replace("\\", "/").lstrip("./")
    if norm in ALLOW_ROOT_DOTFILES and os.path.isfile(norm):
        return True
    parts = norm.split("/")
    if not parts or any(p.startswith(".") for p in parts):
        return False
    if parts[0] in {".git", ".github"}:
        return False
    if norm in SKIP_ROOT_FILES or parts[-1] in SKIP_ROOT_FILES:
        return False
    return os.path.isfile(norm)


def collect_all_publishable() -> list[str]:
    out = []
    for dotfile in sorted(ALLOW_ROOT_DOTFILES):
        if os.path.isfile(dotfile):
            out.append(dotfile)
    for dirpath, dirnames, filenames in os.walk("."):
        dirnames[:] = sorted(d for d in dirnames if not d.startswith("."))
        for fn in sorted(filenames):
            if fn.startswith("."):
                continue
            rel = os.path.relpath(os.path.join(dirpath, fn), ".").replace("\\", "/")
            if is_publishable(rel):
                out.append(rel)
    return out


def commit_exists(sha: str) -> bool:
    if not sha or set(sha) == {"0"}:
        return False
    res = subprocess.run(
        ["git", "cat-file", "-e", f"{sha}^{{commit}}"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return res.returncode == 0


def collect_changed_publishable(before_sha: str, current_sha: str) -> list[str]:
    res = subprocess.run(
        ["git", "diff", "--name-only", "--diff-filter=ACMR", before_sha, current_sha],
        capture_output=True,
        text=True,
        check=True,
    )
    changed = [line.strip() for line in res.stdout.splitlines() if line.strip()]
    out = sorted(p for p in changed if is_publishable(p))
    if ".htaccess" not in out and os.path.isfile(".htaccess"):
        out.insert(0, ".htaccess")
    return out


def connect_ftp(host: str, user: str, password: str) -> ftplib.FTP:
    ftp = ftplib.FTP(timeout=60)
    ftp.connect(host, 21)
    ftp.login(user, password)
    ftp.set_pasv(True)
    ftp.voidcmd("TYPE I")
    return ftp


def ensure_remote_dir(ftp: ftplib.FTP, remote_dir: str) -> None:
    parts = [p for p in remote_dir.split("/") if p]
    cur = ""
    for part in parts:
        cur += "/" + part
        try:
            ftp.mkd(cur)
        except ftplib.error_perm:
            pass


def purge_rogue_root_files(ftp: ftplib.FTP, remote_root: str) -> list[str]:
    removed = []
    for fname in ROGUE_ROOT_FILES:
        rpath = f"{remote_root}/{fname}"
        try:
            ftp.delete(rpath)
            removed.append(fname)
            print(f"  Removed conflicting remote root file: {rpath}")
        except ftplib.all_errors:
            pass
    return removed


def verify_https_endpoint(host: str, path: str) -> tuple[str, int]:
    cur_host = host
    cur_path = path
    for _hop in range(4):
        conn = http.client.HTTPSConnection(cur_host, timeout=25)
        try:
            conn.request(
                "GET",
                cur_path,
                headers={
                    "User-Agent": "marcoimmobiliare-ci/2.0",
                    "Cache-Control": "no-cache",
                    "Connection": "close",
                },
            )
            resp = conn.getresponse()
            body = resp.read().decode("utf-8", errors="replace")
            status = resp.status
            loc = resp.getheader("Location")
        finally:
            conn.close()

        if status in (301, 302, 307, 308) and loc:
            parsed = urllib.parse.urlparse(loc)
            cur_host = parsed.netloc or cur_host
            cur_path = (parsed.path or "/") + (f"?{parsed.query}" if parsed.query else "")
            continue

        full_url = f"https://{host}{path}"
        if status != 200:
            raise RuntimeError(f"Unexpected HTTP {status} for {full_url}")
        if "Marco Grivetto" not in body:
            raise RuntimeError(
                f"Content check failed for {full_url}: expected 'Marco Grivetto' in HTML title/body"
            )
        return full_url, status

    raise RuntimeError(f"Too many redirects while checking https://{host}{path}")


def main() -> int:
    host = os.environ["FTP_SERVER"]
    user = os.environ["FTP_USERNAME"]
    password = os.environ["FTP_PASSWORD"]
    remote_root = os.environ.get("REMOTE_ROOT", "/www").rstrip("/")
    before_sha = os.environ.get("BEFORE_SHA", "").strip()
    current_sha = os.environ.get("CURRENT_SHA", "HEAD").strip() or "HEAD"
    full_sync = os.environ.get("FULL_SYNC", "false").lower() == "true"

    if full_sync or not commit_exists(before_sha):
        print("Mode: FULL_SYNC (uploading all publishable site files)")
        targets = collect_all_publishable()
    else:
        print(f"Mode: INCREMENTAL ({before_sha[:8]}..{current_sha[:8]})")
        targets = collect_changed_publishable(before_sha, current_sha)

    ftp = connect_ftp(host, user, password)
    ensure_remote_dir(ftp, remote_root)
    removed_rogue = purge_rogue_root_files(ftp, remote_root)

    if not targets:
        print("No publishable static files changed in this commit.")
    else:
        print(f"Publishing {len(targets)} file(s) to {host}:{remote_root}/ ...")
        created_dirs: set[str] = {remote_root}

        for idx, rel in enumerate(targets, 1):
            remote_path = f"{remote_root}/{rel}"
            remote_dir = os.path.dirname(remote_path)
            if remote_dir not in created_dirs:
                ensure_remote_dir(ftp, remote_dir)
                created_dirs.add(remote_dir)

            local_size = os.path.getsize(rel)
            uploaded = False
            last_err = None
            for attempt in range(1, 4):
                try:
                    with open(rel, "rb") as fp:
                        ftp.storbinary(f"STOR {remote_path}", fp, blocksize=65536)
                    remote_size = ftp.size(remote_path)
                    if remote_size != local_size:
                        raise RuntimeError(
                            f"Byte-size mismatch for {rel}: local={local_size} remote={remote_size}"
                        )
                    print(f"  [{idx}/{len(targets)}] {rel} ({remote_size} B) OK")
                    uploaded = True
                    break
                except Exception as exc:
                    last_err = exc
                    print(f"  Retry {attempt}/3 for {rel}: {exc}")
                    try:
                        ftp.quit()
                    except Exception:
                        pass
                    ftp = connect_ftp(host, user, password)
                    ensure_remote_dir(ftp, remote_dir)

            if not uploaded:
                raise RuntimeError(f"Failed to upload {rel}: {last_err}")

    try:
        ftp.quit()
    except Exception:
        pass

    time.sleep(3)

    live_paths = ("/", "/v1/", "/v2/", "/v3/")
    checked_rows = []
    for attempt in range(1, 4):
        try:
            checked_rows.clear()
            for check_host in ("marcoimmobiliare.it", "www.marcoimmobiliare.it"):
                for path in live_paths:
                    full_url, status = verify_https_endpoint(check_host, path)
                    print(f"Post-deploy check: HTTP {status} (content OK) -> {full_url}")
                    checked_rows.append((full_url, status))
            break
        except Exception as exc:
            if attempt == 3:
                raise
            wait_s = attempt * 6
            print(f"Health-check retry {attempt}/3 after {wait_s}s ({exc})...")
            time.sleep(wait_s)

    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        mode_label = "FULL_SYNC" if (full_sync or not commit_exists(before_sha)) else "INCREMENTAL"
        with open(summary_path, "a", encoding="utf-8") as sf:
            sf.write("## Pubblicazione `marcoimmobiliare.it` completata\n\n")
            sf.write(f"- **Modalità**: `{mode_label}`\n")
            sf.write(f"- **Commit**: `{current_sha[:8]}`\n")
            sf.write(f"- **File caricati via FTP**: `{len(targets)}`\n")
            if removed_rogue:
                sf.write(f"- **File di default/WordPress rimossi da `/www`**: `{', '.join(removed_rogue)}`\n")
            sf.write("\n| Edizione / URL | Stato HTTP & Contenuto |\n|---|---|\n")
            for u, code in checked_rows:
                sf.write(f"| {u} | `HTTP {code}` (`Marco Grivetto` verificato) |\n")

    return 0


if __name__ == "__main__":
    sys.exit(main())
