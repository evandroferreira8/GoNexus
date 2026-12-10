(() => {
  'use strict';

  const search=document.getElementById('globalSearch');
  if(search){
    const go=document.getElementById('gnSearchButton');
    if(go)go.addEventListener('click',()=>{
      search.focus();
      if(search.value.trim()){
        search.dispatchEvent(new Event('input',{bubbles:true}));
        document.getElementById('searchResults')?.scrollIntoView({block:'nearest',behavior:'smooth'});
      }
    });
    search.setAttribute('aria-keyshortcuts','Control+K Meta+K');
    document.addEventListener('keydown',e=>{
      if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k'){
        e.preventDefault();
        search.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        search.focus({preventScroll:true});
        search.select();
      }
    });
  }

  // Modular Favorites / Quick Access on Home 3.0
  const FAV_KEY='gn-favorites-v3';
  const DEFAULT_FAVS=['pokedex.html','agenda.html','tipagens.html','calculadora.html'];
  const favGrid=document.getElementById('gnFavGrid');
  const favHint=document.getElementById('gnFavHint');
  const cards=[...document.querySelectorAll('.gn-grid a.gn-v2-card')];
  if(!favGrid||!cards.length)return;

  const catalog=cards.map(card=>{
    const href=card.getAttribute('href')||'';
    const title=card.querySelector('h3')?.textContent?.trim()||href;
    const svg=card.querySelector('.gn-card-mark svg')?.outerHTML||'';
    return { href, title, svg, card };
  });

  function readFavs(){
    try{
      const raw=localStorage.getItem(FAV_KEY);
      if(!raw)return DEFAULT_FAVS.slice();
      const parsed=JSON.parse(raw);
      return Array.isArray(parsed)?parsed:[];
    }catch(_){
      return DEFAULT_FAVS.slice();
    }
  }

  function saveFavs(list){
    try{ localStorage.setItem(FAV_KEY, JSON.stringify(list)); }catch(_){}
  }

  let favs=readFavs();

  // Wrap cards cleanly so star toggle button doesn't nest interactive elements inside <a>
  const toggles=new Map();
  catalog.forEach(item=>{
    const wrap=document.createElement('div');
    wrap.className='gn-card-wrap';
    item.card.parentNode.insertBefore(wrap, item.card);
    wrap.appendChild(item.card);

    const btn=document.createElement('button');
    btn.type='button';
    btn.className='gn-fav-toggle';
    btn.dataset.favHref=item.href;
    wrap.appendChild(btn);
    toggles.set(item.href, btn);

    btn.addEventListener('click',()=>{
      if(favs.includes(item.href)){
        favs=favs.filter(x=>x!==item.href);
      }else{
        favs=[item.href, ...favs].slice(0,8);
      }
      saveFavs(favs);
      renderFavs();
    });
  });

  function renderFavs(){
    toggles.forEach((btn,href)=>{
      const active=favs.includes(href);
      btn.setAttribute('aria-pressed',String(active));
      btn.textContent=active?'★':'☆';
      btn.setAttribute('aria-label',(active?'Remover ':'Fixar ')+(catalog.find(x=>x.href===href)?.title||'ferramenta')+' dos favoritos');
      btn.title=active?'Remover dos favoritos':'Fixar no Acesso rápido';
    });

    const items=favs.map(h=>catalog.find(x=>x.href===h)).filter(Boolean);
    if(!items.length){
      favGrid.innerHTML='';
      favHint.hidden=false;
      return;
    }
    favHint.hidden=true;
    favGrid.innerHTML=items.map(item=>`<a class="gn-fav-pill" href="${item.href}"><span class="gn-fav-ico" aria-hidden="true">${item.svg}</span><span class="gn-fav-label">${item.title}</span></a>`).join('');
  }

  renderFavs();
})();

