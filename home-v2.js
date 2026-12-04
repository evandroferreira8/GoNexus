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
