import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const root = process.cwd();
const pages = fs.readdirSync(root).filter(name=>name.endsWith('.html'));
const failures = [];
assert.ok(fs.statSync('nav.js').size < 450000, 'Navegação deve permanecer leve');
let checkedScripts = 0;

for (const filename of fs.readdirSync(root).filter(name=>name.endsWith('.js'))) {
  new vm.Script(fs.readFileSync(filename,'utf8'),{filename});
  checkedScripts++;
}
for (const filename of pages) {
  const html = fs.readFileSync(filename,'utf8');
  for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if(match[1].includes('src=')) continue;
    if(match[1].includes('application/json') || match[1].includes('application/ld+json'))continue;
    if(match[2].trim())new vm.Script(match[2],{filename:filename+':inline'});
  }
  for(const match of html.matchAll(/\b(?:src|href)=["']([^"'#]+)["']/g)){
    const raw=match[1].split(/[?#]/)[0];
    if(!raw || raw.includes('$') || /^[a-z]+:/i.test(raw) || raw.startsWith('//') || raw.startsWith('#') || raw.startsWith('data:'))continue;
    if(/\.(?:js|css|html|json)$/.test(raw) && !fs.existsSync(path.join(root,raw))) {
      failures.push(filename+' aponta para arquivo ausente: '+raw);
    }
  }
}
const news=JSON.parse(fs.readFileSync('news.json','utf8'));
const index=JSON.parse(fs.readFileSync('search-index.json','utf8'));
assert.equal(news.items.length,5,'News needs five articles');
assert.ok(news.items.every(item=>item.url.startsWith('https://pokemongo.com/pt-BR/news/')));
assert.ok(index.length>=11,'Search index missing modules');
assert.ok(index.every(item=>item.url && item.title));
console.log('Arquivos inspecionados:',pages.length,'HTML e',checkedScripts,'JS.');

const browser=await chromium.launch({headless:true});
try{
  for(const viewport of [{width:1365,height:850},{width:390,height:844},{width:360,height:780}]){
    const context=await browser.newContext({viewport});
    await context.route('**/*',route=> {
      const url=route.request().url();
      if(url.startsWith('http://127.0.0.1:8765/'))return route.continue();
      return route.abort();
    });
    for(const file of pages){
      const tab=await context.newPage();
      const errors=[];
      tab.on('pageerror',e=>errors.push(e.message));
      try {
        await tab.goto('http://127.0.0.1:8765/'+file,{waitUntil:'domcontentloaded',timeout:30000});
        await tab.waitForTimeout(180);
        const title=await tab.title();
        assert.ok(title,file+' sem título');
        // A Área Selvagem possui paleta e navegação próprias: verificar seu layout real.
        if(file==='area-selvagem.html'){
          assert.equal(await tab.locator('html').getAttribute('data-theme'),'dark','Área Selvagem deve preservar o tema escuro');
          assert.equal(await tab.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(8, 11, 25)','Fundo temático da Área Selvagem');
          assert.ok(await tab.locator('.wa-maxbar .wa-brand').isVisible(),'Marca da Área Selvagem visível');
          assert.ok(await tab.locator('#waTitle').isVisible(),'Título da Área Selvagem visível');
          if(viewport.width<=600){
            assert.ok(await tab.locator('.wa-bingo-spotlight').isVisible(),'Destaque do Bingo deve aparecer no mobile');
            assert.ok(await tab.locator('.wa-bingo-spotlight-button').isVisible(),'Botão do Bingo deve aparecer no mobile');
            const touchTarget=await tab.locator('#waBingoGrid .wa-bingo-card').first().locator('[data-flag="shiny"]').boundingBox().catch(()=>null);
            assert.ok(!touchTarget || touchTarget.height>=44,'Botão de marcação do Bingo deve ter pelo menos 44px');
            const mobileOverflow=await tab.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
            assert.ok(mobileOverflow<=2,'Área Selvagem mobile causa rolagem horizontal: '+mobileOverflow+' px');
          }
          await tab.locator('.wa-switch [data-day="sun"]').click();
          assert.equal(await tab.locator('#waSunday').isVisible(),true,'Agenda do domingo abre');
          assert.equal(await tab.locator('#waSaturday').isVisible(),false,'Agenda do sábado oculta após troca');
          const bingoCards=tab.locator('#waBingoGrid .wa-bingo-card');
          await bingoCards.first().waitFor({timeout:15000});
          await tab.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
          await tab.locator('.wa-bingo-spotlight-button').click();
          await tab.waitForTimeout(250);
          const jumpState=await tab.evaluate(()=>({
            hash:location.hash,
            top:document.getElementById('bingo').getBoundingClientRect().top
          }));
          assert.equal(jumpState.hash,'#bingo','Atalho do destaque atualiza a âncora do Bingo');
          assert.ok(Math.abs(jumpState.top)<=200,'Atalho do Bingo chega direto à cartela (top='+Math.round(jumpState.top)+')');
          assert.equal(await bingoCards.count(),80,'Bingo deve carregar as 80 entradas da lista do evento');
          await bingoCards.first().locator('[data-flag="shiny"]').click();
          await bingoCards.first().locator('[data-flag="perfect"]').click();
          assert.equal(await tab.locator('#waBingoShinyCount').innerText(),'1','Contador de Shiny');
          assert.equal(await tab.locator('#waBingoPerfectCount').innerText(),'1','Contador de 100% IV');
          assert.equal(await tab.locator('#waBingoBackgroundCount').innerText(),'0','Contador de Fundo Especial começa zerado');
          assert.equal(await tab.locator('#waBingoCaughtCount').innerText(),'1 / 80','Contador de espécies marcadas');
          const eligibleCards=tab.locator('#waBingoGrid .wa-bingo-card[data-background-eligible="true"]');
          assert.equal(await eligibleCards.count(),8,'Oito encontros/formas são elegíveis a Fundo Especial');
          assert.equal(await bingoCards.first().locator('[data-flag="background"]').count(),0,'Pokémon não elegíveis não recebem botão de Fundo');
          await bingoCards.nth(1).locator('[data-flag="shiny"]').click();
          assert.equal(await tab.locator('#waBingoShinyCount').innerText(),'2','Segundo Shiny contabilizado');
          assert.equal(await tab.locator('#waBingoCaughtCount').innerText(),'2 / 80','Duas espécies selecionadas');
          await eligibleCards.first().locator('[data-flag="background"]').click();
          assert.equal(await tab.locator('#waBingoBackgroundCount').innerText(),'1','Contador de Fundo Especial');
          assert.equal(await tab.locator('#waBingoCaughtCount').innerText(),'3 / 80','Três espécies/conquistas registradas');
          const stored=await tab.evaluate(()=>JSON.parse(localStorage.getItem('gonexus-area-selvagem-bingo-2026-v1')));
          assert.equal(stored.progress['10101'].shiny,true,'Shiny salvo no navegador');
          assert.equal(stored.progress['10101'].perfect,true,'100% IV salvo no navegador');
          assert.equal(stored.progress['10105'].shiny,true,'Segundo Shiny salvo');
          const downloadWait=tab.waitForEvent('download');
          await tab.evaluate(()=>{
            window.__bingoExportLabels=[];
            const original=CanvasRenderingContext2D.prototype.fillText;
            CanvasRenderingContext2D.prototype.fillText=function(text,...args){
              window.__bingoExportLabels.push(String(text));
              return original.call(this,text,...args);
            };
          });
          await tab.locator('#waBingoExport').click();
          const download=await downloadWait;
          assert.equal(download.suggestedFilename(),'go-nexus-bingo-area-selvagem-2026.png','Nome do PNG exportado');
          const exportLabels=await tab.evaluate(()=>window.__bingoExportLabels);
          assert.ok(exportLabels.includes('Sandshrew de Alola'),'PNG inclui primeiro Pokémon marcado');
          assert.ok(exportLabels.includes('Diglett de Alola'),'PNG inclui segundo Pokémon marcado');
          assert.ok(!exportLabels.includes('Magnemite'),'PNG não deve incluir Pokémon sem marcação');
          assert.ok(exportLabels.some(value=>value.includes('2 SHINY')&&value.includes('1 COM 100% IV')&&value.includes('1 COM FUNDO')&&value.includes('3 ESPÉCIES')),'Resumo do PNG reflete Shiny, 100% e Fundo Especial');
          assert.ok(exportLabels.includes('FUNDO'),'PNG destaca o selo de Fundo Especial');
          await tab.locator('.wa-bingo-filter[data-filter="aco"]').click();
          assert.equal(await tab.locator('#waBingoGrid .wa-bingo-card').count(),22,'Filtro do habitat Aço');
          await tab.locator('.wa-bingo-filter[data-filter="incenso"]').click();
          assert.equal(await tab.locator('#waBingoGrid .wa-bingo-card').count(),16,'Filtro de encontros por Incenso');
          await tab.locator('#waBingoClearFilter').click();
          await tab.locator('#waBingoSearch').fill('Palkia');
          assert.equal(await tab.locator('#waBingoGrid .wa-bingo-card').count(),1,'Busca por nome no bingo');
          const resetButton=tab.locator('#waBingoReset');
          assert.equal(await resetButton.innerText(),'Limpar seleção','Botão de limpeza identificado');
          assert.equal(await resetButton.evaluate(el=>!!el.closest('.wa-bingo-toolbar')),true,'Limpar seleção fica acima da cartela');
          const exportButton=tab.locator('#waBingoExport');
          assert.match(await exportButton.innerText(),/Baixar cartela em PNG|Gerar PNG/i,'Botão de gerar imagem identificado');
          assert.equal(await exportButton.evaluate(el=>!!el.closest('.wa-bingo-toolbar')),true,'Gerar PNG fica junto aos outros controles');
          if(viewport.width<=600){
            const exportBox=await exportButton.boundingBox();
            assert.ok(exportBox && exportBox.height>=44,'Gerar PNG tem área de toque adequada');
            const actionStyles=await tab.locator('.wa-bingo-tool-actions').evaluate(el=>{
              const style=getComputedStyle(el);
              return {display:style.display,columns:style.gridTemplateColumns.split(' ').length};
            });
            assert.equal(actionStyles.display,'grid','Ações do Bingo em grade no celular');
            assert.equal(actionStyles.columns,viewport.width<=380?2:3,'Ações do Bingo cabem na largura do celular');
            const actionBoxes=await Promise.all([
              tab.locator('#waBingoClearFilter').boundingBox(),
              tab.locator('#waBingoReset').boundingBox(),
              tab.locator('#waBingoExport').boundingBox()
            ]);
            assert.ok(actionBoxes.every(box=>box && box.height>=48),'Todos os controles têm área de toque adequada');
          }
          if(viewport.width<=600){
            const resetBox=await resetButton.boundingBox();
            assert.ok(resetBox && resetBox.height>=44,'Limpar seleção tem área de toque adequada');
          }
          tab.once('dialog',dialog=>dialog.accept());
          await resetButton.click();
          assert.equal(await tab.locator('#waBingoCaughtCount').innerText(),'0 / 80','Limpar seleção zera o progresso');
          const cleared=await tab.evaluate(()=>JSON.parse(localStorage.getItem('gonexus-area-selvagem-bingo-2026-v1')));
          assert.deepEqual(cleared.progress,{},'Limpar seleção apaga as marcações salvas');
          const overflow=await tab.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
          assert.ok(overflow<=2,'Área Selvagem causa rolagem horizontal: '+overflow+' px');
          if(errors.length)throw new Error(errors.join(' | '));
          continue;
        }
        assert.equal(await tab.locator('html').getAttribute('data-theme'),'light',file+' deve usar o tema Studio');
        assert.ok(['rgb(237, 242, 249)','rgb(241, 245, 251)'].includes(await tab.evaluate(()=>getComputedStyle(document.body).backgroundColor)),file+' fundo neutro do Nexus Studio');
        const header=tab.locator('go-nexus-header');
        assert.ok(await header.count(),'Cabeçalho ausente');
        const whatsNewClose=tab.locator('#gnWhatsNewDialog[open] .gn-whatsnew-close');
        if(await whatsNewClose.count())await whatsNewClose.click();
        if(viewport.width<=768){
          const bottom=header.locator('.mobile-bottom');
          assert.equal(await bottom.evaluate(el=>getComputedStyle(el).display),'grid','Navegação inferior deve estar visível');
          assert.equal(await bottom.locator('a').count(),4,'Navegação inferior com quatro destinos');
          const menu=header.locator('details.toolmenu');
          await menu.locator('summary').click();
          assert.ok(await menu.locator('.menu a').first().isVisible(),'Menu não abre no celular');
          await tab.keyboard.press('Escape');
        }
        if(errors.length)throw new Error(errors.join(' | '));
        // Regressão visual: identidade clara consistente e conteúdo visível.
        const hero=tab.locator('main > .hero').first();
        if(await hero.count()){
          const heroStyle=await hero.evaluate(el=>{
            const s=getComputedStyle(el),h=el.querySelector('h1');
            return {bg:s.backgroundColor,image:s.backgroundImage,title:h?getComputedStyle(h).color:null};
          });
          assert.ok(heroStyle.image.includes('gradient')||heroStyle.bg==='rgb(255, 255, 255)',file+' hero precisa usar o gradiente claro Nexus Studio ou fundo branco');
          if(heroStyle.title)assert.equal(heroStyle.title,'rgb(11, 31, 59)',file+' título do hero com contraste incorreto');
        }
        const ads=await tab.locator('.gnx-ad-wrap').count();
        if(ads){
          assert.ok(await tab.locator('.gnx-ad-wrap').evaluateAll(elements=>elements.every(el=>getComputedStyle(el).display==='none')),file+' contém banner promocional visível');
        }
        if(file==='efeitos-aventura.html'){
          assert.equal(await tab.locator('.chip.on').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(37, 99, 235)','Filtro selecionado deve se destacar');
          assert.equal(await tab.locator('.grid .card').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)','Cards devem ter fundo claro');
          assert.equal(await tab.locator('.hero h1').first().isVisible(),true,'Título deve estar visível');
        }
        if(file==='index.html'){
          assert.ok(await tab.locator('.gn-v2-card').count()>=12,'A home deve mostrar as 12 ferramentas atuais');
          assert.ok(await tab.locator('.gn-v2-card').evaluateAll(cards=>cards.every(card=>card.tagName==='A'&&card.getAttribute('href'))),'Todos os cards devem levar a uma ferramenta');
          assert.ok(await tab.locator('.gn-v2-card').first().locator('p').innerText().then(v=>v.length<50),'Cards mobile devem ser concisos');
          if(viewport.width<=768){
            const readable=await tab.locator('.gn-v2-card p').first().evaluate(el=>({
              text:el.textContent.trim(),overflow:el.scrollWidth-el.clientWidth
            }));
            assert.ok(readable.text.length>0,'Descrição do card deve estar presente no celular');
            assert.ok(readable.overflow<=2,'Descrição do card não deve transbordar horizontalmente no celular');
          }
          assert.equal(await tab.locator('.gn-search-area').isVisible(),true,'Busca da home visível');
          
          assert.ok(await tab.locator('.gn-hero h1').textContent().then(t=>t.includes('Jogue com mais')),'Hero Studio presente');
          assert.ok(await tab.locator('go-nexus-header').evaluate(e=>/(?:2|3)\.0/.test(e.shadowRoot?.querySelector('.brand')?.textContent||'')),'Marca 3.0 na navegação');
          const overflow=await tab.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
          assert.ok(overflow<=2,'Página inicial causa rolagem horizontal: '+overflow+' px');
          await tab.keyboard.press('Control+k');
          assert.equal(await tab.locator('#globalSearch').evaluate(el=>document.activeElement===el),true,'Ctrl+K deve focar a busca global');
          await tab.locator('#globalSearch').fill('Ditto');
          assert.ok(await tab.locator('.search-result').count()>0,'Busca não retornou Ditto');
          await tab.locator('.news-card').first().waitFor({timeout:5000});
          assert.equal(await tab.locator('.news-card').count(),5,'Carrossel de notícias');
          assert.ok(await tab.locator('#gnx-egg-placeholder button').count(),'Ovo acessível sem conteúdo pesado');
          await tab.locator('#gnx-egg-placeholder button').click();
          await tab.locator('go-nexus-cosmic-egg').waitFor({state:'attached',timeout:15000});
          await tab.locator('#gnx-egg-placeholder .gn-cosmic-copy strong').filter({hasText:'O ovo reagiu!'}).waitFor({timeout:15000});
          await tab.locator('#gnx-egg-placeholder button').click();
          await tab.locator('go-nexus-cosmic-egg').locator('.overlay.open').waitFor({state:'visible',timeout:15000});
          assert.ok(await tab.locator('go-nexus-cosmic-egg').evaluate(el=>!!el.shadowRoot?.querySelector('.egg')),'Experiência secreta carregada');
        }
        if(file==='central-mega.html'){
          assert.ok(await tab.locator('.gn-breadcrumb').count(),'Breadcrumb não exibido nas ferramentas');
        }
        if(file==='calculadora.html'){
          await tab.locator('#answer').waitFor();
          assert.match(await tab.locator('#answer').innerText(),/Informe o preço/i,'Preço vazio precisa de aviso');
          await tab.locator('#price').fill('1000');
          assert.doesNotMatch(await tab.locator('#answer').innerText(),/Informe o preço/i);
        }
        if(file==='central-max.html'){
          await tab.locator('#maxAnswer').waitFor({state:'visible'}); // Calculadora agora é aberta, sem <details> ancestral.
          await tab.locator('.current[data-move="attack"]').selectOption('3');
          await tab.locator('.target[data-move="attack"]').selectOption('1');
          await tab.locator('.target[data-move="guard"]').selectOption('2');
          const summary=await tab.locator('#maxAnswer').innerText();
          assert.match(summary,/Atenção/);
          assert.match(summary,/1\.000 Partículas Max/,'Linhas válidas precisam aparecer');
        }
        if(file==='quiz.html'){
          await tab.locator('.mode').first().click();
          assert.ok(await tab.locator('#answers button').count()>0,'Perguntas do quiz');
          await tab.locator('#answers button').first().click();
          assert.ok(await tab.locator('#feedback').innerText());
        }
      } catch(e) {
        failures.push(file+' ['+viewport.width+'px]: '+e.message);
        if(failures.length<10)await tab.screenshot({path:'/tmp/'+file+'-'+viewport.width+'.png',fullPage:true}).catch(()=>{});
      } finally {await tab.close();}
    }
    await context.close();
  }
}finally{await browser.close();}
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
else console.log('OK: todas as páginas abrem em desktop e mobile; buscas, cálculos, notícias e quiz verificados.');
