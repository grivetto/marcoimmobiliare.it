/* ==========================================================================
   Real Estate Marco Grivetto — V1 (Realevate Interactive Controller)
   ========================================================================== */

(function () {
  'use strict';

  var properties = Array.isArray(window.PRIVY_PROPERTIES) ? window.PRIVY_PROPERTIES.slice() : [];

  function classifyWorlds(p) {
    var worlds = [];
    var loc = (p.location || '').toLowerCase();
    var title = (p.title || '').toLowerCase();
    var surf = Number(p.surface_num) || 0;
    var price = Number(p.price_num) || 0;

    if (loc === 'torino' || loc === 'venaria reale' || loc === 'volpiano') {
      worlds.push('torino');
    }
    if (
      title.indexOf('villa') !== -1 ||
      title.indexOf('casa singola') !== -1 ||
      title.indexOf('bifamiliare') !== -1 ||
      loc === 'cellarengo' ||
      loc === 'oviglio' ||
      loc === 'cossombrato' ||
      loc === 'robella' ||
      loc === 'castello di annone' ||
      loc.indexOf('montechiaro') !== -1
    ) {
      worlds.push('evergreen');
    }
    if (
      p.category === 'In Affitto' ||
      (loc === 'asti' && title.indexOf('appartamento') !== -1) ||
      title.indexOf('negozio') !== -1
    ) {
      worlds.push('yield');
    }
    if (
      title.indexOf('palazzo') !== -1 ||
      loc === 'rapallo' ||
      surf >= 220 ||
      price >= 245000 ||
      String(p.price_label || '').toLowerCase().indexOf('trat') !== -1
    ) {
      worlds.push('rare');
    }
    return worlds;
  }

  properties.forEach(function (p) {
    p._worlds = classifyWorlds(p);
  });

  /* 1. Preloader sequence (frame cycling + 2-digit counter) */
  var preloader = document.getElementById('site-preloader');
  var counterEl = document.getElementById('preloader-counter');
  var preFrames = preloader ? preloader.querySelectorAll('img') : [];

  function finishPreloader() {
    if (!preloader) return;
    preloader.classList.add('is-done');
    document.documentElement.classList.remove('preloader-active');
  }

  if (preloader && document.documentElement.classList.contains('preloader-active')) {
    var step = 0;
    var totalSteps = 12;
    var timer = setInterval(function () {
      step += 1;
      var pct = Math.min(99, Math.round((step / totalSteps) * 99));
      if (counterEl) {
        counterEl.textContent = pct < 10 ? '0' + pct : String(pct);
      }
      if (preFrames.length > 0) {
        var idx = step % preFrames.length;
        preFrames.forEach(function (img, i) {
          img.classList.toggle('is-current', i === idx);
        });
      }
      if (step >= totalSteps) {
        clearInterval(timer);
        setTimeout(finishPreloader, 140);
      }
    }, 80);
    setTimeout(finishPreloader, 1600);
  }

  /* 2. Hero center square photo subtle crossfade */
  var heroSlides = document.querySelectorAll('[data-hero-slide]');
  var heroCaption = document.getElementById('hero-visual-caption');
  if (heroSlides.length > 1) {
    var hIdx = 0;
    setInterval(function () {
      hIdx = (hIdx + 1) % heroSlides.length;
      heroSlides.forEach(function (el, i) {
        el.classList.toggle('is-active', i === hIdx);
      });
      if (heroCaption && heroSlides[hIdx].dataset.caption) {
        heroCaption.textContent = heroSlides[hIdx].dataset.caption;
      }
    }, 4200);
  }

  /* 3. Sticky header border + scroll-expanding architectural cover */
  var header = document.getElementById('site-header');
  var expandFrame = document.getElementById('expand-cover-frame');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
    }
    if (expandFrame) {
      var rect = expandFrame.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var progress = Math.max(0, Math.min(1, 1 - rect.top / vh));
      var scale = 0.93 + progress * 0.07;
      expandFrame.style.setProperty('--cover-scale', scale.toFixed(3));
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 4. "La Nostra Selezione ::" Push-Stage Drawer */
  var toggleSelectionBtns = document.querySelectorAll('[data-toggle-selection]');
  var closeSelectionBtns = document.querySelectorAll('[data-close-selection]');
  var stageBackdrop = document.getElementById('stage-backdrop');

  function setSelectionOpen(open) {
    document.body.classList.toggle('selection-open', open);
    toggleSelectionBtns.forEach(function (btn) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  toggleSelectionBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var isOpen = document.body.classList.contains('selection-open');
      setSelectionOpen(!isOpen);
    });
  });

  closeSelectionBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setSelectionOpen(false);
    });
  });

  if (stageBackdrop) {
    stageBackdrop.addEventListener('click', function () {
      setSelectionOpen(false);
    });
  }

  /* 5. Side Menu Drawer ([ = ] button) */
  var sideMenu = document.getElementById('side-menu-drawer');
  document.querySelectorAll('[data-open-menu]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setSelectionOpen(false);
      if (sideMenu) sideMenu.classList.add('is-open');
    });
  });
  document.querySelectorAll('[data-close-menu]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (sideMenu) sideMenu.classList.remove('is-open');
    });
  });
  if (sideMenu) {
    sideMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        sideMenu.classList.remove('is-open');
      });
    });
  }

  /* 6. Update dynamic counts on Selection Drawer Cards */
  ['torino', 'evergreen', 'yield', 'rare'].forEach(function (w) {
    var count = properties.filter(function (p) {
      return p._worlds.indexOf(w) !== -1;
    }).length;
    document.querySelectorAll('[data-world-count="' + w + '"]').forEach(function (el) {
      el.textContent = count + ' immobili';
    });
  });

  /* 7. Interactive 34-Property Catalog */
  var state = {
    filter: 'all',
    query: '',
    sort: 'featured'
  };

  var gridEl = document.getElementById('properties-grid');
  var statusEl = document.getElementById('catalog-status');
  var searchInput = document.getElementById('catalog-search');
  var sortSelect = document.getElementById('catalog-sort');
  var filterPills = document.querySelectorAll('[data-filter]');

  var filterLabels = {
    all: 'Tutti i 34 immobili selezionati',
    sale: 'Immobili in Vendita',
    rent: 'Immobili in Affitto',
    torino: 'Mondo Torino & Area Metropolitana',
    evergreen: 'Mondo Ville & Colline del Monferrato',
    yield: 'Mondo Asti Centro & Investimenti a Reddito',
    rare: 'Mondo Palazzi Storici & Dimore Rare'
  };

  function getFiltered() {
    var q = state.query.trim().toLowerCase();
    var list = properties.filter(function (p) {
      if (state.filter === 'sale' && p.category !== 'In Vendita') return false;
      if (state.filter === 'rent' && p.category !== 'In Affitto') return false;
      if (['torino', 'evergreen', 'yield', 'rare'].indexOf(state.filter) !== -1) {
        if (p._worlds.indexOf(state.filter) === -1) return false;
      }
      if (q) {
        var hay = [p.code, p.title, p.location, p.category, (p.specs || []).join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') {
      list.sort(function (a, b) { return (a.price_num || 99999999) - (b.price_num || 99999999); });
    } else if (state.sort === 'price-desc') {
      list.sort(function (a, b) { return (b.price_num || 0) - (a.price_num || 0); });
    } else if (state.sort === 'surface-desc') {
      list.sort(function (a, b) { return (b.surface_num || 0) - (a.surface_num || 0); });
    }
    return list;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderCatalog() {
    if (!gridEl) return;
    var items = getFiltered();

    filterPills.forEach(function (pill) {
      var active = pill.dataset.filter === state.filter;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (statusEl) {
      statusEl.textContent = (filterLabels[state.filter] || 'Catalogo') + ' — ' + items.length + ' risultati visualizzati';
    }

    if (items.length === 0) {
      gridEl.innerHTML = '<div style="grid-column:1/-1;padding:48px 24px;text-align:center;border:1px solid var(--line-navy);background:var(--surface-tint);">Nessun immobile corrisponde ai filtri selezionati. <button type="button" class="prop-card__btn" id="reset-filters-btn" style="margin-left:12px;">Mostra tutti i 34 immobili</button></div>';
      var resetBtn = document.getElementById('reset-filters-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          state.filter = 'all';
          state.query = '';
          if (searchInput) searchInput.value = '';
          renderCatalog();
        });
      }
      return;
    }

    gridEl.innerHTML = items.map(function (p) {
      var specsHtml = (p.specs || []).map(function (s) {
        return '<span>' + escapeHtml(s) + '</span>';
      }).join('');
      return (
        '<article class="prop-card" data-prop-code="' + escapeHtml(p.code) + '">' +
          '<div class="prop-card__media" data-open-prop="' + escapeHtml(p.code) + '">' +
            '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.title + ' — ' + p.location) + '" loading="lazy">' +
            '<div class="prop-card__badges">' +
              '<span class="prop-badge prop-badge--navy">' + escapeHtml(p.category) + '</span>' +
              '<span class="prop-badge">Rif. ' + escapeHtml(p.code) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="prop-card__body">' +
            '<div class="prop-card__loc">' + escapeHtml(p.location) + '</div>' +
            '<h3 class="prop-card__title">' + escapeHtml(p.title) + '</h3>' +
            '<div class="prop-card__specs">' + specsHtml + '</div>' +
            '<div class="prop-card__foot">' +
              '<span class="prop-card__price">' + escapeHtml(p.price_label) + '</span>' +
              '<button type="button" class="prop-card__btn" data-open-prop="' + escapeHtml(p.code) + '">Scheda</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  filterPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      state.filter = pill.dataset.filter || 'all';
      renderCatalog();
    });
  });

  document.querySelectorAll('[data-select-world]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var world = trigger.dataset.selectWorld || 'all';
      state.filter = world;
      setSelectionOpen(false);
      renderCatalog();
      var catalogSec = document.getElementById('catalogo');
      if (catalogSec) {
        catalogSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.query = searchInput.value || '';
      renderCatalog();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value || 'featured';
      renderCatalog();
    });
  }

  renderCatalog();

  /* 8. Property Detail Modal */
  var modal = document.getElementById('property-modal');
  var modalImg = document.getElementById('modal-prop-img');
  var modalCode = document.getElementById('modal-prop-code');
  var modalTitle = document.getElementById('modal-prop-title');
  var modalLoc = document.getElementById('modal-prop-loc');
  var modalPrice = document.getElementById('modal-prop-price');
  var modalSpecs = document.getElementById('modal-prop-specs');
  var modalWa = document.getElementById('modal-prop-wa');
  var modalHref = document.getElementById('modal-prop-href');

  function openPropertyModal(code) {
    var p = properties.find(function (item) { return item.code === code; });
    if (!p || !modal) return;
    if (modalImg) {
      modalImg.src = p.image;
      modalImg.alt = p.title + ' — ' + p.location;
    }
    if (modalCode) modalCode.textContent = p.category + ' · Rif. ' + p.code;
    if (modalTitle) modalTitle.textContent = p.title;
    if (modalLoc) modalLoc.textContent = 'Località: ' + p.location;
    if (modalPrice) modalPrice.textContent = p.price_label;
    if (modalSpecs) {
      modalSpecs.innerHTML = (p.specs || []).map(function (s) {
        return '<span class="world-chip">' + escapeHtml(s) + '</span>';
      }).join('');
    }
    if (modalWa) {
      var msg = encodeURIComponent('Buongiorno Marco, vorrei ricevere maggiori informazioni sull\'immobile Rif. ' + p.code + ' (' + p.title + ' - ' + p.price_label + ') visto su marcoimmobiliare.it/v1/.');
      modalWa.href = 'https://wa.me/393470034777?text=' + msg;
    }
    if (modalHref) {
      modalHref.href = p.href || 'https://www.royalteam-immobiliare.it/';
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closePropertyModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-open-prop]');
    if (openBtn) {
      openPropertyModal(openBtn.dataset.openProp);
      return;
    }
    if (e.target.closest('[data-close-modal]') || e.target === modal) {
      closePropertyModal();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      setSelectionOpen(false);
      closePropertyModal();
      if (sideMenu) sideMenu.classList.remove('is-open');
    }
  });

  /* 9. Realevate-style 1-Click Copy Email + Consultation Form */
  document.querySelectorAll('[data-copy-text]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.dataset.copyText || '';
      var orig = btn.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () {
          btn.textContent = 'Copiata ✓';
          setTimeout(function () { btn.textContent = orig; }, 1800);
        });
      }
    });
  });

  var contactForm = document.getElementById('v1-contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('v1-name') || {}).value || '';
      var phone = (document.getElementById('v1-phone') || {}).value || '';
      var world = (document.getElementById('v1-interest') || {}).value || 'Portafoglio Generale';
      var notes = (document.getElementById('v1-notes') || {}).value || '';
      var text = 'Richiesta Consulenza Marco Grivetto (V1 Realevate)\nNome: ' + name + '\nRecapito: ' + phone + '\nArea di interesse: ' + world + (notes ? '\nNote: ' + notes : '');
      window.open('https://wa.me/393470034777?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }
})();

