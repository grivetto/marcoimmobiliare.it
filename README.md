# Real Estate Marco Grivetto (`marcoimmobiliare.it`)

Sito istituzionale e catalogo immobiliare di **Marco Grivetto** (*Consulente Immobiliare — Royal Team Immobiliare*, P.IVA `10140700013`) per le sedi di **Torino** e **Asti**, ottimizzato sia per desktop sia per dispositivi mobili.

## Struttura delle Versioni

- **Root (`/`)** — Edizione *Belgrade Arbor Architecture & Living*
  - Hero video architettonico in apertura con preloader, sezione `#Introduction` adattiva con clip SVG, calcolatore di rendimento investimenti, banner privacy compatto mobile-first e catalogo proprietà Royal Team Immobiliare (`29` in vendita + `5` in affitto) su tutte le 8 pagine (`/`, `/chi-siamo/`, `/appartamenti-in-vendita/`, `/investi-con-noi/`, `/investimenti-immobiliari-in-corso/`, `/investimenti-immobiliari-conclusi/`, `/contatti/`, `/blog/`).
- **Versione V1 (`/v1/`)** — Edizione *Realevate Architectural* (reverse-engineered con **REA** da `realevate.agency`)
  - Preloader navy `#1F2B5E` con sequenza fotografica e contatore numerico, canvas bianco minimale con marquee cinetico orizzontale *Elevare l’Abitare* attraversato dalla cornice architettonica quadrata.
  - Cassetto superiore *La Nostra Selezione* (`::`) con push dello stage e 4 mondi cromatici (*Torino & Città* `#222A4C`, *Ville & Colline* `#36614D`, *Asti & Reddito* `#2D1C2D`, *Dimore Rare* `#1C181D`).
  - Capitoli editoriali su griglia a 12 colonne, catalogo interattivo completo dei 34 immobili con filtri/ricerca/ordinamento, citazione editoriale e sezione contatti *Parliamone.* con copia email rapida e WhatsApp diretto.
- **Versione V2 (`/v2/`)** — Edizione *Privy Collection B*
  - Motore desktop a inerzia con *magnetic gravity wells* (`v2/assets/js/privy-scroll.js`), trittico `#about`, slider *I Sei Pilastri* e catalogo completo da 34 immobili.
- **Versione V3 (`/v3/`)** — Edizione *Sobha Privy Collection — 12 Capitoli* (reverse-engineered con **REA** da `sobha-privy-collection.com`)
  - Architettura completa in 12 sezioni con inversione automatica dell'header `.ui-dark` / `.ui-light`, tipografia calligrafica + serif neoclassico ad alto contrasto, pulsante circolare di scorrimento e card `3D Apri la Mappa`.
  - Collage asimmetrico parallax a 4 cornici (`#about`), intermezzi chiaroscurali (*Alcune Creazioni Meritano un Posto*, *Sublime*), *I Tre Mondi* con crossfade dinamico (`#collection`), stage interattivo *I Sette Principi* (`01 — 07`, `#tenets`), catalogo obsidian completo delle 34 dimore (`#selection`), mappa assiale `1 — 4` Torino–Monferrato–Asti (`#locations`), visione consulenziale (`#the-idea`), registro riservato (`#contact`) e footer aurora con marquee infinito.

## Pubblicazione Automatica (GitHub Actions -> FTP)

Ogni `push` sul branch `main` del repository `https://github.com/grivetto/marcoimmobiliare.it` attiva automaticamente il workflow [`.github/workflows/deploy-ftp.yml`](.github/workflows/deploy-ftp.yml):
- Esegue [`.github/scripts/deploy_ftp.py`](.github/scripts/deploy_ftp.py) usando i secret cifrati del repository (`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`).
- Pubblica in `/www/` i file statici modificati rispetto al commit precedente (o l'intero sito se avviato manualmente via `workflow_dispatch` con `full_sync: true`), verificando la dimensione esatta in byte tramite `FTP SIZE` e controllando `HTTP 200` su:
  - `https://www.marcoimmobiliare.it/`
  - `https://www.marcoimmobiliare.it/v1/`
  - `https://www.marcoimmobiliare.it/v2/`
  - `https://www.marcoimmobiliare.it/v3/`
- Specchiato inoltre via container Docker (`Dockerfile` + `nginx.conf`) per Google Cloud Run (`europe-west1`).

## Contatti Ufficiali (`grivetto.it`)

- **Consulente**: Marco Grivetto — Royal Team Immobiliare (`P.IVA 10140700013`)
- **Ufficio Torino**: C.so Casale 319, 10132 Torino (TO)
- **Ufficio Asti**: Via Brofferio 109, 14100 Asti (AT)
- **Telefono / WhatsApp**: `+39 347 0034777` (`347.0034777`)
- **Email**: `marco@royalteam-immobiliare.it` · `marco@grivetto.it`
- **PEC**: `marcodg1@pec.it`
- **vCard**: `/marco-grivetto.vcf`
