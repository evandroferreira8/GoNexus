(() => {
  "use strict";

  if(!document.querySelector('link[href*="fonts.googleapis.com/css2?family=Inter"]')){
    const font=document.createElement('link');
    font.rel='stylesheet';
    font.href='https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(font);
  }
  if(!document.querySelector('link[rel="icon"]')){
    const icon=document.createElement('link');
    icon.rel='icon';icon.type='image/svg+xml';icon.href='favicon.svg?v=3.0';
    document.head.appendChild(icon);
  }
  if(!document.querySelector('link[rel="manifest"]')){
    const manifest=document.createElement('link');
    manifest.rel='manifest';manifest.href='manifest.webmanifest';
    document.head.appendChild(manifest);
  }
  if(!document.querySelector('link[rel="apple-touch-icon"]')){
    const apple=document.createElement('link');
    apple.rel='apple-touch-icon';apple.href='favicon.svg?v=3.0';
    document.head.appendChild(apple);
  }

  // Register PWA Service Worker when served via http/https
  if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    window.addEventListener('load',()=>{
      navigator.serviceWorker.register('./sw.js').catch(()=>{});
    },{once:true});
  }

  let deferredPrompt=null;
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    deferredPrompt=e;
    document.querySelectorAll('go-nexus-header').forEach(h=>h.syncInstall?.());
  });

  const FEEDBACK = "https://docs.google.com/forms/d/e/1FAIpQLSem76XFAbhD59iByOcJGgVR8tvYhuROQXgmUWOtKPatzjTGBA/viewform?usp=publish-editor";

  const ICONS = {
    pokedex: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h5.2m6.6 0h5.2"/><circle cx="12" cy="12" r="2.8" stroke="var(--gn-accent,#facc15)"/></svg>',
    lendarios: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 14.5 9l5.8.6-4.4 3.8 1.3 5.7L12 16l-5.2 3.1 1.3-5.7-4.4-3.8L9.5 9 12 3.5Z"/><circle cx="12" cy="11.5" r="1.4" fill="var(--gn-accent,#facc15)" stroke="none"/></svg>',
    fundos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="m4.5 16.5 5.2-5 4.3 4 3-3 3.5 4"/><circle cx="15.5" cy="9" r="1.6" fill="var(--gn-accent,#facc15)" stroke="none"/></svg>',
    busca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6"/><path d="m15.2 15.2 4.8 4.8"/><path d="M8.5 10.5h4M10.5 8.5v4" stroke="var(--gn-accent,#facc15)"/></svg>',
    gerador: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h7M4.5 12h5.5M4.5 17h7"/><path d="m14.5 7 4.5 5-4.5 5" stroke="var(--gn-accent,#facc15)"/></svg>',
    caixa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.5 8 4v9l-8 4-8-4v-9l8-4Z"/><path d="M4 7.5 12 11.5l8-4M12 11.5v9" stroke="var(--gn-accent,#facc15)"/></svg>',
    efeitos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3 5.5 13h5.5l-1 8 8.5-10.5H13V3Z"/><circle cx="18.5" cy="5.5" r="1.5" fill="var(--gn-accent,#facc15)" stroke="none"/></svg>',
    poeira: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m18.5 16 .9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z" fill="var(--gn-accent,#facc15)" stroke="none"/></svg>',
    evolucoes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h11.5l-3-3M19 17H7.5l3 3"/><circle cx="17.5" cy="7" r="1.6" fill="var(--gn-accent,#facc15)" stroke="none"/><circle cx="6.5" cy="17" r="1.6" fill="var(--gn-accent,#facc15)" stroke="none"/></svg>',
    formas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="9" height="9" rx="2.5"/><rect x="11" y="9" width="9" height="9" rx="2.5" stroke="var(--gn-accent,#facc15)"/></svg>',
    poderes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2 19.6 7.6v8.8L12 20.8l-7.6-4.4V7.6L12 3.2Z"/><path d="m12 8.2 3.6 3.8L12 15.8 8.4 12 12 8.2Z" stroke="var(--gn-accent,#facc15)"/></svg>',
    combate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 19 6.5v5.3c0 4.5-3 7.8-7 9.2-4-1.4-7-4.7-7-9.2V6.5l7-3Z"/><path d="m9.5 12 2 2 3.5-4" stroke="var(--gn-accent,#facc15)"/></svg>',
    pokeparadas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 10.2c0 5.4-7 10.8-7 10.8S5 15.6 5 10.2a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10.2" r="2.4" stroke="var(--gn-accent,#facc15)"/></svg>'
  };

  const TOOLS = [
    { file: "pokedex.html", icon: ICONS.pokedex, label: "Pokédex 3D", desc: "Espécies, evoluções e modelos 3D" },
    { file: "lendarios.html", icon: ICONS.lendarios, label: "Lendários no GO", desc: "Lendários, Míticos e Gigamax inéditos" },
    { file: "central-poderes.html", icon: ICONS.poderes, label: "Central Mega & Max", desc: "Megaevoluções, Dinamax e custos" },
    { file: "colecao-fundos.html", icon: ICONS.fundos, label: "Coleção de Fundos", desc: "Checklist de fundos do Pokémon GO" },
    { file: "tipagens.html", icon: ICONS.combate, label: "Central de Combate", desc: "Fraquezas, tipos, Reides e clima" },
    { file: "gerador-pesquisas.html", icon: ICONS.gerador, label: "Gerador de Pesquisas", desc: "Converta listas em números da Pokédex" },
    { file: "guia-busca.html", icon: ICONS.busca, label: "Guia de Busca", desc: "Módulo de filtros e comandos PT/EN" },
    { file: "calculadora.html", icon: ICONS.caixa, label: "Vale a Caixa?", desc: "Compare ofertas em moedas e R$" },
    { file: "poeira-estelar.html", icon: ICONS.poeira, label: "Poeira Estelar", desc: "Pokémon com Poeira extra e bônus" },
    { file: "efeitos-aventura.html", icon: ICONS.efeitos, label: "Efeitos Aventura", desc: "Custos, duração e efeitos fora de batalha" },
    { file: "evolucoes-especiais.html", icon: ICONS.evolucoes, label: "Evoluções Especiais", desc: "Itens, companheiro e requisitos" },
    { file: "formas-especiais.html", icon: ICONS.formas, label: "Formas e Variações", desc: "Fusões, mudanças de forma e Shinies" },
    { file: "pokeparadas.html", icon: ICONS.pokeparadas, label: "Poképaradas", desc: "Como solicitar sem complicar" }
  ];

  const EXTRA_TOOL_FILES = new Set(["central-mega.html", "central-max.html"]);

  const baseStyles = `
    :host, *, *::before, *::after { box-sizing: border-box; }
    :host { display:block; width:100%; position:sticky; top:0; z-index:800; font-family:'Inter',system-ui,-apple-system,'Segoe UI',sans-serif; -webkit-font-smoothing:antialiased; text-rendering:optimizeLegibility; --gn-accent:#facc15; }
  `;

  function currentFile(){
    const file=location.pathname.split("/").filter(Boolean).pop();
    return file && file.includes(".") ? file : "index.html";
  }

  function themeState(){
    const docEl = document.documentElement;
    let stored = "auto";
    try { stored = localStorage.getItem("go-nexus-theme") || "auto"; } catch(_) {}
    const mode = docEl.dataset.themeMode || stored;
    let resolved = docEl.dataset.theme;
    if(!docEl.dataset.themeMode){
      if(mode === "dark") resolved = "dark";
      else if(mode === "light") resolved = "light";
      else resolved = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return { resolved: resolved === "dark" ? "dark" : "light", mode };
  }

  function themeButtonCopy(state){
    if(state.mode === "dark") return { icon:"🌙", text:"Escuro", label:"Tema escuro ativo. Toque para alternar para claro" };
    if(state.mode === "light") return { icon:"☀️", text:"Claro", label:"Tema claro ativo. Toque para alternar para automático" };
    return { icon: state.resolved === "dark" ? "◐" : "◑", text:"Auto", label:"Tema automático ("+(state.resolved==="dark"?"escuro":"claro")+"). Toque para alternar" };
  }

  class GoNexusHeader extends HTMLElement {
    connectedCallback(){
      if(this.shadowRoot) return;
      const current=currentFile();
      const inTools=TOOLS.some(x=>x.file===current) || EXTRA_TOOL_FILES.has(current);
      const toolLinks=TOOLS.map(page=>{
        const active=current===page.file || (page.file==='central-poderes.html' && EXTRA_TOOL_FILES.has(current));
        return `<a href="${page.file}"${active?' class="active" aria-current="page"':''}><span class="tool-icon" aria-hidden="true">${page.icon}</span><span class="tool-copy"><strong>${page.label}</strong><small>${page.desc}</small></span></a>`;
      }).join("");
      const root=this.attachShadow({mode:"open"});
      root.innerHTML=`
        <style>
          ${baseStyles}
          header{width:100%;background:#ffffff;border-bottom:1px solid #d4e0f2;position:relative;z-index:800;transition:background-color .22s ease,border-color .22s ease,box-shadow .22s ease,backdrop-filter .22s ease}
          header.is-scrolled{background:rgba(255,255,255,.84);border-bottom-color:rgba(196,213,238,.88);box-shadow:0 10px 28px rgba(10,27,61,.09);backdrop-filter:blur(14px) saturate(165%);-webkit-backdrop-filter:blur(14px) saturate(165%)}
          .bar{width:min(1190px,100%);min-height:68px;padding:10px 20px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:14px;transition:min-height .22s ease,padding .22s ease}
          header.is-scrolled .bar{min-height:56px;padding:6px 20px}
          .identity{display:flex;align-items:center;gap:10px;min-width:0}
          .mark{width:43px;height:43px;display:grid;place-items:center;flex:none;border-radius:13px;background:#1d4ed8;border:2px solid #0a1b3d;box-shadow:0 4px 12px rgba(29,78,216,.24)}
          .mark svg{width:27px;height:27px}
          .brand-wrap{display:flex;flex-direction:column;gap:1px}
          .brand{font:800 1.28rem/1.05 'Inter',sans-serif;letter-spacing:-.04em;color:#0a1b3d;text-decoration:none;display:flex;align-items:center;gap:5px;white-space:nowrap}
          .brand .nexus{color:#1d4ed8}
          .brand .version{display:inline-flex;align-items:center;padding:2px 6px;border-radius:6px;background:#facc15;color:#0a1b3d;font:800 .72rem 'IBM Plex Mono',monospace;letter-spacing:-.02em}
          .subtitle{color:#52688a;font-size:.7rem;line-height:1.2;font-weight:600}
          .nav-wrap{display:flex;align-items:center;gap:8px;margin-left:auto}
          nav.nav{display:flex;align-items:center;gap:4px}
          .navlink,details.toolmenu>summary,.theme-btn,.install-btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:8px 12px;border:1px solid transparent;border-radius:10px;background:transparent;color:#1f3b66;cursor:pointer;font:700 .83rem 'Inter',sans-serif;text-decoration:none;white-space:nowrap;gap:6px;touch-action:manipulation;transition:background-color .16s ease,color .16s ease,border-color .16s ease,transform .16s ease}
          .navlink:active,details.toolmenu>summary:active,.theme-btn:active,.install-btn:active{transform:scale(.97)}
          .navlink.active{color:#1d4ed8;background:#e8f0fe}
          .navlink.cta{background:#1d4ed8;color:#fff}
          .navlink.cta.active,.navlink.cta:hover{background:#1e40af;color:#fff}
          .navlink:hover,details.toolmenu>summary:hover,.theme-btn:hover{background:#edf3fc;color:#0a1b3d}
          .theme-btn{border-color:#d4e0f2;background:#f4f8ff;padding:8px 11px;font-size:.78rem}
          .install-btn{border-color:#facc15;background:#fef9c3;color:#0a1b3d;font-size:.78rem;font-weight:800}
          .install-btn .i-icon{width:17px;height:17px;flex:none}
          .install-btn[hidden]{display:none}
          .navlink:focus-visible,summary:focus-visible,.menu a:focus-visible,.theme-btn:focus-visible,.install-btn:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}
          details.toolmenu{position:relative}
          details.toolmenu>summary{list-style:none;gap:6px}
          details.toolmenu>summary::-webkit-details-marker{display:none}
          .chev{display:grid;place-items:center;flex:none;width:28px;height:28px;position:relative;border:1px solid #c6d7ef;border-radius:7px;background:#e8f0fe;font-size:0;color:transparent}
          .chev::after{content:"";width:8px;height:8px;border-right:2px solid #1d4ed8;border-bottom:2px solid #1d4ed8;transform:translateY(-2px) rotate(45deg);transition:transform .18s}
          details.toolmenu[open] .chev::after{transform:translateY(2px) rotate(225deg)}
          @keyframes gnMenuIn{from{opacity:0;transform:translateY(-7px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
          .menu{position:absolute;right:0;top:calc(100% + 12px);z-index:900;width:min(540px,calc(100vw - 28px));max-height:min(74vh,660px);overflow-y:auto;padding:10px;background:#fff;border:1px solid #c9d8ef;border-radius:17px;box-shadow:0 20px 60px rgba(10,27,61,.2);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;transform-origin:top right}
          details.toolmenu[open] .menu{animation:gnMenuIn .2s cubic-bezier(.22,1,.36,1)}
          .menu a{display:flex;align-items:center;gap:10px;min-width:0;padding:10px;border-radius:11px;text-decoration:none;color:#0a1b3d;border:1px solid transparent;touch-action:manipulation;transition:background-color .15s ease,border-color .15s ease,transform .15s ease}
          .menu a:hover,.menu a.active{background:#e8f0fe;border-color:#c6d9fa}
          .menu a:hover{transform:translateX(2px)}
          .menu a:active{transform:scale(.985)}
          .tool-icon{width:36px;height:36px;flex:0 0 36px;border-radius:10px;background:#1d4ed8;color:#ffffff;display:grid;place-items:center;padding:7px}
          .tool-icon svg{width:100%;height:100%}
          .tool-copy{min-width:0;display:flex;flex-direction:column;gap:2px}
          .tool-copy strong{font-size:.82rem;color:#0a1b3d;line-height:1.25}
          .tool-copy small{font-size:.69rem;color:#4b6183;line-height:1.28;white-space:normal}
          .mobile-bottom{display:none}

          :host([data-theme="dark"]) header, header.is-dark{background:#091426;border-bottom-color:#1e3252}
          :host([data-theme="dark"]) header.is-scrolled, header.is-dark.is-scrolled{background:rgba(9,20,38,.84);border-bottom-color:rgba(36,56,88,.88);box-shadow:0 12px 32px rgba(0,0,0,.42)}
          :host([data-theme="dark"]) .mark, header.is-dark .mark{background:#1d4ed8;border-color:#facc15;box-shadow:0 4px 16px rgba(37,99,235,.32)}
          :host([data-theme="dark"]) .brand, header.is-dark .brand{color:#f8fafc}
          :host([data-theme="dark"]) .brand .nexus, header.is-dark .brand .nexus{color:#60a5fa}
          :host([data-theme="dark"]) .brand .version, header.is-dark .brand .version{background:#fde047;color:#07111f}
          :host([data-theme="dark"]) .subtitle, header.is-dark .subtitle{color:#94a3b8}
          :host([data-theme="dark"]) .navlink,:host([data-theme="dark"]) details.toolmenu>summary,:host([data-theme="dark"]) .theme-btn,
          header.is-dark .navlink, header.is-dark details.toolmenu>summary, header.is-dark .theme-btn{color:#e2e8f0}
          :host([data-theme="dark"]) .navlink:hover,:host([data-theme="dark"]) details.toolmenu>summary:hover,:host([data-theme="dark"]) .theme-btn:hover,
          header.is-dark .navlink:hover, header.is-dark details.toolmenu>summary:hover, header.is-dark .theme-btn:hover{background:#152540;color:#fff}
          :host([data-theme="dark"]) .navlink.active, header.is-dark .navlink.active{background:#162d56;color:#fde047}
          :host([data-theme="dark"]) .navlink.cta, header.is-dark .navlink.cta{background:#2563eb;color:#fff}
          :host([data-theme="dark"]) .theme-btn, header.is-dark .theme-btn{background:#112039;border-color:#263d61;color:#fde047}
          :host([data-theme="dark"]) .install-btn, header.is-dark .install-btn{background:#fde047;border-color:#fde047;color:#07111f}
          :host([data-theme="dark"]) .chev, header.is-dark .chev{background:#162a48;border-color:#2e4a73}
          :host([data-theme="dark"]) .chev::after, header.is-dark .chev::after{border-color:#fde047}
          :host([data-theme="dark"]) .menu, header.is-dark .menu{background:#0e1b31;border-color:#263d61;box-shadow:0 22px 60px rgba(0,0,0,.58)}
          :host([data-theme="dark"]) .menu a, header.is-dark .menu a{color:#f1f5f9}
          :host([data-theme="dark"]) .menu a:hover,:host([data-theme="dark"]) .menu a.active,
          header.is-dark .menu a:hover, header.is-dark .menu a.active{background:#172b4d;border-color:#355586}
          :host([data-theme="dark"]) .tool-copy strong, header.is-dark .tool-copy strong{color:#f8fafc}
          :host([data-theme="dark"]) .tool-copy small, header.is-dark .tool-copy small{color:#94a3b8}
          :host([data-theme="dark"]) .navlink:focus-visible,:host([data-theme="dark"]) summary:focus-visible,:host([data-theme="dark"]) .menu a:focus-visible,:host([data-theme="dark"]) .theme-btn:focus-visible,
          header.is-dark .navlink:focus-visible, header.is-dark summary:focus-visible, header.is-dark .menu a:focus-visible, header.is-dark .theme-btn:focus-visible{outline-color:#fde047}

          @media(max-width:940px){
            .theme-btn .t-label,.install-btn .i-label{display:none}
            .theme-btn,.install-btn{min-width:42px;padding:6px 9px}
          }
          @media(max-width:768px){
            .bar{min-height:60px;padding:8px 12px;gap:6px}
            header.is-scrolled .bar{min-height:52px;padding:5px 12px}
            .identity{gap:7px}
            .mark{width:34px;height:34px;border-radius:10px}.mark svg{width:21px;height:21px}
            .brand{font-size:1.01rem;gap:4px}.subtitle{display:none}
            .nav-wrap{gap:5px;flex:0 0 auto}
            nav.nav>.navlink{display:none}
            .theme-btn,.install-btn{min-height:40px;min-width:40px;padding:6px 8px;font-size:.74rem}
            .theme-btn .t-label,.install-btn .i-label{display:none}
            details.toolmenu>summary{min-height:40px;width:42px;border:1px solid #c9d8ef;border-radius:11px;background:#f4f8ff;gap:0;padding:0}
            :host([data-theme="dark"]) details.toolmenu>summary, header.is-dark details.toolmenu>summary{background:#112039;border-color:#263d61}
            details.toolmenu>summary span:not(.chev){font-size:0;line-height:0}
            details.toolmenu>summary span:not(.chev):before{content:"☰";font-size:20px;color:#1d4ed8;line-height:1}
            :host([data-theme="dark"]) details.toolmenu>summary span:not(.chev):before, header.is-dark details.toolmenu>summary span:not(.chev):before{color:#fde047}
            details.toolmenu>summary .chev{display:none}
            .menu{position:absolute;right:0;top:calc(100% + 10px);width:min(355px,calc(100vw - 24px));max-height:min(68vh,620px);grid-template-columns:1fr}
            .mobile-bottom{position:fixed;left:0;right:0;bottom:0;z-index:900;display:grid;grid-template-columns:repeat(4,1fr);align-items:stretch;padding:5px 7px calc(5px + env(safe-area-inset-bottom));background:rgba(255,255,255,.92);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-top:1px solid #d4e0f2;box-shadow:0 -8px 25px rgba(10,27,61,.12)}
            :host([data-theme="dark"]) .mobile-bottom, .mobile-bottom.is-dark{background:rgba(9,20,38,.92);border-top-color:#1e3252;box-shadow:0 -8px 25px rgba(0,0,0,.45)}
            .mobile-bottom a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;border-radius:11px;color:#4b6183;text-decoration:none;font:700 10px/1.3 'Inter',sans-serif;touch-action:manipulation;transition:background-color .15s ease,color .15s ease,transform .14s ease}
            .mobile-bottom a:active{transform:scale(.95)}
            .mobile-bottom a.active{color:#1d4ed8;background:#e8f0fe}
            :host([data-theme="dark"]) .mobile-bottom a, .mobile-bottom.is-dark a{color:#94a3b8}
            :host([data-theme="dark"]) .mobile-bottom a.active, .mobile-bottom.is-dark a.active{color:#fde047;background:#152847}
            .mobile-bottom a svg{height:21px;width:21px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
          }
          @media(prefers-reduced-motion:reduce){
            header,.bar,.navlink,details.toolmenu>summary,.theme-btn,.install-btn,.menu a,.mobile-bottom a,.chev::after{transition:none!important}
            details.toolmenu[open] .menu{animation:none!important}
            .navlink:active,details.toolmenu>summary:active,.theme-btn:active,.install-btn:active,.menu a:hover,.menu a:active,.mobile-bottom a:active{transform:none!important}
          }
        </style>
        <header>
          <div class="bar">
            <div class="identity">
              <a class="mark" href="index.html" aria-label="GO Nexus — início">
                <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
                  <circle cx="20" cy="20" r="12.5" stroke="#fff" stroke-width="2.5"/>
                  <path d="M7.5 20h7.5m10 0h7.5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
                  <circle cx="20" cy="20" r="4.5" fill="#facc15" stroke="#fff" stroke-width="2"/>
                </svg>
              </a>
              <div class="brand-wrap">
                <a class="brand" href="index.html" aria-label="GO Nexus — início">GO <span class="nexus">NEXUS</span><span class="version">3.0</span></a>
              </div>
            </div>
            <div class="nav-wrap">
              <button type="button" class="install-btn" id="installPwaBtn" aria-label="Instalar aplicativo GO Nexus" title="Instalar aplicativo" hidden><svg class="i-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg><span class="i-label">Instalar</span></button>
              <button type="button" class="theme-btn" id="themeToggleBtn" aria-label="Alternar tema"><span class="t-icon" aria-hidden="true"></span><span class="t-label"></span></button>
              <nav class="nav" aria-label="Navegação principal">
                <a class="navlink${current==='index.html'?' active':''}" href="index.html"${current==='index.html'?' aria-current="page"':''}>Início</a>
                <details class="toolmenu${inTools?' active':''}"><summary><span>Ferramentas</span><span class="chev" aria-hidden="true"></span></summary><div class="menu">${toolLinks}</div></details>
                <a class="navlink${current==='agenda.html'?' active':''}" href="agenda.html"${current==='agenda.html'?' aria-current="page"':''}>Agenda</a>
                <a class="navlink" href="index.html#novidades">Novidades</a>
                <a class="navlink cta${current==='quiz.html'?' active':''}" href="quiz.html"${current==='quiz.html'?' aria-current="page"':''}>Quiz ↗</a>
              </nav>
            </div>
          </div>
        </header>
        <nav class="mobile-bottom" aria-label="Navegação principal no celular">
          <a href="index.html" class="${current==='index.html'?'active':''}" aria-label="Início"><svg viewBox="0 0 24 24"><path d="m3 11 9-7 9 7v9h-7v-6h-4v6H3z"/></svg><span>Início</span></a>
          <a href="index.html#ferramentas" aria-label="Ferramentas"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg><span>Ferramentas</span></a>
          <a href="agenda.html" class="${current==='agenda.html'?'active':''}" aria-label="Agenda"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h3m-3 4h8"/></svg><span>Agenda</span></a>
          <a href="quiz.html" class="${current==='quiz.html'?'active':''}" aria-label="Quiz"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.2 1.8c-.9.7-1.7 1.2-1.7 2.7m0 3.3h.01"/></svg><span>Quiz</span></a>
        </nav>`;

      const details=root.querySelector('details');
      root.addEventListener('keydown',e=>{if(e.key==='Escape'&&details.open){details.open=false;details.querySelector('summary').focus();}});
      document.addEventListener('click',e=>{if(details.open && !this.contains(e.target) && !details.contains(e.composedPath()[0])) details.open=false;});

      const headerEl=root.querySelector('header');
      const mobileBottomEl=root.querySelector('.mobile-bottom');
      const syncScroll=()=>{
        const scrolled=window.scrollY>14;
        headerEl?.classList.toggle('is-scrolled', scrolled);
        const h=headerEl?Math.round(headerEl.getBoundingClientRect().height):64;
        document.documentElement.style.setProperty('--gn-header-h', h+'px');
      };
      window.addEventListener('scroll', syncScroll, {passive:true});
      window.addEventListener('resize', syncScroll, {passive:true});
      if(typeof ResizeObserver==='function' && headerEl){
        new ResizeObserver(syncScroll).observe(headerEl);
      }
      syncScroll();

      const finePointer=window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');
      const reducedMotion=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
      const ctaBtn=root.querySelector('.navlink.cta');
      if(ctaBtn){
        ctaBtn.addEventListener('pointermove',e=>{
          if(e.pointerType!=='mouse'||!finePointer?.matches||reducedMotion?.matches)return;
          const r=ctaBtn.getBoundingClientRect();
          const dx=((e.clientX-(r.left+r.width/2))/(r.width/2))*4;
          const dy=((e.clientY-(r.top+r.height/2))/(r.height/2))*3;
          ctaBtn.style.transform=`translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0)`;
        });
        ctaBtn.addEventListener('pointerleave',()=>{ ctaBtn.style.transform=''; });
      }
      const themeBtn=root.getElementById('themeToggleBtn');
      const syncTheme=()=>{
        const st=themeState();
        this.setAttribute('data-theme', st.resolved);
        const isDark=st.resolved==='dark';
        headerEl?.classList.toggle('is-dark', isDark);
        mobileBottomEl?.classList.toggle('is-dark', isDark);
        const copy=themeButtonCopy(st);
        themeBtn.querySelector('.t-icon').textContent=copy.icon;
        themeBtn.querySelector('.t-label').textContent=copy.text;
        themeBtn.setAttribute('aria-label', copy.label);
        themeBtn.title=copy.label;
      };
      themeBtn.addEventListener('click',()=>{
        if(window.GoNexusTheme){
          window.GoNexusTheme.cycleMode();
        } else {
          const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
          document.documentElement.dataset.theme=next;
          syncTheme();
        }
      });
      window.addEventListener('gn-theme-change', syncTheme);
      window.addEventListener('DOMContentLoaded', syncTheme, {once:true});
      new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-theme-mode']});
      syncTheme();

      const installBtn=root.getElementById('installPwaBtn');
      this.syncInstall=()=>{ installBtn.hidden=!deferredPrompt; };
      installBtn.addEventListener('click',async()=>{
        if(!deferredPrompt)return;
        deferredPrompt.prompt();
        try{ await deferredPrompt.userChoice; }catch(_){}
        deferredPrompt=null;
        this.syncInstall();
      });
      this.syncInstall();
    }
  }

  class GoNexusFooter extends HTMLElement {
    connectedCallback(){
      if(this.shadowRoot) return;
      const root=this.attachShadow({mode:"open"});
      root.innerHTML=`<style>${baseStyles}footer{border-top:1px solid #d4e0f2;background:#e8eef8;color:#4b6183;margin-top:50px}.inner{width:min(1180px,100%);margin:auto;padding:24px 18px 32px}.top{display:flex;justify-content:space-between;gap:24px;align-items:start;margin-bottom:20px}.footer-title{font:800 1.24rem 'Inter',sans-serif;letter-spacing:-.03em;color:#0a1b3d}.footer-title b{color:#1d4ed8}.tag{font:500 .66rem 'IBM Plex Mono',monospace;color:#4b6183;margin-top:4px}.links{display:flex;flex-wrap:wrap;gap:10px 18px}.links a{color:#1d4ed8;text-decoration:none;font-size:.81rem;font-weight:600}.bottom{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;border-top:1px solid #d1ddef;padding-top:16px;font-size:.73rem;line-height:1.6}.bottom strong{color:#1e3a6d}:host([data-theme="dark"]) footer, footer.is-dark{border-top-color:#1e3252;background:#081224;color:#94a3b8}:host([data-theme="dark"]) .footer-title, footer.is-dark .footer-title{color:#f8fafc}:host([data-theme="dark"]) .footer-title b, footer.is-dark .footer-title b{color:#fde047}:host([data-theme="dark"]) .tag, footer.is-dark .tag{color:#94a3b8}:host([data-theme="dark"]) .links a, footer.is-dark .links a{color:#60a5fa}:host([data-theme="dark"]) .bottom, footer.is-dark .bottom{border-top-color:#1e3252}:host([data-theme="dark"]) .bottom strong, footer.is-dark .bottom strong{color:#e2e8f0}@media(max-width:768px){.top{flex-direction:column;gap:17px}.inner{padding:23px 17px 29px}.bottom{flex-direction:column}.tag{letter-spacing:0}}</style><footer><div class="inner"><div class="top"><div><div class="footer-title">GO NEXUS <b>3.0</b></div><div class="tag">NEXUS STUDIO / MOBILE FIRST</div></div><nav class="links" aria-label="Informações do projeto"><a href="index.html">Início</a><a href="index.html#ferramentas">Ferramentas</a><a href="central-poderes.html">Mega &amp; Max</a><a href="quiz.html">Quiz</a><a href="agenda.html">Agenda</a><a href="privacidade.html">Privacidade</a><a href="termos.html">Termos</a><a href="anuncie.html">Anuncie</a><a href="${FEEDBACK}" target="_blank" rel="noopener noreferrer">Feedback ↗</a></nav></div><div class="bottom"><span>Projeto independente. Não afiliado às empresas responsáveis pelo Pokémon GO.</span><span>Desenvolvido por <strong>DelorisNyx</strong> · Código de amizade: <strong>8596 0928 0640</strong></span><span>© 2026 GO Nexus</span></div></div></footer>`;
      const footerEl=root.querySelector('footer');
      const sync=()=>{
        const resolved=themeState().resolved;
        this.setAttribute('data-theme', resolved);
        footerEl?.classList.toggle('is-dark', resolved==='dark');
      };
      window.addEventListener('gn-theme-change', sync);
      window.addEventListener('DOMContentLoaded', sync, {once:true});
      new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-theme-mode']});
      sync();
    }
  }

  if(!customElements.get('go-nexus-header')) customElements.define('go-nexus-header',GoNexusHeader);
  if(!customElements.get('go-nexus-footer')) customElements.define('go-nexus-footer',GoNexusFooter);

  window.__GO_NEXUS_BASE_STYLES=baseStyles;
  const LITE_EGG_IMAGE='egg-original.png?v=studio-20261012-restored';
  const mountLazyEgg=()=>{
    if(currentFile()!=='index.html')return;
    if(document.getElementById('gnx-egg-placeholder') || document.querySelector('go-nexus-cosmic-egg'))return;
    const wrap=document.createElement('div');
    wrap.id='gnx-egg-placeholder';
    wrap.className='gn-explore-card gn-cosmic-card';
    wrap.innerHTML='<button type="button" title="Toque três vezes para revelar uma surpresa" aria-label="Descobrir o ovo misterioso do GO Nexus" style="display:block;width:58px;height:58px;border:0;padding:0;background:transparent;cursor:pointer;filter:drop-shadow(0 4px 9px rgba(13,39,65,.20))"><img alt="" width="58" height="58" src="'+LITE_EGG_IMAGE+'" style="width:58px;height:58px;object-fit:contain"></button><span class="gn-cosmic-copy"><strong>Ovo misterioso</strong><small>Toque e descubra.</small></span><span data-lazy-status role="status" style="position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">Ovo misterioso.</span>';
    const button=wrap.querySelector('button'), status=wrap.querySelector('[data-lazy-status]');
    const loadScript=src=>new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=src;script.async=true;
      script.onload=resolve;
      script.onerror=()=>{script.remove();reject(new Error('Falha ao carregar '+src))};
      document.head.appendChild(script);
    });
    let eggReady=false, eggEl=null;
    button.addEventListener('click',async()=>{
      if(eggReady && eggEl && typeof eggEl.hatchCosmic==='function'){
        eggEl.hatchCosmic();
        return;
      }
      if(button.disabled)return;
      button.disabled=true;status.textContent='Acordando o ovo...';
      try{
        await Promise.all([1,2,3,4,5].map(n=>loadScript('cosmos-assets-'+n+'.js?v=20261012')));
        await loadScript('cosmos.js?v=3.0.8');
        eggEl=document.querySelector('go-nexus-cosmic-egg');
        if(eggEl) eggEl.setAttribute('no-dock','');
        eggReady=true;
        button.disabled=false;
        button.style.transform='scale(1.06)';
        button.style.filter='drop-shadow(0 0 12px rgba(250,204,21,.55)) drop-shadow(0 4px 9px rgba(13,39,65,.24))';
        wrap.querySelector('.gn-cosmic-copy strong').textContent='O ovo reagiu!';
        wrap.querySelector('.gn-cosmic-copy small').textContent='Toque mais uma vez para abrir.';
        button.setAttribute('aria-label','Ovo misterioso reagiu. Toque mais uma vez para abrir');
        status.textContent='O ovo reagiu. Toque mais uma vez para abrir.';
      }catch(error){
        button.disabled=false;
        status.textContent='Não foi possível abrir. Toque para tentar de novo.';
        console.warn('GO Nexus: a experiência opcional não pôde carregar.',error);
      }
    });
    const slot=document.querySelector('#explorar .gn-two-lanes');
    (slot||document.body).appendChild(wrap);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountLazyEgg,{once:true});else mountLazyEgg();

  const mountBackToTop=()=>{
    if(document.querySelector('.gn-back-to-top'))return;
    const button=document.createElement('button');
    button.type='button';button.className='gn-back-to-top';button.textContent='↑ Topo';
    button.setAttribute('aria-label','Voltar ao topo da página');
    button.setAttribute('aria-hidden','true');
    button.tabIndex=-1;
    document.body.appendChild(button);
    const toggle=()=>{
      const show=window.scrollY>=600;
      button.classList.toggle('is-visible',show);
      button.setAttribute('aria-hidden',show?'false':'true');
      button.tabIndex=show?0:-1;
    };
    window.addEventListener('scroll',toggle,{passive:true});
    button.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
    toggle();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountBackToTop,{once:true});else mountBackToTop();

  const mountBreadcrumb=()=>{
    const page=currentFile();
    if(page==='index.html'||document.querySelector('.gn-breadcrumb,.al-breadcrumb'))return;
    const target=document.querySelector('body.page-search > header')||document.querySelector('main');
    if(!target)return;
    const match=TOOLS.find(tool=>tool.file===page);
    const title=match?.label||({'central-mega.html':'Central Mega','central-max.html':'Central Max','quiz.html':'Quiz GO Nexus','eventos.html':'Outros eventos','temporada.html':'Destinos dos Sonhos','agenda.html':'Agenda GO','anuncie.html':'Anuncie','privacidade.html':'Privacidade','termos.html':'Termos de Uso'}[page]||'GO Nexus');
    const crumbs=document.createElement('div');
    crumbs.className='gn-breadcrumb';
    const link=document.createElement('a');
    link.href='index.html#ferramentas';link.textContent='Todas as ferramentas';
    const slash=document.createElement('span');slash.className='gn-slash';slash.textContent='/';
    const label=document.createElement('span');label.className='gn-current';label.textContent=title;
    crumbs.append(link,slash,label);
    target.prepend(crumbs);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountBreadcrumb,{once:true});else mountBreadcrumb();

  const initAccordions=()=>{
    const all=[...document.querySelectorAll('details.nx-accordion[data-nx-group]')];
    all.forEach(d=>{
      if(d.dataset.nxReady) return;
      d.dataset.nxReady='1';
      d.addEventListener('toggle',()=>{
        if(!d.open) return;
        const group=d.dataset.nxGroup;
        if(group && matchMedia('(max-width: 700px)').matches){
          all.forEach(other=>{if(other!==d&&other.open&&other.dataset.nxGroup===group) other.open=false;});
        }
      });
    });
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initAccordions,{once:true}); else initAccordions();
})();
