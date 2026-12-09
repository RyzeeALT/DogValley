// Menus e persistência da v0.15. A simulação é suspensa enquanto um painel está aberto.
const interfaceDV = (() => {
    const KEY = 'dogvalley-slots-v15';
    const SETTINGS = 'dogvalley-settings-v15';
    const BACKUP_KEY = 'dogvalley-backup-v18';
    const defaults = { volume: 70, music: 65, effects: 80, quality: 'balanced', flashes: true };
    const read = (key, fallback) => {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
        catch { return fallback; }
    };
    let storageError = false;
    function write(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); storageError = false; return true; }
        catch { storageError = true; return false; }
    }
    const clamp = value => Math.max(0, Math.min(100, Number(value) || 0));
    const rawSettings = read(SETTINGS, {});
    const settings = { ...defaults, ...(rawSettings && typeof rawSettings === 'object' ? rawSettings : {}) };
    for (const key of ['volume','music','effects']) settings[key] = clamp(settings[key]);
    if (!['low','balanced','high'].includes(settings.quality)) settings.quality = 'balanced';
    settings.flashes = settings.flashes !== false;
    tecnicos.configure(settings.keys);
    settings.keys = tecnicos.controls();
    // Cópia anterior independente por slot. Só recupera automaticamente dados ilegíveis,
    // nunca um slot excluído de propósito.
    const validSlot = slot => slot && typeof slot==='object' && !Array.isArray(slot)
        && Number.isSafeInteger(slot.balance) && slot.balance>=0;
    const rawBackups = read(BACKUP_KEY, []);
    const backups = Array.from({length:3},(_,i)=>validSlot(rawBackups?.[i])?rawBackups[i]:null);
    let slots = read(KEY, null);
    let recovered = false;
    if (!Array.isArray(slots) && backups.some(Boolean)) {
        slots=backups.map(slot=>slot?{...slot}:null);recovered=true;write(KEY,slots);
    }
    if (!Array.isArray(slots)) {
        slots = [null, null, null];
        const legacy = read('dogvalley-v08', read('dogvalley-v1', null));
        if (legacy && typeof legacy === 'object' && !Array.isArray(legacy)) {
            slots[0] = { ...legacy, updated: Date.now() };
            write(KEY, slots);
        }
    }
    slots = Array.from({length:3}, (_, i) => {
        if (slots[i]===null) return null;
        if (validSlot(slots[i])) return slots[i];
        if(backups[i]) { recovered=true; return {...backups[i]}; }
        return null;
    });
    if(recovered)write(KEY,slots);
    function updateBackup(i,slot) {
        backups[i]=validSlot(slot)?{...slot}:null;
        return write(BACKUP_KEY,backups);
    }
    let current = -1, screen = 'title', back = 'title', api = null, selected = 'treat';
    let dialogue = null;
    let cancelConfirmation = null;
    let captureAction = null;
    const $ui = id => document.getElementById(id);
    const overlay = () => $ui('uiOverlay');
    const panel = () => $ui('uiPanel');
    const clean = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const btn = (id, text, cls = '') => `<button id="${id}" class="${cls}" type="button">${text}</button>`;
    const bind = (id, callback) => { $ui(id).onclick = callback; };
    const status = () => storageError ? 'Armazenamento indisponível: progresso apenas nesta sessão.' : 'Salvamento local neste navegador.';
    function show(name, title, subtitle, content, footer = '') {
        screen = name;
        api?.clear();
        overlay().hidden = false;
        overlay().classList.toggle('title-screen', name === 'title');
        overlay().dataset.screen = name;
        panel().dataset.screen = name;
        panel().scrollTop = 0;
        document.body.classList.add('ui-open');
        panel().innerHTML = `<div class="dv-head"><h2 id="uiTitle">${title}</h2><p>${subtitle}</p></div><div class="dv-content">${content}</div>${footer ? `<div class="dv-foot">${footer}</div>` : ''}`;
        if(name === 'title') decoratePixelHeading($ui('uiTitle'), true);
        api?.pause(true);
        panel().querySelector('button:not(:disabled), input, select')?.focus({preventScroll:true});
    }
    function title() {
        show('title','DogValley','Uma pequena vila. Grandes amizades.',`<div class="dv-characters"><img src="assets/player_0_0.png" alt=""><img class="dog" src="assets/dog_0_0.png" alt=""><img class="dog" src="assets/dog_0_4.png" alt=""></div><div class="dv-buttons">${btn('continueGame','Continuar','primary')}${btn('newGame','Novo jogo')}${btn('settingsGame','Configurações')}</div><p class="muted">Explore, cuide dos seus amigos e descubra a vila no seu ritmo.</p>`,`<span>v0.26.2 · Vale Vivo</span><span>3 slots</span>`);
        $ui('continueGame').disabled = !slots.some(Boolean);
        bind('continueGame', () => listSlots(false));
        bind('newGame', () => listSlots(true));
        bind('settingsGame', () => options('title'));
    }
    function listSlots(newGame) {
        const list = slots.map((slot,i) => {
            const where = regioes[slot?.region]?.nome || 'Vila Central';
            const details = slot ? `${where} · ${Math.max(0,Math.floor(Number(slot.balance)||0))} moedas · ${Math.max(0,Math.floor(Number(slot.completed)||0))} missões` : 'Espaço disponível';
            return `<div class="dv-slot ${slot ? '' : 'is-empty'}"><div><strong>Slot 0${i+1}</strong><p>${details}</p></div><div class="slot-actions">${btn('slot'+i,slot ? (newGame?'Substituir':'Carregar'):'Criar jogo', 'primary')}${slot ? btn('export'+i,'Exportar')+btn('del'+i,'Excluir','danger') : ''}${btn('import'+i,'Importar')}${slot&&backups[i]?btn('restore'+i,'Recuperar backup'):''}</div></div>`;
        }).join('');
        show('slots',newGame?'Novo jogo':'Carregar jogo','Escolha um espaço de salvamento.',list,`${btn('slotsBack','Voltar')}<span>${recovered?'Backup recuperado. ':''}${status()}</span>`);
        bind('slotsBack',title);
        slots.forEach((slot,i) => {
            const loadSlot = () => {
                current = i;
                const data = newGame || !slot ? {} : slot;
                if (newGame || !slot) { slots[i] = {}; updateBackup(i,null); }
                api.load(data);
                resume();
                save(api.snapshot());
                if (newGame || !slot) tecnicos.notify("Bem-vindo!", "Comece andando pela vila. Abra o Diário ("+tecnicos.hint("j")+") para acompanhar o tutorial.");
            };
            bind('slot'+i, () => {
                if (newGame && slot) confirmMenu(`Substituir o progresso do slot ${i+1}?`, loadSlot, () => listSlots(newGame));
                else loadSlot();
            });
            bind('import'+i,()=>importSlot(i,newGame));
            if (slot) bind('export'+i,()=>tecnicos.exportFile(slot,i));
            if(slot&&backups[i])bind('restore'+i,()=>confirmMenu(`Restaurar a cópia anterior do slot ${i+1}? O progresso atual será trocado pela cópia.`,()=>{
                const anterior=backups[i]; const atual=slots[i];
                slots[i]={...anterior};
                if(write(KEY,slots))updateBackup(i,atual);
                else slots[i]=atual;
                listSlots(newGame);
            },()=>listSlots(newGame)));
            if (slot) bind('del'+i, () => confirmMenu(`Excluir o slot ${i+1}? Esta ação não pode ser desfeita.`, () => {
                slots[i]=null; if(write(KEY,slots))updateBackup(i,null); listSlots(newGame);
            }, () => listSlots(newGame)));
        });
    }
    function confirmMenu(message, accept, cancel) {
        cancelConfirmation = cancel;
        show('confirm','Confirmar','',`<p>${clean(message)}</p><div class="dv-buttons">${btn('cancelConfirm','Cancelar')}${btn('acceptConfirm','Confirmar','danger')}</div>`);
        bind('cancelConfirm', () => { cancelConfirmation = null; cancel(); });
        bind('acceptConfirm', () => { cancelConfirmation = null; accept(); });
    }
    function resume() {
        screen = 'game'; overlay().hidden = true; document.body.classList.remove('ui-open');
        api.clear(); api.pause(false); api.focus();
    }
    function pause() {
        if (current < 0) return;
        show('pause','Pausa','O mundo está em pausa.',`<div class="dv-buttons">${btn('resumeGame','Continuar','primary')}${btn('pauseBag','Mochila')}${btn('pauseDogs','Meus cães')}${btn('pauseJournal','Diário')}${btn('backupGame','Exportar save')}${btn('saveGame','Salvar jogo')}${btn('pauseSettings','Configurações')}${btn('exitGame','Salvar e voltar ao início')}</div><p id="saveNotice" class="muted">Slot 0${current+1} · ${status()}</p>`);
        bind('resumeGame',resume); bind('pauseBag',()=>inventory('pause')); bind('pauseDogs',()=>dogsMenu('pause'));
        bind('saveGame',()=>{$ui('saveNotice').textContent=save(api.snapshot())?'Progresso salvo!':'Não foi possível salvar no navegador.';});
        bind('pauseSettings',()=>options('pause'));
        bind('pauseJournal',()=>journal('pause'));
        bind('backupGame',()=>{save(api.snapshot());tecnicos.exportFile(api.snapshot(),current);});
        bind('exitGame',()=>{const exit=()=>{current=-1;title();};if(save(api.snapshot())) exit();else confirmMenu('Não foi possível salvar. Voltar ao início mesmo assim?',exit,pause);});
    }
    function options(origin) {
        back=origin;
        const range=(k,label)=>`<div class="dv-setting"><label for="opt-${k}">${label}<span id="val-${k}">${settings[k]}%</span></label><input id="opt-${k}" type="range" min="0" max="100" value="${settings[k]}"></div>`;
        show('settings','Configurações','Preferências aplicadas automaticamente.',`${range('volume','Volume geral')}${range('music','Música')}${range('effects','Efeitos e ambiente')}<div class="dv-setting"><label for="opt-quality">Qualidade gráfica</label><select id="opt-quality"><option value="low">Desempenho · 30 FPS</option><option value="balanced">Equilibrada · 60 FPS</option><option value="high">Alta · 60 FPS</option></select><p class="muted">Ajusta a resolução interna e o limite de renderização.</p></div><div class="dv-setting"><label for="opt-flashes">Relâmpagos visuais <input type="checkbox" id="opt-flashes" ${settings.flashes?'checked':''}></label></div>${btn('editControls','Controles') }<p id="settingsNotice" class="muted">${status()}</p>`,btn('settingsBack','Voltar'));
        const apply=()=>{const ok=write(SETTINGS,settings);api.settings(settings);$ui('settingsNotice').textContent=ok?'Preferências salvas.':'Preferências válidas nesta sessão.';};
        for(const key of ['volume','music','effects']) $ui('opt-'+key).oninput=e=>{settings[key]=clamp(e.target.value);$ui('val-'+key).textContent=settings[key]+'%';apply();};
        $ui('opt-quality').value=settings.quality;
        $ui('opt-quality').onchange=e=>{settings.quality=e.target.value;apply();};
        $ui('opt-flashes').onchange=e=>{settings.flashes=e.target.checked;apply();};
        bind('settingsBack',()=>origin==='title'?title():pause());
        bind('editControls',()=>controlsMenu(origin));
    }
    function inventory(origin='game', item=selected) {
        back=origin; selected=item;
        api.techEvent('bag');
        const data=api.snapshot();
        const items=[
            {id:'treat',name:'Petisco',img:'treat',qty:data.treats,desc:'Alimenta um cão adotado (+35 saciedade) ou acrescenta 8 moedas à próxima entrega. Uso nas entregas pode ser desativado.'},
            {id:'kit',name:'Kit de brinquedos',img:'toy',qty:data.kit?1:0,desc:'Melhoria permanente: acrescenta 5 moedas a cada entrega.'},
            {id:'ball',name:'Bolinha',img:'toy',qty:data.ball?1:0,desc:'Item permanente. Libera a brincadeira de buscar bolinha com o companheiro ativo.'},
            {id:'map',name:'Mapa do vale',img:'world262/map_icon',qty:data.mapOwned?1:0,desc:'Mapa permanente comprado de Seu Nilo. Abra com a tecla M.'},
            {id:'mission',name:'Brinquedo perdido',img:'toy',qty:data.mission?.stage==='return'?1:0,desc:'Item de missão. Devolva ao cachorro que o perdeu.'},
            ...dogAccessories.map(a=>({id:a.id,name:a.name,img:a.id,qty:data.accessories?.[a.id]?1:0,desc:'Equipe pelo menu Meus cães.'}))
        ];
        const selectedItem=items.find(i=>i.id===item)||items[0];
        const cells=items.map(i=>`<button id="item-${i.id}" aria-label="${i.name}: ${i.qty}" class="${i.qty ? '' : 'is-empty'}" aria-pressed="${i.id===item}"><img src="assets/${i.img}.png" alt=""><span class="qty">${i.qty}</span></button>`).join('')+'<div class="empty"></div>'.repeat(12-items.length);
        const action=item==='treat'?btn('itemUse',data.autoTreat!==false?'Reservar petiscos':'Ativar uso nas entregas','primary'):'';
        const itemState=item==='treat'?(data.autoTreat!==false?'Uso nas entregas: ativado':'Uso nas entregas: reservado'):item==='kit'?(data.kit?'Bônus ativo':'Ainda não adquirido'):item==='ball'?(data.ball?'Pronta para brincar':'Ainda não adquirida'):dogAccessories.some(a=>a.id===item)?(selectedItem.qty?'Disponível em Meus cães':'Ainda não adquirido'):selectedItem.qty?'Pronto para entregar':'Nenhum item coletado';
        show('inventory','Mochila',`${data.balance} moedas · ${items.filter(i=>i.qty>0).length}/12 espaços ocupados`,`<div class="dv-grid">${cells}</div><div class="dv-details"><strong>${selectedItem.name} × ${selectedItem.qty}</strong><p>${selectedItem.desc}</p><p class="muted">${itemState}</p>${action}${item==='treat'&&data.treats?btn('feedFromBag','Alimentar companheiro'):''}</div>`,`${btn('bagBack','Voltar')}<span>Selecione um espaço</span>`);
        items.forEach(i=>bind('item-'+i.id,()=>inventory(origin,i.id)));
        if(item==='treat') {
            bind('itemUse',()=>{api.toggleTreat();inventory(origin,item);});
            if(data.treats){
                $ui('feedFromBag').disabled=companheiros.ativo()===null;
                bind('feedFromBag',()=>{api.dogAction(companheiros.ativo(),'comer');inventory(origin,item);});
            }
        }
        bind('bagBack',()=>origin==='pause'?pause():resume());
    }
    function dogsMenu(origin='game', chosen=companheiros.ativo(), notice='') {
        back=origin;
        const state=api.snapshot().companions;
        const ids=state.caes.map((d,i)=>i).filter(i=>state.caes[i].adotado);
        if(!ids.includes(chosen)) chosen=ids[0] ?? null;
        const d=chosen===null?null:companheiros.ficha(chosen);
        const list=ids.map(i=>{const f=companheiros.ficha(i);return `<button id="dog-${i}" class="dog-tab ${i===chosen?'primary':''}" aria-pressed="${i===chosen}"><img src="${dogPortrait(i)}" alt=""><span>${f.nome}${state.ativo===i?' · Ativo':''}</span></button>`;}).join('');
        const bars=d?[['Amizade','amizade'],['Energia','energia'],['Saciedade','saciedade'],['Higiene','higiene'],['Felicidade','felicidade']].map(([name,key])=>`<div class="dog-stat"><label>${name}<span>${Math.round(d[key])}/100</span></label><progress max="100" value="${d[key]}"></progress></div>`).join(''):'';
        const ballCount=api.snapshot().ball?1:0;
        const task=d?dogCatalog[chosen]:null;
        const accessories=d?`<div class="dog-accessories"><h3>Acessórios</h3><div>${btn('acc-nenhum','Sem acessório',!d.acessorio?'primary':'')}${dogAccessories.map(a=>`<button id="acc-${a.id}" ${api.snapshot().accessories?.[a.id]?'':'disabled'} class="${d.acessorio===a.id?'primary':''}"><img src="assets/${a.id}.png" alt="">${a.name}</button>`).join('')}</div></div>`:'';
        const details=d?`<div class="dog-sheet"><div class="dog-heading"><img src="${dogPortrait(chosen)}" alt=""><div><h3>${d.nome}${state.favorito===chosen?' *':''}</h3><p>${d.raca} · ${d.personalidade}</p><p>Nível ${d.nivel} · ${d.xp%50}/50 XP · ${d.sessoes} treino(s)</p></div></div><div class="dog-info-grid"><div class="dog-bars">${bars}</div><div class="dog-actions">${btn('dogSelect',state.ativo===chosen?'Deixar em casa':'Levar junto','primary')}${btn('dogPet','Carinho')}${btn('dogFeed','Dar petisco ('+api.snapshot().treats+')')}${btn('dogPlay','Brincar')}${btn('dogFetch','Buscar bolinha ('+ballCount+')')}${btn('dogClean','Higienizar')}${btn('dogFav',state.favorito===chosen?'Remover favorito':'Favoritar')}${btn('dogSniff','Farejar')}${btn('dogDig','Cavar')}${btn('dogSit','Sentar')}${btn('dogPaw','Dar a pata')}${btn('dogRoll','Rolar')}</div></div><p>Bônus: ${d.bonus}</p><p>Acessório: ${dogAccessories.find(a=>a.id===d.acessorio)?.name||'Nenhum'}</p><div class="dog-event"><strong>${task.title}</strong><p>${({buscar:'Buscar bolinha',farejar:'Farejar na grama',carinho:'Fazer carinho',treino:'Concluir treino',comer:'Dar petisco',pata:'Dar a pata',cavar:'Cavar na grama',sentar:'Sentar'})[task.task]} · ${d.evento}/${task.target}</p><progress max="${task.target}" value="${d.evento}"></progress><p>${d.recebido?'Recompensa recebida':'20 moedas + 10 amizade + 15 XP'}</p></div>${accessories}<p class="muted">Os comandos são executados ao voltar ao mapa.</p></div>`:`<div class="dog-sheet"><p>Você ainda não adotou nenhum cachorro.</p><p>Ajude um cão a encontrar seu brinquedo (+25 amizade) ou faça carinho (+10). Ao chegar a 50 de amizade, a opção de adoção aparece na conversa.</p></div>`;
        show('dogs','Meus cães',`${ids.length}/${state.caes.length} adotados · Um companheiro por vez`,`<div class="dog-tabs">${list}</div>${details}<p id="dogNotice" role="status">${clean(notice)}</p>`,btn('dogsBack','Voltar'));
        ids.forEach(i=>bind('dog-'+i,()=>dogsMenu(origin,i)));
        if(d){
            bind('dogSelect',()=>{const msg=api.dogAction(chosen,state.ativo===chosen?'dispensar':'seguir');dogsMenu(origin,chosen,msg);});
            for(const [id,action] of [['dogPet','carinho'],['dogFeed','comer'],['dogPlay','brincar'],['dogClean','limpar'],['dogFav','favorito']])bind(id,()=>dogsMenu(origin,chosen,api.dogAction(chosen,action)));
            $ui('dogFeed').disabled=api.snapshot().treats===0||d.saciedade>=100;
            $ui('dogPet').disabled=d.carinho>0;
            $ui('dogPlay').disabled=d.brincar>0||d.energia<10;
            $ui('dogFetch').disabled=!api.snapshot().ball||state.ativo!==chosen;
            for(const [id,action] of [['dogFetch','buscar'],['dogSniff','farejar'],['dogDig','cavar'],['dogSit','sentar'],['dogPaw','pata'],['dogRoll','rolar']]){bind(id,()=>{const msg=api.dogAction(chosen,action);if(msg.startsWith(d.nome+':')||msg.includes('saiu correndo'))resume();else dogsMenu(origin,chosen,msg);});if(id!=='dogFetch')$ui(id).disabled=state.ativo!==chosen||d.truque>0;}
            for(const id of ['nenhum',...dogAccessories.map(a=>a.id)])bind('acc-'+id,()=>dogsMenu(origin,chosen,api.dogAction(chosen,'equipar:'+id)));
            $ui('dogClean').disabled=d.limpar>0||d.higiene>=100;
        }
        bind('dogsBack',()=>origin==='pause'?pause():resume());
    }
    function talk(config) {
        dialogue=config;
        show('dialogue',clean(config.name),'Conversa',`<div class="dv-dialogue"><img src="${config.portrait}" alt=""><p>${clean(config.text)}</p></div><div class="dv-buttons">${config.choices.map((c,i)=>btn('choice'+i,clean(c.label),i===0?'primary':'')).join('')}</div>`);
        config.choices.forEach((c,i)=>bind('choice'+i,()=>{dialogue=null;resume();c.action?.();}));
    }
    function paperMap(){
        if(!api.snapshot().mapOwned)return false;
        const data=api.snapshot(), p={vila:[60,72],residencial:[176,72],bosque:[292,72],campoSul:[60,177],pradaria:[292,177],casa:[216,161]}[data.region];
        const q=data.position||{x:724,y:543};const x=p[0]+(data.region==='casa'?4:q.x/1448*88),y=p[1]+(data.region==='casa'?4:q.y/1086*66);
        const names=[['Vila Central',104,63],['Bairro das Patas',220,63],['Bosque',336,63],['Campo do Sul',104,168],['Pradaria do Lago',336,168],['Casa',220,187]];
        show('paperMap','Mapa do vale','',`<div class="paper-map-art"><img src="assets/world262/map_paper.png" alt="Mapa das cinco regiões, com a casa ligada ao bairro e as mãos do jogador segurando o papel"><span class="paper-title">DOGVALLEY</span>${names.map(([n,x,y])=>`<span class="paper-label" style="left:${x/440*100}%;top:${y/304*100}%">${n}</span>`).join('')}<span class="paper-pin" style="left:${x/440*100}%;top:${y/304*100}%" title="Você está aqui"></span><span class="paper-legend">● Você está aqui</span></div>`,btn('closePaper','Fechar · '+tecnicos.hint('m')+' / Esc'));
        bind('closePaper',resume);return true;
    }
    function key(e) {
        if(screen==='game') return false;
        if(screen==='paperMap'&&!e.repeat&&(tecnicos.resolve(e.key)==='m'||e.key==='Escape')){e.preventDefault();resume();return true;}
        if (captureAction) {
            e.preventDefault();
            if (e.repeat) return true;
            if (e.key==='Escape') { captureAction=null; $ui('controlNotice').textContent='Alteração cancelada.'; return true; }
            const message=tecnicos.assign(captureAction,e.key);
            if(message){$ui('controlNotice').textContent=message;return true;}
            captureAction=null; saveControls(); controlsMenu(back);
            return true;
        }
        if(e.key==='Escape'&&!e.repeat){e.preventDefault();
            if(screen==='pause') resume();
            else if(screen==='inventory'||screen==='dogs') back==='pause'?pause():resume();
            else if(screen==='settings') back==='title'?title():pause();
            else if(screen==='slots') title();
            else if(screen==='controls') options(back);
            else if(screen==='journal') back==='pause'?pause():resume();
            else if(screen==='dialogue'){dialogue=null;resume();}
            else if(screen==='confirm'){const cancel=cancelConfirmation;cancelConfirmation=null;cancel?.();}
        }
        if (['ArrowUp','ArrowDown'].includes(e.key) && document.activeElement?.tagName === 'BUTTON') {
            const buttons = [...panel().querySelectorAll('button:not(:disabled)')];
            const index = buttons.indexOf(document.activeElement);
            if (index !== -1) { e.preventDefault(); buttons[(index + (e.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length]?.focus(); }
        }
        if(e.key==='Tab') {
            const focusable=[...panel().querySelectorAll('button:not(:disabled),input,select')];
            const first=focusable[0], last=focusable.at(-1);
            if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
            if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
        }
        return true;
    }

    // Remapeamento global, com Esc e setas mantidos como atalhos de segurança.
    function refreshHints() {
        for (const [id,action] of [['bagButton','i'],['dogsButton','c'],['journalButton','j'],['paperMapButton','m'],['pauseButton','Escape']]) {
            const button=$ui(id); button.querySelector('kbd').textContent=tecnicos.hint(action);
            button.title=button.textContent.trim();
        }
        api?.refreshHints();
    }
    function saveControls() {
        settings.keys=tecnicos.controls(); write(SETTINGS,settings); refreshHints();
    }
    function controlsMenu(origin) {
        back=origin; captureAction=null;
        const rows=Object.keys(tecnicos.defaults).map(action=>`<div class="tech-control"><span>${tecnicos.labels[action]}</span>${btn('key-'+action,tecnicos.hint(action))}</div>`).join('');
        show('controls','Controles','Selecione uma ação e pressione a nova tecla.',`${rows}<p id="controlNotice" class="muted">Esc, setas, T e R são reservados. Não é possível duplicar teclas.</p>${btn('restoreKeys','Restaurar padrão')}`,btn('controlsBack','Voltar'));
        for(const action of Object.keys(tecnicos.defaults)) {
            if(action==='Escape'){$ui('key-'+action).disabled=true;continue;}
            bind('key-'+action,()=>{captureAction=action;$ui('controlNotice').textContent='Pressione a nova tecla para '+tecnicos.labels[action]+'. Esc cancela.';});
        }
        bind('restoreKeys',()=>{tecnicos.configure(null);saveControls();controlsMenu(origin);});
        bind('controlsBack',()=>{captureAction=null;options(origin);});
    }
    // Um diário reúne tutorial, conquistas e desafios do dia, sem novos mapas.
    function journal(origin='game', tab='story') {
        back=origin;
        if(tecnicos.rollover())save(api.snapshot());
        const data=tecnicos.snapshot();
        const tabs=`<div class="tech-tabs">${btn('tabStory','História',tab==='story'?'primary':'')}${btn('tabDaily','Diárias',tab==='daily'?'primary':'')}${btn('tabGuide','Tutorial',tab==='guide'?'primary':'')}${btn('tabAwards','Conquistas',tab==='awards'?'primary':'')}${btn('tabStats','Estatísticas',tab==='stats'?'primary':'')}${btn('tabDex','DogDex',tab==='dex'?'primary':'')}${btn('tabHome','Moradia',tab==='home'?'primary':'')}</div>`;
        let content='';
        if(tab==='story') {
            const st=historia.snapshot();const step=historia.current();const chapters=['Uma vila esquecida','A alegria de Pingo','O segredo de Churros','A confiança de Yuki','A Festa das Patas'];
            const entries=chapters.map((title,i)=>{const group=historia.steps.filter(s=>s.chapter===i+1);const start=historia.steps.indexOf(group[0]);const done=Math.max(0,Math.min(group.length,st.stage-start));return `<article class="story-chapter ${done===group.length?'is-done':step?.chapter===i+1?'current':''}"><span>0${i+1}</span><div><strong>${title}</strong><p>${done===group.length?'Concluído':step?.chapter===i+1?'Em andamento':'Aguardando'}</p><progress max="${group.length}" value="${done}"></progress></div></article>`;}).join('');
            const goal=step?step.goal:st.errand==='collect'?historia.request().goal:st.errand==='return'?'Entregue o pedido a Bento.':'Visite Bento para aceitar novos pedidos.';
            content=`<div class="story-current"><small>${step?'CAPÍTULO '+step.chapter:'CAMPANHA CONCLUÍDA'}</small><h3>${step?.title||'A Festa das Patas'}</h3><p>${goal}</p><progress max="${historia.steps.length}" value="${st.stage}"></progress><p>${st.stage}/${historia.steps.length} objetivos concluídos${historia.finished()?' · '+st.round+(st.round===1?' pedido entregue':' pedidos entregues'):''}</p></div>${btn('trackStory','Acompanhar história','primary')}${entries}<p class="muted">Consulte o diário e as placas para encontrar seus objetivos. A campanha pode ser feita no seu ritmo.</p>`;
        } else if(tab==='home') {
            const home=moradia.snapshot(), target=moradia.target(), here=api.snapshot().region;
            const node=id=>`<div class="world-node ${here===id?'is-here':''}"><img src="assets/${regioes[id].imagem}.png" alt=""><strong>${regioes[id].nome}</strong>${here===id?'<small>VOCÊ ESTÁ AQUI</small>':''}</div>`;
            const world=api.snapshot().mapOwned?`<div class="world-diagram">${node('vila')}<span class="world-link">↔</span>${node('residencial')}<span class="world-link">↔</span>${node('bosque')}<span class="world-link">↕</span><span></span><span class="world-link">↕</span><span></span><span class="world-link">↕</span>${node('campoSul')}<span></span>${node('casa')}<span></span>${node('pradaria')}<div class="world-bottom">Campo do Sul ↔ Pradaria do Lago</div></div>`:'<p>Compre o mapa de Seu Nilo na Pradaria do Lago por 150 moedas.</p>';
            content=`<div class="story-current"><small>UM LUGAR PARA CHAMAR DE LAR</small><h3>${home.stage===2?'Minha casa':'O começo de um lar'}</h3><p>${target?.goal||'Visite o caderno de casa para aceitar pedidos e comprar melhorias.'}</p><p>Madeira: ${home.wood?'1/1':'0/1'} · Flores: ${home.flowers?'1/1':'0/1'}</p><p>Pedidos entregues: ${home.orders}</p></div>${target?btn('trackHome',home.tracking?'Acompanhando moradia':'Acompanhar moradia','primary'):''}<h3>Mapa do vale</h3>${world}<h3>Regiões do vale</h3>${Object.entries(regioes).map(([id,r])=>`<div class="tech-task"><strong>${r.nome}</strong><span>${['vila','campoSul'].includes(id)||home.visits.includes(id)?'Conhecida':'A explorar'}</span></div>`).join('')}<h3>Melhorias (${home.upgrades.length}/3)</h3>${moradia.melhorias.map(m=>`<div class="tech-task"><div><strong>${m.nome}</strong><p>${m.desc}</p><p>${home.upgrades.includes(m.id)?'Adquirida':m.preco+' moedas'}</p></div></div>`).join('')}`;
        } else if(tab==='daily') {
            content=`<p class="muted">${tecnicos.dateKey().split('-').reverse().join('/')} · Renova à meia-noite local.</p>`+tecnicos.tasks().map(task=>`<div class="tech-task"><div><strong>${task.title}</strong><p>${task.desc}</p><progress max="${task.target}" value="${task.progress}"></progress><p>${task.progress}/${task.target} · ${task.reward} moedas</p></div><button id="claim-${task.id}" class="primary" ${task.claimed||task.progress<task.target?'disabled':''}>${task.claimed?'Recebido':'Resgatar'}</button></div>`).join('');
        } else if(tab==='stats') {
            const s=avancado.snapshot();
            const tempo=`${Math.floor(s.seconds/3600)}h ${Math.floor(s.seconds/60)%60}min`;
            const dados=[['Tempo jogado',tempo],['Distância (pixels)',Math.round(s.distance).toLocaleString('pt-BR')],['Correndo (pixels)',Math.round(s.running).toLocaleString('pt-BR')],['Moedas recebidas',Math.floor(s.earned)],['Moedas gastas',Math.floor(s.spent)],['Entregas',api.snapshot().completed]];
            content=`<p class="muted">Estatísticas acumuladas desde a v0.18.</p><div class="dv-stats">${dados.map(([label,value])=>`<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div><div class="dv-history"><h3>Histórico recente</h3>${s.history.length?s.history.map(e=>`<article><strong>${clean(avancado.eventos[e.type])}</strong> · ${clean(e.text)}<small>${clean(Number.isFinite(Date.parse(e.date))?new Date(e.date).toLocaleString('pt-BR'):'')}</small></article>`).join(''):'<p>Nenhuma atividade registrada nesta versão.</p>'}</div>`;
        } else if(tab==='dex') {
            const companions=api.snapshot().companions;
            const cards=companions.caes.map((_,i)=>{
                const dog=companheiros.ficha(i);
                const adopted=companions.caes[i].adotado;
                const status=adopted ? (companions.favorito===i?'Favorito':companions.ativo===i ? 'Companheiro ativo' : 'Adotado') : dog.amizade>=50?'Amigo':'Encontrado';
                if(!dog.conhecido)return `<div class="tech-task"><img class="dex-hidden" src="${dogPortrait(i)}" alt="" width="42" height="42"><div><strong>#0${i+1} · ???</strong><p>Explore para descobrir.</p></div></div>`;
                return `<div class="tech-task"><img src="${dogPortrait(i)}" alt="" style="width:42px;height:42px;image-rendering:pixelated;align-self:start"><div><strong>#0${i+1} · ${dog.nome}</strong><p>${dog.raca} · ${dog.personalidade}</p><p>${dog.bonus}</p><p>${status} · ${dogCatalog[i].home==='vila'?'Vila Central':'Campo do Sul'} · amizade ${Math.round(dog.amizade)}/100 · nível ${dog.nivel}</p></div></div>`;
            }).join('');
            const adoptedCount=companions.caes.filter(c=>c.adotado).length;
            content=`<p class="muted">DogDex das regiões · ${adoptedCount}/${companions.caes.length} cães adotados.</p>${cards}`;
        } else {
            const guide=tab==='guide'; const entries=guide?tecnicos.tutorial:tecnicos.achievements; const done=guide?data.tutorial:data.achievements;
            content=`<p class="muted">${done.length}/${entries.length} concluídos</p>`+entries.map(entry=>`<div class="tech-task ${done.includes(entry.id)?'is-done':''}"><span class="tech-mark">${done.includes(entry.id)?'✓':'·'}</span><div><strong>${entry.title}</strong><p>${entry.desc}</p></div></div>`).join('');
        }
        show('journal','Diário de aventura','Seu progresso pelo DogValley.',tabs+content,btn('journalBack','Voltar'));
        bind('tabStory',()=>journal(origin,'story'));bind('tabDaily',()=>journal(origin,'daily'));bind('tabGuide',()=>journal(origin,'guide'));bind('tabAwards',()=>journal(origin,'awards'));bind('tabStats',()=>journal(origin,'stats'));bind('tabDex',()=>journal(origin,'dex'));bind('tabHome',()=>journal(origin,'home'));
        bind('journalBack',()=>origin==='pause'?pause():resume());
        if(tab==='story')bind('trackStory',()=>{api.trackHome(false);journal(origin,'story');});
        if(tab==='home'&&moradia.target())bind('trackHome',()=>{api.trackHome(true);journal(origin,'home');});
        if(tab==='daily')for(const task of tecnicos.tasks())bind('claim-'+task.id,()=>{api.claimDaily(task.id);journal(origin,tab);});
    }
    function importSlot(i, newGame) {
        const input=document.createElement('input'); input.type='file'; input.accept='.json,application/json';
        input.onchange=async()=>{
            const file=input.files?.[0]; if(!file)return;
            try {
                if(file.size>1024*1024)throw Error('Arquivo muito grande.');
                const imported=tecnicos.validateBackup(JSON.parse(await file.text()));
                confirmMenu(`Importar para o slot ${i+1}? ${slots[i]?'O progresso atual será substituído.':'O arquivo será copiado para este slot.'}`,()=>{
                    const previous=slots[i];slots[i]={...imported,updated:Date.now()};if(write(KEY,slots))updateBackup(i,previous||slots[i]);listSlots(newGame);
                },()=>listSlots(newGame));
            }catch(error){show('confirm','Importação inválida','O progresso atual foi preservado.',`<p>${clean(error.message)}</p>`,btn('importBack','Voltar'));cancelConfirmation=()=>listSlots(newGame);bind('importBack',()=>listSlots(newGame));}
        };
        input.click();
    }
    function save(data){
        if(current<0)return false;
        const previous=slots[current];
        const next={...data,updated:Date.now()};
        // Preserva a última cópia válida antes de escrever a nova. Em caso de falha
        // de armazenamento o jogo continua em memória e informa no menu.
        const backedUp=updateBackup(current,validSlot(previous)?previous:next);
        slots[current]=next;
        const written=write(KEY,slots);
        if(!backedUp)storageError=true;
        return written;
    }
    function init(bridge){api=bridge;api.settings(settings);refreshHints();title();}
    return {init,save,key,talk,pause,inventory,journal,dogsMenu,paperMap,settings,blocked:()=>screen!=='game',active:()=>current>=0};
})();
