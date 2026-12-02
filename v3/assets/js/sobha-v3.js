/* ==========================================================================
   Real Estate Marco Grivetto — V3 (Sobha Privy Collection 12-Chapter Engine)
   ========================================================================== */

(function () {
  'use strict';

  var properties = Array.isArray(window.PRIVY_PROPERTIES) ? window.PRIVY_PROPERTIES.slice() : [];

  function classifyV3(p) {
    var tags = [];
    var loc = (p.location || '').toLowerCase();
    var title = (p.title || '').toLowerCase();
    var surf = Number(p.surface_num) || 0;
    var price = Number(p.price_num) || 0;

    if (
      title.indexOf('villa') !== -1 ||
      title.indexOf('palazzo') !== -1 ||
      title.indexOf('casa singola') !== -1 ||
      title.indexOf('bifamiliare') !== -1 ||
      surf >= 180
    ) {
      tags.push('mansions');
    }
    if (loc === 'torino' || loc === 'venaria reale' || loc === 'volpiano') {
      tags.push('torino');
    }
    if (loc !== 'torino' && loc !== 'venaria reale' && loc !== 'volpiano' && loc !== 'rapallo') {
      tags.push('asti');
    }
    if (p.category === 'In Vendita' && price > 0 && price <= 100000) {
      tags.push('entry');
    }
    return tags;
  }

  properties.forEach(function (p) {
    p._v3tags = classifyV3(p);
  });

  /* 1. Header Polarity & Scroll Progress + Section 2 4-Card Parallax */
  var header = document.getElementById('sobha-header');
  var progressBar = document.getElementById('sobha-progress-bar');
  var themedSections = document.querySelectorAll('[data-polarity]');
  var parallaxFrames = document.querySelectorAll('[data-parallax-speed]');

  function updateOnScroll() {
    var scrollTop = window.scrollY || window.pageYOffset || 0;
    var docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var pct = Math.max(0, Math.min(100, (scrollTop / docHeight) * 100));
    if (progressBar) {
      progressBar.style.width = pct.toFixed(2) + '%';
    }

    var activePolarity = 'dark';
    var probeY = 44;
    themedSections.forEach(function (sec) {
      var r = sec.getBoundingClientRect();
      if (r.top <= probeY && r.bottom > probeY) {
        activePolarity = sec.dataset.polarity || 'dark';
      }
    });

    if (header) {
      header.classList.toggle('is-light', activePolarity === 'light');
      header.classList.toggle('is-dark-scrolled', activePolarity === 'dark' && scrollTop > 40);
    }

    if (window.innerWidth > 720) {
      var vh = window.innerHeight || 800;
      parallaxFrames.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom > -200 && r.top < vh + 200) {
          var speed = parseFloat(el.dataset.parallaxSpeed || '0');
          var offset = ((r.top - vh * 0.5) / vh) * speed;
          el.style.setProperty('--py', offset.toFixed(1) + 'px');
        }
      });
    }
  }

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  window.addEventListener('resize', updateOnScroll, { passive: true });
  updateOnScroll();

  /* 2. Intro Circle Scroll Button */
  var scrollDownBtn = document.getElementById('s1-scroll-down');
  if (scrollDownBtn) {
    scrollDownBtn.addEventListener('click', function () {
      var about = document.getElementById('about');
      if (about) about.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* 3. Fullscreen 6-Chapter Menu */
  var chapterMenu = document.getElementById('chapter-menu');
  document.querySelectorAll('[data-open-chapters]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (chapterMenu) {
        chapterMenu.classList.add('is-open');
        chapterMenu.setAttribute('aria-hidden', 'false');
      }
    });
  });
  function closeChapterMenu() {
    if (chapterMenu) {
      chapterMenu.classList.remove('is-open');
      chapterMenu.setAttribute('aria-hidden', 'true');
    }
  }
  document.querySelectorAll('[data-close-chapters]').forEach(function (btn) {
    btn.addEventListener('click', closeChapterMenu);
  });
  if (chapterMenu) {
    chapterMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeChapterMenu);
    });
  }

  /* 4. Section 6 — Three Worlds Crossfade & Filter Jump */
  var worldPillars = document.querySelectorAll('[data-world-pillar]');
  var worldBgs = document.querySelectorAll('[data-world-bg]');

  worldPillars.forEach(function (pillar) {
    pillar.addEventListener('mouseenter', function () {
      var idx = pillar.dataset.worldPillar;
      worldPillars.forEach(function (p) { p.classList.toggle('is-active', p === pillar); });
      worldBgs.forEach(function (bg) { bg.classList.toggle('is-active', bg.dataset.worldBg === idx); });
    });
    pillar.addEventListener('click', function () {
      var filter = pillar.dataset.worldFilter || 'all';
      setCatalogFilter(filter);
      var sel = document.getElementById('selection');
      if (sel) sel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* 5. Section 8 — Seven Tenets Interactive Benchmark */
  var TENETS = [
    {
      idx: '01 — 07',
      title: 'Spazi Ampi e Ariosi',
      desc: 'Oltre le metrature convenzionali: dalle residenze cittadine ottimizzate fino alle ville di 500 m² e ai palazzi storici di 900 m² capaci di accogliere progetti familiari o ricettivi di ampio respiro.',
      img: '/assets/images/properties/Mgrv0131.png'
    },
    {
      idx: '02 — 07',
      title: 'Indirizzi Riconoscibili',
      desc: 'Posizioni selezionate lungo l’asse Torino — Monferrato — Asti, con presidio diretto dalle sedi di Corso Casale 319 a Torino e Via Brofferio 109 ad Asti.',
      img: '/assets/images/properties/Mgrv0137.jpg'
    },
    {
      idx: '03 — 07',
      title: 'Qualità Costruttiva',
      desc: 'Attenzione alle strutture portanti, ai materiali autentici piemontesi, agli affacci liberi e al potenziale di riqualificazione energetica e architettonica.',
      img: '/assets/images/properties/Mgrv0128.jpg'
    },
    {
      idx: '04 — 07',
      title: 'Luce e Proporzioni',
      desc: 'Esposizione solare, doppi o tripli affacci, corti interne e giardini riservati che trasformano la vivibilità quotidiana in esperienza duratura.',
      img: '/assets/images/properties/Mgrv0015.jpg'
    },
    {
      idx: '05 — 07',
      title: 'Solidità Patrimoniale',
      desc: 'Ogni valutazione nasce dall’incrocio tra valori reali di compravendita, domanda locativa verificata e margini di rivalutazione nel medio-lungo periodo.',
      img: '/assets/images/properties/Mgrv0114.jpg'
    },
    {
      idx: '06 — 07',
      title: 'Consulenza Sartoriale',
      desc: 'Un unico interlocutore dedicato — Marco Grivetto (Royal Team Immobiliare) — per verifiche urbanistiche, negoziazione trasparente e accompagnamento al rogito.',
      img: '/assets/images/properties/Mgrv0143.jpg'
    },
    {
      idx: '07 — 07',
      title: 'Riservatezza Assoluta',
      desc: 'Gestione discreta delle trattative riservate su palazzi d’epoca, compendi cielo-terra e dismissioni patrimoniali familiari o commerciali.',
      img: '/assets/images/properties/Mgra0105.jpg'
    }
  ];

  var tenetBtns = document.querySelectorAll('[data-tenet-index]');
  var tenetImg = document.getElementById('tenet-stage-img');
  var tenetCounter = document.getElementById('tenet-stage-counter');
  var tenetTitle = document.getElementById('tenet-stage-title');
  var tenetDesc = document.getElementById('tenet-stage-desc');

  tenetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = parseInt(btn.dataset.tenetIndex || '0', 10);
      var t = TENETS[i] || TENETS[0];
      tenetBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      if (tenetImg) tenetImg.src = t.img;
      if (tenetCounter) tenetCounter.textContent = 'Principio ' + t.idx;
      if (tenetTitle) tenetTitle.textContent = t.title;
      if (tenetDesc) tenetDesc.textContent = t.desc;
    });
  });

  /* 6. Section 9 — Complete 34-Property Dark-Obsidian Catalog */
  var catalogState = {
    filter: 'all',
    query: '',
    sort: 'default'
  };

  var gridEl = document.getElementById('sobha-catalog-grid');
  var countEl = document.getElementById('sobha-count-line');
  var searchEl = document.getElementById('sobha-search');
  var sortEl = document.getElementById('sobha-sort');
  var tabBtns = document.querySelectorAll('[data-v3-filter]');

  var filterNames = {
    all: 'Collezione Completa (34 Dimore)',
    sale: 'Residenze e Immobili in Vendita',
    rent: 'Selezione Locazioni Attive',
    mansions: 'Mondo Palazzi Storici & Ville Indipendenti',
    torino: 'Mondo Torino & Area Metropolitana',
    asti: 'Mondo Asti & Colline del Monferrato',
    entry: 'Opportunità d’Investimento entro € 100.000'
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderV3Catalog() {
    if (!gridEl) return;
    var q = catalogState.query.trim().toLowerCase();

    var filtered = properties.filter(function (p) {
      if (catalogState.filter === 'sale' && p.category !== 'In Vendita') return false;
      if (catalogState.filter === 'rent' && p.category !== 'In Affitto') return false;
      if (['mansions', 'torino', 'asti', 'entry'].indexOf(catalogState.filter) !== -1) {
        if (p._v3tags.indexOf(catalogState.filter) === -1) return false;
      }
      if (q) {
        var hay = [p.code, p.title, p.location, p.category, (p.specs || []).join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (catalogState.sort === 'price-desc') {
      filtered.sort(function (a, b) { return (b.price_num || 0) - (a.price_num || 0); });
    } else if (catalogState.sort === 'price-asc') {
      filtered.sort(function (a, b) { return (a.price_num || 99999999) - (b.price_num || 99999999); });
    } else if (catalogState.sort === 'surface-desc') {
      filtered.sort(function (a, b) { return (b.surface_num || 0) - (a.surface_num || 0); });
    }

    tabBtns.forEach(function (b) {
      var active = b.dataset.v3Filter === catalogState.filter;
      b.classList.toggle('is-active', active);
    });

    if (countEl) {
      countEl.textContent = (filterNames[catalogState.filter] || 'Selezione') + ' — ' + filtered.length + ' proprietà visualizzate';
    }

    if (filtered.length === 0) {
      gridEl.innerHTML = '<div style="grid-column:1/-1;padding:48px 24px;text-align:center;border:1px solid var(--c-line-dark);">Nessuna proprietà corrisponde ai criteri selezionati. <button type="button" class="sobha-card__cta" id="v3-reset-btn" style="margin-left:12px;">Mostra tutte le 34 dimore</button></div>';
      var rBtn = document.getElementById('v3-reset-btn');
      if (rBtn) {
        rBtn.addEventListener('click', function () {
          catalogState.filter = 'all';
          catalogState.query = '';
          if (searchEl) searchEl.value = '';
          renderV3Catalog();
        });
      }
      return;
    }

    gridEl.innerHTML = filtered.map(function (p) {
      var specs = (p.specs || []).map(function (s) {
        return '<span>' + escapeHtml(s) + '</span>';
      }).join('');
      return (
        '<article class="sobha-card">' +
          '<div class="sobha-card__img" data-open-dossier="' + escapeHtml(p.code) + '">' +
            '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.title + ' — ' + p.location) + '" loading="lazy">' +
            '<div class="sobha-card__tags">' +
              '<span class="sobha-tag">' + escapeHtml(p.category) + '</span>' +
              '<span class="sobha-tag">Rif. ' + escapeHtml(p.code) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="sobha-card__body">' +
            '<div class="sobha-card__loc">' + escapeHtml(p.location) + '</div>' +
            '<h3 class="sobha-card__title">' + escapeHtml(p.title) + '</h3>' +
            '<div class="sobha-card__specs">' + specs + '</div>' +
            '<div class="sobha-card__foot">' +
              '<span class="sobha-card__price">' + escapeHtml(p.price_label) + '</span>' +
              '<button type="button" class="sobha-card__cta" data-open-dossier="' + escapeHtml(p.code) + '">Dossier</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function setCatalogFilter(f) {
    catalogState.filter = f || 'all';
    renderV3Catalog();
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setCatalogFilter(btn.dataset.v3Filter);
    });
  });

  if (searchEl) {
    searchEl.addEventListener('input', function () {
      catalogState.query = searchEl.value || '';
      renderV3Catalog();
    });
  }
  if (sortEl) {
    sortEl.addEventListener('change', function () {
      catalogState.sort = sortEl.value || 'default';
      renderV3Catalog();
    });
  }

  renderV3Catalog();

  /* 7. Section 10 — Interactive Territorial Axis Selector (1 — 4) */
  var LOC_DATA = {
    '1': {
      label: '1 — 4 · Sede Operativa Torino',
      title: 'Corso Casale 319, 10132 Torino (TO)',
      note: 'Presidio diretto lungo la sponda precollinare del Po: punto di riferimento per Torino città, Gran Madre, Crimea, Venaria Reale e prima cintura.',
      maps: 'https://www.google.com/maps/search/?api=1&query=Corso+Casale+319+Torino'
    },
    '2': {
      label: '2 — 4 · Residenze Urbane & Cintura',
      title: 'Torino Centro, Venaria Reale & Volpiano',
      note: '9 proprietà selezionate tra appartamenti residenziali e soluzioni già a reddito vicine ai principali servizi e collegamenti metropolitani.',
      maps: 'https://www.google.com/maps/search/?api=1&query=Torino+Centro'
    },
    '3': {
      label: '3 — 4 · Dorsale Collinare & Monferrato',
      title: 'Cellarengo, Cossombrato, Castell’Alfero & Oviglio',
      note: 'Ville padronali con parco e palazzi storici fino a 900 m² immersi nei paesaggi vitivinicoli patrimonio UNESCO tra Torino e Asti.',
      maps: 'https://www.google.com/maps/search/?api=1&query=Castell+Alfero+Asti'
    },
    '4': {
      label: '4 — 4 · Sede Operativa Asti',
      title: 'Via Brofferio 109, 14100 Asti (AT)',
      note: 'Ufficio nel cuore di Asti per compravendite residenziali, palazzi cielo-terra, grandi superfici commerciali fino a 980 m² e locazioni selezionate.',
      maps: 'https://www.google.com/maps/search/?api=1&query=Via+Brofferio+109+Asti'
    }
  };

  var locItems = document.querySelectorAll('[data-loc-id]');
  var radarNodes = document.querySelectorAll('[data-radar-node]');
  var locLabelEl = document.getElementById('loc-active-label');
  var locTitleEl = document.getElementById('loc-active-title');
  var locNoteEl = document.getElementById('loc-active-note');
  var locMapsEl = document.getElementById('loc-active-maps');

  function activateLocation(id) {
    var d = LOC_DATA[id] || LOC_DATA['1'];
    locItems.forEach(function (el) { el.classList.toggle('is-active', el.dataset.locId === id); });
    radarNodes.forEach(function (n) {
      var active = n.dataset.radarNode === id;
      n.setAttribute('r', active ? '10' : '6');
      n.setAttribute('fill', active ? '#C8B598' : '#FFFFFF');
    });
    if (locLabelEl) locLabelEl.textContent = d.label;
    if (locTitleEl) locTitleEl.textContent = d.title;
    if (locNoteEl) locNoteEl.textContent = d.note;
    if (locMapsEl) locMapsEl.href = d.maps;
  }

  locItems.forEach(function (el) {
    el.addEventListener('click', function () {
      activateLocation(el.dataset.locId);
    });
  });

  /* 8. Property Dossier Modal & 3D Map Modal */
  var dossierModal = document.getElementById('v3-dossier-modal');
  var mapModal = document.getElementById('v3-map-modal');

  function openDossier(code) {
    var p = properties.find(function (x) { return x.code === code; });
    if (!p || !dossierModal) return;
    var img = document.getElementById('v3-modal-img');
    var ref = document.getElementById('v3-modal-ref');
    var title = document.getElementById('v3-modal-title');
    var loc = document.getElementById('v3-modal-loc');
    var price = document.getElementById('v3-modal-price');
    var specs = document.getElementById('v3-modal-specs');
    var wa = document.getElementById('v3-modal-wa');
    var ext = document.getElementById('v3-modal-ext');

    if (img) { img.src = p.image; img.alt = p.title; }
    if (ref) ref.textContent = p.category + ' · Codice ' + p.code;
    if (title) title.textContent = p.title;
    if (loc) loc.textContent = 'Ubicazione: ' + p.location;
    if (price) price.textContent = p.price_label;
    if (specs) {
      specs.innerHTML = (p.specs || []).map(function (s) {
        return '<span class="sobha-tag">' + escapeHtml(s) + '</span>';
      }).join('');
    }
    if (wa) {
      var msg = encodeURIComponent('Buongiorno Marco, desidero ricevere il dossier riservato per l\'immobile Rif. ' + p.code + ' (' + p.title + ' - ' + p.price_label + ') visto su marcoimmobiliare.it/v3/.');
      wa.href = 'https://wa.me/393470034777?text=' + msg;
    }
    if (ext) ext.href = p.href || 'https://www.royalteam-immobiliare.it/';

    dossierModal.classList.add('is-open');
    dossierModal.setAttribute('aria-hidden', 'false');
  }

  document.addEventListener('click', function (e) {
    var dBtn = e.target.closest('[data-open-dossier]');
    if (dBtn) {
      openDossier(dBtn.dataset.openDossier);
      return;
    }
    if (e.target.closest('[data-open-3dmap]')) {
      closeChapterMenu();
      if (mapModal) {
        mapModal.classList.add('is-open');
        mapModal.setAttribute('aria-hidden', 'false');
      }
      return;
    }
    if (e.target.closest('[data-close-v3modal]') || e.target === dossierModal || e.target === mapModal) {
      if (dossierModal) { dossierModal.classList.remove('is-open'); dossierModal.setAttribute('aria-hidden', 'true'); }
      if (mapModal) { mapModal.classList.remove('is-open'); mapModal.setAttribute('aria-hidden', 'true'); }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeChapterMenu();
      if (dossierModal) dossierModal.classList.remove('is-open');
      if (mapModal) mapModal.classList.remove('is-open');
    }
  });

  /* 9. Copy Buttons & Private Register Form */
  document.querySelectorAll('[data-v3-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.dataset.v3Copy || '';
      var orig = btn.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () {
          btn.textContent = 'Copiato ✓';
          setTimeout(function () { btn.textContent = orig; }, 1800);
        });
      }
    });
  });

  var form = document.getElementById('v3-register-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('v3-name') || {}).value || '';
      var contact = (document.getElementById('v3-contact') || {}).value || '';
      var office = (document.getElementById('v3-office') || {}).value || 'Torino — Corso Casale 319';
      var note = (document.getElementById('v3-note') || {}).value || '';
      var msg = 'Richiesta Incontro Riservato — Privy Collection V3\nNome: ' + name + '\nRecapito: ' + contact + '\nSede preferita: ' + office + (note ? '\nMessaggio: ' + note : '');
      window.open('https://wa.me/393470034777?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }
})();