(() => {
  'use strict';

  const SEEN_KEY = 'gn-whatsnew-v3-seen';
  const ITEMS = [
    {
      ico: '🌓',
      title: 'Modo Claro e Modo Escuro em todo o site',
      desc: 'Alternância automática ou manual pelo cabeçalho com contraste ajustado nas 25 páginas.'
    },
    {
      ico: '🧬',
      title: 'Pokédex 3D separada dos filtros de busca',
      desc: 'A Pokédex 3D e o Guia de Busca agora funcionam como módulos totalmente independentes.'
    },
    {
      ico: '📅',
      title: 'Agenda GO renovada',
      desc: 'Fuso horário automático, filtro Minha Agenda, lembretes no navegador e botão para o Google Agenda.'
    },
    {
      ico: '⬡',
      title: 'Central Mega & Max e Acesso Rápido',
      desc: 'Evoluções Mega, Dinamax e Gigamax reunidas em um único painel, além de favoritos editáveis na Home.'
    },
    {
      ico: '✨',
      title: 'Leitura mais limpa e app instalável',
      desc: 'Tipografia Inter unificada, cabeçalho sem distrações e suporte completo para instalar no celular.'
    }
  ];

  function createDialog() {
    let dialog = document.getElementById('gnWhatsNewDialog');
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'gnWhatsNewDialog';
    dialog.className = 'gn-whatsnew-dialog';
    dialog.setAttribute('aria-labelledby', 'gnWhatsNewTitle');
    dialog.innerHTML = `
      <div class="gn-whatsnew-head">
        <span class="gn-whatsnew-kicker">Novidade · Versão 3.0</span>
        <h2 id="gnWhatsNewTitle">O que há de novo no GO Nexus 3.0</h2>
        <p class="gn-whatsnew-sub">Confira os principais avanços desta versão antes de começar:</p>
        <button type="button" class="gn-whatsnew-close" aria-label="Fechar novidades da versão 3.0" title="Fechar">×</button>
      </div>
      <div class="gn-whatsnew-list">
        ${ITEMS.map(item => `
          <div class="gn-whatsnew-item">
            <span class="gn-whatsnew-ico" aria-hidden="true">${item.ico}</span>
            <div class="gn-whatsnew-copy">
              <strong>${item.title}</strong>
              <p>${item.desc}</p>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="gn-whatsnew-foot">
        <p class="gn-whatsnew-note">Exibido uma vez na versão 3.0 · toque em Novidades quando quiser rever.</p>
        <button type="button" class="gn-whatsnew-cta">Entendi, começar →</button>
      </div>
    `;
    document.body.appendChild(dialog);

    const markSeenAndClose = () => {
      try { localStorage.setItem(SEEN_KEY, '1'); } catch (_) {}
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
    };

    dialog.querySelector('.gn-whatsnew-close').addEventListener('click', markSeenAndClose);
    dialog.querySelector('.gn-whatsnew-cta').addEventListener('click', markSeenAndClose);
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      markSeenAndClose();
    });
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) markSeenAndClose();
    });

    return dialog;
  }

  function openWhatsNew() {
    const dialog = createDialog();
    if (dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  const kicker = document.querySelector('.gn-hero .gn-kicker');
  if (kicker && !document.getElementById('gnWhatsNewOpen')) {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = 'gnWhatsNewOpen';
    trigger.className = 'gn-whatsnew-trigger';
    trigger.textContent = '✨ Novidades';
    trigger.setAttribute('aria-label', 'Abrir novidades da versão 3.0');
    trigger.addEventListener('click', openWhatsNew);
    kicker.appendChild(trigger);
  }

  let alreadySeen = false;
  try { alreadySeen = localStorage.getItem(SEEN_KEY) === '1'; } catch (_) {}
  if (!alreadySeen) {
    openWhatsNew();
  }
})();

(() => {
  'use strict';

  const card = document.getElementById('homeWeekendCard');
  if (!card) return;

  const MONTHS_SHORT = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const KIND_SCORE = { destaque: 95, tour: 95, comunidade: 90, max: 85, reide: 80, holofote: 75, natal: 70, amizade: 60, gbl: 50, vitrine: 45, rotas: 45, atividade: 45, evento: 35, previsao: 5 };

  function toISO(d) {
    return d.toISOString().slice(0, 10);
  }
  function fromISO(iso) {
    return new Date(`${iso}T12:00:00Z`);
  }
  function addDays(iso, days) {
    const d = fromISO(iso);
    d.setUTCDate(d.getUTCDate() + days);
    return toISO(d);
  }
  function todayFortalezaISO() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Fortaleza',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(new Date());
      const out = {};
      parts.forEach(p => { out[p.type] = p.value; });
      if (out.year && out.month && out.day) return `${out.year}-${out.month}-${out.day}`;
    } catch (_) {}
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  }
  function hourLabel(s) {
    if (!s) return '';
    const [h, m] = s.split(':');
    return `${Number(h)}h${m && m !== '00' ? m : ''}`;
  }
  function spanDays(e) {
    return Math.round((fromISO(e.end) - fromISO(e.start)) / 86400000) + 1;
  }
  function scoreEvent(e, satISO, sunISO) {
    const span = spanDays(e);
    let score = KIND_SCORE[e.kind] || 20;
    if (span <= 3) score += 1000;
    else if (span <= 7) score += 250;
    if (e.start === satISO || e.start === sunISO) score += 60;
    if (e.from && e.to) score += 25;
    if (e.kind === 'previsao') score -= 200;
    return score;
  }

  function findWeekendHighlight(pool, satISO, sunISO, minValidISO) {
    const matches = pool
      .filter(e => e.start <= sunISO && e.end >= minValidISO && e.kind !== 'previsao')
      .map(e => ({ e, score: scoreEvent(e, satISO, sunISO) }))
      .sort((a, b) => b.score - a.score || a.e.start.localeCompare(b.e.start));
    return matches;
  }

  fetch('agenda-eventos.json', { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : Promise.reject()))
    .then(doc => {
      const todayISO = todayFortalezaISO();
      const single = Array.isArray(doc.events) ? doc.events.filter(e => e && e.id && e.start && e.end) : [];
      const season = Array.isArray(doc.season_dates)
        ? doc.season_dates.filter(e => e && e.id && e.start && e.end && !single.some(x => x.start === e.start && x.end === e.end && x.kind === e.kind))
        : [];
      const pool = single.concat(season);
      if (!pool.length) return;

      const dow = fromISO(todayISO).getUTCDay();
      const firstSat = dow === 0 ? addDays(todayISO, -1) : addDays(todayISO, 6 - dow);
      let chosen = null;
      let targetSat = firstSat;
      let targetSun = addDays(firstSat, 1);

      for (let w = 0; w < 6; w += 1) {
        const sat = addDays(firstSat, w * 7);
        const sun = addDays(sat, 1);
        const minValid = sat >= todayISO ? sat : todayISO;
        const ranked = findWeekendHighlight(pool, sat, sun, minValid);
        const hasSpecificWeekend = ranked.length && ranked[0].score >= 1000;
        const shouldSkipPassedSunday = w === 0 && dow === 0 && !hasSpecificWeekend;
        if (ranked.length && !shouldSkipPassedSunday) {
          chosen = ranked[0].e;
          targetSat = sat;
          targetSun = sun;
          break;
        }
      }
      if (!chosen) return;

      const displayDate = chosen.start >= targetSat && chosen.start <= targetSun
        ? chosen.start
        : (todayISO >= targetSat && todayISO <= targetSun ? todayISO : targetSat);
      const dayNum = displayDate.slice(8, 10);
      const monthCode = MONTHS_SHORT[Number(displayDate.slice(5, 7)) - 1] || 'MÊS';
      const displayDow = fromISO(displayDate).getUTCDay();
      const weekLabel = displayDate === todayISO
        ? (displayDow === 6 ? 'HOJE · SÁBADO' : 'HOJE · DOMINGO')
        : (targetSat === firstSat || (dow === 0 && targetSat === addDays(todayISO, 6))
            ? (displayDow === 6 ? 'NESTE SÁBADO' : displayDow === 0 ? 'NESTE DOMINGO' : 'NESTE FIM DE SEMANA')
            : 'PRÓXIMO FIM DE SEMANA');

      let timeRange = chosen.game_time_label || 'Horário a confirmar';
      if (!chosen.game_time_label && chosen.from && chosen.to) {
        if (chosen.start !== chosen.end && chosen.from === chosen.to) {
          timeRange = `De ${chosen.start.slice(8, 10)}/${chosen.start.slice(5, 7)} (${hourLabel(chosen.from)}) até ${chosen.end.slice(8, 10)}/${chosen.end.slice(5, 7)} (${hourLabel(chosen.to)})`;
        } else {
          timeRange = `${hourLabel(chosen.from)}–${hourLabel(chosen.to)}`;
        }
      }
      const fullDateLabel = `${dayNum} ${monthCode.toLowerCase()}`;
      const descSnippet = chosen.description ? ` · ${chosen.description.split('.')[0]}.` : '';

      card.href = `agenda.html?dia=${encodeURIComponent(displayDate)}&evento=${encodeURIComponent(chosen.id)}`;
      document.getElementById('homeWeekendDay').textContent = dayNum;
      document.getElementById('homeWeekendMonth').textContent = monthCode;
      document.getElementById('homeWeekendKicker').textContent = `${weekLabel} · EVENTO NA AGENDA GO`;
      document.getElementById('homeWeekendTitle').textContent = chosen.title;
      document.getElementById('homeWeekendMeta').textContent = `${fullDateLabel} · ${timeRange}${descSnippet}`;
      card.setAttribute('aria-label', `${weekLabel}: ${chosen.title}. Toque para abrir a Agenda GO.`);
    })
    .catch(() => {});
})();

(() => {
  'use strict';

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');

  // 1. Scroll Reveal (mobile + desktop, once per element, never hides above-the-fold content)
  const revealTargets = [
    ...document.querySelectorAll('.home-weekend-card, .home-other-events, .home-season-banner, .home-gotour-feature, .gn-fav-section, .gn-section, .gn-about')
  ];
  document.querySelectorAll('.gn-section .gn-grid').forEach(grid => {
    [...grid.querySelectorAll('.gn-card-wrap')].forEach((wrap, idx) => {
      wrap.style.setProperty('--gn-delay', `${Math.min(idx, 5) * 35}ms`);
      revealTargets.push(wrap);
    });
  });

  if (revealTargets.length && !reducedMotion?.matches && 'IntersectionObserver' in window) {
    const foldLimit = window.innerHeight * 0.96;
    const pending = [];
    revealTargets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= foldLimit) {
        el.dataset.gnReveal = 'done';
      } else {
        el.dataset.gnReveal = 'pending';
        pending.push(el);
      }
    });

    if (pending.length) {
      const revealEl = el => {
        if (el.dataset.gnReveal === 'done') return;
        el.dataset.gnReveal = 'done';
        io.unobserve(el);
      };
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) revealEl(entry.target);
        });
      }, { threshold: 0.04, rootMargin: '0px 0px -18px 0px' });
      pending.forEach(el => io.observe(el));
    }
  }

  // 2. Desktop-only Spotlight + subtle 3D Tilt + Magnetic CTAs (pointerType === 'mouse')
  const SPOT_SELECTOR = '.gn-v2-card, .gn-explore-card, #dailyPokemon, #featureUpdates, .news-card, .home-weekend-card, .home-other-events';
  const TILT_SELECTOR = '.gn-v2-card, .home-season-banner, .home-gotour-feature';
  const MAG_SELECTOR = '.gn-search-button, .home-season-cta, .home-gotour-cta, .gn-whatsnew-cta';

  let activeTilt = null;
  let activeMag = null;
  let rafId = 0;
  let lastEvent = null;

  const resetTilt = el => {
    if (!el) return;
    el.classList.remove('is-tilting');
    el.style.transform = '';
  };
  const resetMag = el => {
    if (!el) return;
    el.style.transform = '';
  };

  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !finePointer?.matches || reducedMotion?.matches) return;
    lastEvent = e;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      const ev = lastEvent;
      if (!ev || !(ev.target instanceof Element)) return;

      const spotEl = ev.target.closest(SPOT_SELECTOR);
      if (spotEl) {
        const r = spotEl.getBoundingClientRect();
        spotEl.style.setProperty('--mx', `${(ev.clientX - r.left).toFixed(1)}px`);
        spotEl.style.setProperty('--my', `${(ev.clientY - r.top).toFixed(1)}px`);
      }

      const tiltEl = ev.target.closest(TILT_SELECTOR);
      if (activeTilt && activeTilt !== tiltEl) resetTilt(activeTilt);
      if (tiltEl) {
        const r = tiltEl.getBoundingClientRect();
        const px = ((ev.clientX - r.left) / Math.max(r.width, 1)) - 0.5;
        const py = ((ev.clientY - r.top) / Math.max(r.height, 1)) - 0.5;
        const maxDeg = tiltEl.classList.contains('gn-v2-card') ? 2.2 : 1.1;
        const rx = (-py * 2 * maxDeg).toFixed(2);
        const ry = (px * 2 * maxDeg).toFixed(2);
        tiltEl.classList.add('is-tilting');
        tiltEl.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
        activeTilt = tiltEl;
      } else {
        activeTilt = null;
      }

      const magEl = ev.target.closest(MAG_SELECTOR);
      if (activeMag && activeMag !== magEl) resetMag(activeMag);
      if (magEl) {
        const r = magEl.getBoundingClientRect();
        const dx = ((ev.clientX - (r.left + r.width / 2)) / Math.max(r.width / 2, 1)) * 4.5;
        const dy = ((ev.clientY - (r.top + r.height / 2)) / Math.max(r.height / 2, 1)) * 3.5;
        magEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        activeMag = magEl;
      } else {
        activeMag = null;
      }
    });
  }, { passive: true });

  document.addEventListener('pointerout', e => {
    if (!(e.target instanceof Element)) return;
    const related = e.relatedTarget instanceof Element ? e.relatedTarget : null;
    if (activeTilt && (!related || !activeTilt.contains(related))) {
      resetTilt(activeTilt);
      activeTilt = null;
    }
    if (activeMag && (!related || !activeMag.contains(related))) {
      resetMag(activeMag);
      activeMag = null;
    }
  });
})();
