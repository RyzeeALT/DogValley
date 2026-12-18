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
    let bagSort='original';
    let cancelConfirmation = null;
    let captureAction = null;
    const $ui = id => document.getElementById(id);
    const overlay = () => $ui('uiOverlay');
    const panel = () => $ui('uiPanel');
    const clean = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const menuIcons = {pause:'ui/retro/play', inventory:'ui/retro/bag', dogs:'ui/retro/paw', journal:'ui/retro/book', settings:'ui/retro/gear', controls:'ui/retro/gear', slots:'ui/retro/save', wardrobe:'casa_v261/wardrobe', confirm:'ui/retro/paw'};
    const icon = (path) => `<img class="retro-icon" src="assets/${path}.png" alt="">`;
    const btn = (id, text, cls = '') => `<button id="${id}" class="${cls}" type="button">${text}</button>`;
    const bind = (id, callback) => { $ui(id).onclick = callback; };
    const status = () => storageError ? 'Armazenamento indisponível: progresso apenas nesta sessão.' : 'Salvamento local neste navegador.';
    function show(name, title, subtitle, content, footer = '') {
        stopDialogue();
        const previousScreen=screen;
        screen = name;
        api?.clear();
        overlay().hidden = false;
        if(name==='title')sons.screen('title');
        overlay().classList.toggle('title-screen', name === 'title');
        overlay().dataset.screen = name;
        panel().dataset.screen = name;
        panel().scrollTop = 0;
        document.body.classList.add('ui-open');
        panel().innerHTML = `<div class="dv-head"><h2 id="uiTitle">${menuIcons[name]?icon(menuIcons[name]):''}${title}</h2><p>${subtitle}</p></div><div class="dv-content">${content}</div>${footer ? `<div class="dv-foot">${footer}</div>` : ''}`;
        if(name!==previousScreen)imersao.menuOpen(panel());
        if(name === 'title') decoratePixelHeading($ui('uiTitle'), true);
        api?.pause(true);
        panel().querySelector('button:not(:disabled), input, select')?.focus({preventScroll:true});
    }
    function title() {
        show('title','DogValley','',`<div class="dv-buttons">${btn('continueGame','Continuar')}${btn('newGame','Novo jogo')}${btn('settingsGame','Configurações')}</div>`);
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
        gameplay.cancelCast();
        stopDialogue();
        screen = 'game'; imersao.menuClose(overlay()); overlay().hidden = true; document.body.classList.remove('ui-open');
        api.clear(); api.pause(false); api.focus();
    }
    function pause() {
        if (current < 0) return;
        const sign = (id,label,icon,cls='')=>btn(id,`<img src="assets/${icon}.png" alt="">${label}`,'trail-action '+cls);
        const trail = [
            sign('resumeGame','Continuar','ui/retro/play','primary'),
            sign('pauseDogs','Meus cães','ui/retro/paw'),
            sign('pauseMap','Mapa do vale','world262/map_icon'),
            sign('pauseSettings','Configurações','ui/retro/gear'),
            sign('saveGame','Salvar jogo','ui/retro/save'),
            sign('backupGame','Exportar save','ui/retro/save'),
            sign('exitGame','Salvar e voltar ao início','ui/exit')
        ].join('');
        show('pause','Pausa','',`<div class="trail-menu">${trail}</div><p id="saveNotice" role="status" class="muted"></p>`);
        bind('resumeGame',resume); bind('pauseDogs',()=>dogsMenu('pause'));
        $ui('pauseMap').disabled = !api.snapshot().mapOwned;
        bind('pauseMap',paperMap);
        bind('saveGame',()=>{$ui('saveNotice').textContent=save(api.snapshot())?'Progresso salvo!':'Não foi possível salvar no navegador.';});
        bind('pauseSettings',()=>options('pause'));
        bind('backupGame',()=>{save(api.snapshot());tecnicos.exportFile(api.snapshot(),current);});
        bind('exitGame',()=>{const exit=()=>{current=-1;title();};if(save(api.snapshot())) exit();else confirmMenu('Não foi possível salvar. Voltar ao início mesmo assim?',exit,pause);});
    }
    function wardrobe(origin='game') {
        back=origin;
        const draft=figurino.limpar(api.snapshot().appearance);
        const categories={cabelo:'Cabelo',roupa:'Roupa',calcado:'Calçados'};
        const directions=[0,1,3,2];
        const views=['Frente','Lado direito','Costas','Lado esquerdo'];
        let view=0;
        const pieces=Object.entries(categories).map(([type,label])=>`<fieldset><legend>${label}</legend>
            <div class="piece-options">${Object.entries(figurino.catalogo[type]).map(([id,item])=>
                btn('piece-'+id,`<canvas id="sample-${id}" width="40" height="50" aria-hidden="true"></canvas><span>${item.nome}</span>`,'piece')
            ).join('')}</div></fieldset>`).join('');
        show('wardrobe','Guarda-roupa','',`<div class="wardrobe">
            <div class="fitting-room">
                <div class="wardrobe-mirror"><canvas id="fittingSprite" width="40" height="50" role="img" aria-label="Prévia do personagem"></canvas></div>
                <div class="wardrobe-facing">${btn('turnLeft','◀')}${btn('turnRight','▶')}<span id="fittingView" aria-live="polite"></span></div>
            </div><div class="wardrobe-options">${pieces}</div></div>`,
            `${btn('wardrobeBack','Voltar')}<span id="wardrobeMessage" role="status" class="wardrobe-message"></span>${btn('wardrobeApply','Aplicar','primary')}`);
        function preview() {
            const dir=directions[view];
            $ui('fittingView').textContent=views[view];
            api.previewStyle($ui('fittingSprite'),draft,dir);
        }
        function selection() {
            for(const type of Object.keys(categories)) for(const id of Object.keys(figurino.catalogo[type])) {
                $ui('piece-'+id).setAttribute('aria-pressed',String(draft[type]===id));
                api.previewStyle($ui('sample-'+id),{...draft,[type]:id},0);
            }
        }
        function choose(type,id) {
            draft[type]=id;
            $ui('wardrobeMessage').textContent='';
            preview();selection();
        }
        for(const type of Object.keys(categories)) for(const id of Object.keys(figurino.catalogo[type])) bind('piece-'+id,()=>choose(type,id));
        $ui('turnLeft').setAttribute('aria-label','Girar para a esquerda');
        $ui('turnRight').setAttribute('aria-label','Girar para a direita');
        bind('turnLeft',()=>{view=(view+3)%4;preview();});
        bind('turnRight',()=>{view=(view+1)%4;preview();});
        bind('wardrobeBack',()=>origin==='pause'?pause():resume());
        bind('wardrobeApply',()=>{
            $ui('wardrobeMessage').textContent=api.applyStyle(draft)?'Visual salvo.':'Visual aplicado nesta sessão.';
        });
        preview();selection();
    }

    function options(origin) {
        back=origin;
        const range=(k,label)=>`<div class="dv-setting"><label for="opt-${k}">${label}</label><input id="opt-${k}" type="range" min="0" max="100" value="${settings[k]}"><span id="val-${k}">${settings[k]}%</span></div>`;
        show('settings','Configurações','Preferências aplicadas automaticamente.',`${range('volume','Volume geral')}${range('music','Música')}${range('effects','Efeitos e ambiente')}<div class="dv-setting"><label for="opt-quality">Qualidade gráfica</label><select id="opt-quality"><option value="low">Desempenho · 30 FPS</option><option value="balanced">Equilibrada · 60 FPS</option><option value="high">Alta · 60 FPS</option></select><p class="muted">Ajusta a resolução interna e o limite de renderização.</p></div><div class="dv-setting"><label for="opt-flashes">Relâmpagos visuais <input type="checkbox" id="opt-flashes" ${settings.flashes?'checked':''}></label></div>${btn('editControls','Controles') }<p id="settingsNotice" class="muted">${status()}</p>`,btn('settingsBack','Voltar'));
        const apply=()=>{const ok=write(SETTINGS,settings);api.settings(settings);$ui('settingsNotice').textContent=ok?'Preferências salvas.':'Preferências válidas nesta sessão.';};
        for(const key of ['volume','music','effects']) $ui('opt-'+key).oninput=e=>{settings[key]=clamp(e.target.value);$ui('val-'+key).textContent=settings[key]+'%';apply();};
        $ui('opt-quality').value=settings.quality;
        $ui('opt-quality').onchange=e=>{settings.quality=e.target.value;apply();};
        $ui('opt-flashes').onchange=e=>{settings.flashes=e.target.checked;apply();};
        bind('settingsBack',()=>origin==='title'?title():pause());
        bind('editControls',()=>controlsMenu(origin));
    }
    function inventory(origin='game', item=selected, notice='', category='all') {
        back=origin; selected=item;
        api.techEvent('bag');
        const data=api.snapshot();
        const items=[
            ...gameplay.inventory(),
            {id:'treat',name:'Petisco',img:'treat',qty:data.treats,desc:'Alimenta um cão adotado (+35 saciedade) ou acrescenta 8 moedas à próxima entrega. Uso nas entregas pode ser desativado.'},
            {id:'kit',name:'Kit de brinquedos',img:'itens/kit',qty:data.kit?1:0,desc:'Melhoria permanente: acrescenta 5 moedas a cada entrega.'},
            {id:'ball',name:'Bolinha',img:'toy',qty:data.ball?1:0,desc:'Item permanente. Libera a brincadeira de buscar bolinha com o companheiro ativo.'},
            {id:'map',name:'Mapa do vale',img:'world262/map_icon',qty:data.mapOwned?1:0,desc:'Mapa permanente comprado de Seu Nilo. Abra com a tecla M.'},
            {id:'mission',name:'Brinquedo perdido',img:'toy',qty:data.mission?.stage==='return'?1:0,desc:'Item de missão. Devolva ao cachorro que o perdeu.'},
            ...dogAccessories.map(a=>({id:a.id,name:a.name,img:a.id,qty:data.accessories?.[a.id]?1:0,desc:'Equipe pelo menu Meus cães.'})),
            ...achados.goods.map(a=>({id:a.id,name:a.name,img:a.image,qty:data.achados.qtd[a.id],desc:a.description,effect:a.effect})),
            {id:'pedra',name:'Pedra de rio',img:'itens/pedra',qty:data.achados.recolhidos.length,desc:'Lembrança encontrada junto à Cachoeira do Vale.'}
        ];
        const groups = [['all','Todos','ui/retro/bag'],['food','Cuidados','treat'],['play','Brinquedos','toy'],['access','Acessórios','coleira'],['quest','Achados','itens/pedra'],['materials','Materiais','expansao/seed'],['fish','Peixes','expansao/trout']];
        const groupOf = i => i.category || (i.id==='treat'||i.effect?'food': ['kit','ball'].includes(i.id)?'play': dogAccessories.some(a=>a.id===i.id)?'access':'quest');
        const visible=items.filter(i=>i.qty>0 && (category==='all'||groupOf(i)===category)).sort((a,b)=>bagSort==='name'?a.name.localeCompare(b.name,'pt-BR'):bagSort==='qty'?b.qty-a.qty:0);
        const slots=Math.max(28,Math.ceil(visible.length/7)*7);
        const selectedItem=visible.find(i=>i.id===item)||visible[0]||null;
        item=selectedItem?.id||''; selected=item;
        const cells=visible.map(i=>`<button id="item-${i.id}" title="${clean(i.name)}" aria-label="${clean(i.name)}: ${i.qty}" aria-pressed="${i.id===item}"><img src="assets/${i.img}.png?v=279" alt=""><span class="qty">${i.qty}</span></button>`).join('')+'<div class="empty" aria-hidden="true"></div>'.repeat(slots-visible.length);
        const tabs=groups.map(([id,label,art])=>`<button id="bag-tab-${id}" aria-pressed="${category===id}" title="${label}">${icon(art)}<span>${label}</span></button>`).join('');
        const action=gameplay.items.some(i=>i.id===item)?btn('discardExtra','Descartar 1','danger'):item==='treat'?btn('itemUse',data.autoTreat!==false?'Reservar petiscos':'Ativar uso nas entregas','primary'):selectedItem?.effect?btn('useGood','Usar no companheiro','primary'):'';
        const itemState=selectedItem?(notice||(selectedItem.category?'Na mochila':(selectedItem.effect?(companheiros.ativo()===null?'Leve um companheiro para usar.':selectedItem.qty?'Disponível':'Nenhum na mochila'):item==='pedra'?'Achado da cachoeira':item==='treat'?(data.autoTreat!==false?'Uso nas entregas: ativado':'Uso nas entregas: reservado'):item==='kit'?(data.kit?'Bônus ativo':'Ainda não adquirido'):item==='ball'?(data.ball?'Pronta para brincar':'Ainda não adquirida'):dogAccessories.some(a=>a.id===item)?(selectedItem.qty?'Disponível em Meus cães':'Ainda não adquirido'):selectedItem.qty?'Pronto para entregar':'Nenhum item coletado'))):'';
        show('inventory','Mochila',`${data.balance} moedas · ${items.filter(i=>i.qty>0).length} itens diferentes`,`<div class="exp-sort">${btn('bagSort','Organizar: '+({name:'Nome',qty:'Quantidade',original:'Padrão'}[bagSort]))}</div><div class="inventory-book"><nav class="inventory-tabs" aria-label="Categorias da mochila">${tabs}</nav><div class="dv-grid">${cells}</div><div class="dv-details">${selectedItem?`<img class="selected-item-art" src="assets/${selectedItem.img}.png?v=279" alt=""><div class="item-copy"><strong>${selectedItem.name} × ${selectedItem.qty}</strong><p>${selectedItem.desc}</p><p class="muted">${itemState}</p>${action}${item==='treat'&&data.treats?btn('feedFromBag','Alimentar companheiro'):''}</div>`:'<p>Nenhum item nesta categoria. Explore o vale para preencher a mochila.</p>'}</div></div>`,`${btn('bagBack','Voltar')}<span>Selecione um espaço</span>`);
        bind('bagSort',()=>{bagSort=bagSort==='original'?'name':bagSort==='name'?'qty':'original';inventory(origin,item,'',category);});
        if($ui('discardExtra'))bind('discardExtra',()=>confirmMenu('Descartar uma unidade de '+selectedItem.name+'?',()=>{gameplay.discard(item);inventory(origin,item,'Item descartado.',category);},()=>inventory(origin,item,'',category)));
        groups.forEach(([id])=>bind('bag-tab-'+id,()=>inventory(origin,item,'',id)));
        visible.forEach(i=>bind('item-'+i.id,()=>inventory(origin,i.id,'',category)));
        if(selectedItem?.effect){
            $ui('useGood').disabled=!selectedItem.qty || companheiros.ativo()===null;
            bind('useGood',()=>{const used=api.useGood(item);inventory(origin,item,used?'Usado no companheiro.':'Item indisponível.',category);});
        }
        if(item==='treat') {
            bind('itemUse',()=>{api.toggleTreat();inventory(origin,item,'',category);});
            if(data.treats){
                $ui('feedFromBag').disabled=companheiros.ativo()===null;
                bind('feedFromBag',()=>{api.dogAction(companheiros.ativo(),'comer');inventory(origin,item,'',category);});
            }
        }
        bind('bagBack',()=>origin==='pause'?pause():resume());
    }
    function dogsMenu(origin='game', chosen=companheiros.ativo(), notice='', view='profile') {
        back=origin;
        const state=api.snapshot().companions;
        const ids=state.caes.map((d,i)=>i).filter(i=>state.caes[i].adotado);
        if(!ids.includes(chosen)) chosen=ids[0] ?? null;
        const d=chosen===null?null:companheiros.ficha(chosen);
        const list=ids.map(i=>{const f=companheiros.ficha(i);return `<button id="dog-${i}" class="dog-tab ${i===chosen?'primary':''}" aria-pressed="${i===chosen}"><img src="${dogPortrait(i)}" alt=""><span>${f.nome}${state.ativo===i?' · Ativo':''}</span></button>`;}).join('');
        const bars=d?[['Amizade','amizade'],['Energia','energia'],['Saciedade','saciedade'],['Higiene','higiene'],['Felicidade','felicidade']].map(([name,key])=>`<div class="dog-stat"><label>${name}<span>${Math.round(d[key])}/100</span></label><progress max="100" value="${d[key]}"></progress></div>`).join(''):'';
        const ballCount=api.snapshot().ball?1:0;
        const task=d?dogCatalog[chosen]:null;
        const accessories=d?`<div class="dog-accessories"><h3>Acessórios</h3><div>${btn('acc-nenhum','Sem acessório',!d.acessorio?'primary':'')}${dogAccessories.map(a=>`<button id="acc-${a.id}" ${api.snapshot().accessories?.[a.id]?'':'disabled'} class="${d.acessorio===a.id?'primary':''}"><img src="assets/${a.id}.png?v=279" alt="">${a.name}</button>`).join('')}</div></div>`:'';
        const details=d?`<div class="dog-sheet" data-dog-view="${view}"><div class="dog-heading"><div class="dog-portrait"><canvas id="equippedDogPortrait" width="40" height="42" aria-label="Retrato do cão com acessório equipado"></canvas></div><div><h3>${d.nome}${state.favorito===chosen?' *':''}</h3><p>${d.raca} · ${d.personalidade}</p><p>Nível ${d.nivel} · ${d.xp%50}/50 XP · ${d.sessoes} treino(s)</p><p>Comandos praticados: ${Object.values(gameplay.snapshot().mastery[chosen]).reduce((a,b)=>a+b,0)}</p></div></div><nav class="dog-view-tabs" aria-label="Ficha do cão">${[['profile','Perfil','ui/retro/paw'],['commands','Comandos','toy'],['accessories','Acessórios','coleira']].map(([id,label,art])=>`<button id="dog-view-${id}" aria-pressed="${view===id}">${icon(art)}${label}</button>`).join('')}</nav><div class="dog-info-grid"><div class="dog-bars">${bars}</div><div class="dog-actions">${btn('dogSelect',state.ativo===chosen?'Deixar em casa':'Levar junto','primary')}${btn('dogPet','Carinho')}${btn('dogFeed','Dar petisco ('+api.snapshot().treats+')')}${btn('dogPlay','Brincar')}${btn('dogFetch','Buscar bolinha ('+ballCount+')')}${btn('dogClean','Higienizar')}${btn('dogFav',state.favorito===chosen?'Remover favorito':'Favoritar')}${btn('dogSniff','Farejar')}${btn('dogDig','Cavar')}${btn('dogSit','Sentar')}${btn('dogPaw','Dar a pata')}${btn('dogRoll','Rolar')}</div></div><p class="dog-profile-copy">Bônus: ${d.bonus}</p><p class="dog-profile-copy">Acessório: ${dogAccessories.find(a=>a.id===d.acessorio)?.name||'Nenhum'}</p><div class="dog-event"><strong>${task.title}</strong><p>${({buscar:'Buscar bolinha',farejar:'Farejar na grama',carinho:'Fazer carinho',treino:'Concluir treino',comer:'Dar petisco',pata:'Dar a pata',cavar:'Cavar na grama',sentar:'Sentar'})[task.task]} · ${d.evento}/${task.target}</p><progress max="${task.target}" value="${d.evento}"></progress><p>${d.recebido?'Recompensa recebida':'20 moedas + 10 amizade + 15 XP'}</p></div>${accessories}<p class="muted dog-command-hint">Os comandos são executados ao voltar ao mapa.</p></div>`:`<div class="dog-sheet"><p>Você ainda não adotou nenhum cachorro.</p><p>Ajude um cão a encontrar seu brinquedo (+25 amizade) ou faça carinho (+10). Ao chegar a 50 de amizade, a opção de adoção aparece na conversa.</p></div>`;
        show('dogs','Meus cães',`${ids.length}/${state.caes.length} adotados · Um companheiro por vez`,`<div class="dog-book"><nav class="dog-tabs" aria-label="Cães adotados">${list||'<p>Nenhum adotado</p>'}</nav>${details}</div><p id="dogNotice" role="status">${clean(notice)}</p>`,btn('dogsBack','Voltar'));
        ids.forEach(i=>bind('dog-'+i,()=>dogsMenu(origin,i,'',view)));
        if(d)for(const tab of ['profile','commands','accessories'])bind('dog-view-'+tab,()=>dogsMenu(origin,chosen,'',tab));
        if(d){
            imersao.dogPreview($ui('equippedDogPortrait'),dogCatalog[chosen].type,d.acessorio);
            bind('dogSelect',()=>{const msg=api.dogAction(chosen,state.ativo===chosen?'dispensar':'seguir');dogsMenu(origin,chosen,msg,view);});
            for(const [id,action] of [['dogPet','carinho'],['dogFeed','comer'],['dogPlay','brincar'],['dogClean','limpar'],['dogFav','favorito']])bind(id,()=>dogsMenu(origin,chosen,api.dogAction(chosen,action),view));
            $ui('dogFeed').disabled=api.snapshot().treats===0||d.saciedade>=100;
            $ui('dogPet').disabled=d.carinho>0;
            $ui('dogPlay').disabled=d.brincar>0||d.energia<10;
            $ui('dogFetch').disabled=!api.snapshot().ball||state.ativo!==chosen;
            for(const [id,action] of [['dogFetch','buscar'],['dogSniff','farejar'],['dogDig','cavar'],['dogSit','sentar'],['dogPaw','pata'],['dogRoll','rolar']]){bind(id,()=>{const msg=api.dogAction(chosen,action);if(msg.startsWith(d.nome+':')||msg.includes('saiu correndo'))resume();else dogsMenu(origin,chosen,msg,view);});if(id!=='dogFetch')$ui(id).disabled=state.ativo!==chosen||d.truque>0;}
            for(const id of ['nenhum',...dogAccessories.map(a=>a.id)])bind('acc-'+id,()=>{
                const before=companheiros.ficha(chosen).acessorio;
                const msg=api.dogAction(chosen,'equipar:'+id);
                const after=companheiros.ficha(chosen).acessorio;
                dogsMenu(origin,chosen,msg,view);
                if(before!==after)imersao.equipPreview($ui('equippedDogPortrait'),dogCatalog[chosen].type,before,after);
            });
            $ui('dogClean').disabled=d.limpar>0||d.higiene>=100;
        }
        bind('dogsBack',()=>origin==='pause'?pause():resume());
    }
    function stopDialogue() {
        if (!dialogue) return;
        clearTimeout(dialogue.timer);
        dialogue = null;
    }
    function talk(config) {
        show("dialogue", clean(config.name), "",
            `<div class="conversation-layout"><div class="conversation-page">
                <div class="conversation-line"><p id="spoken" aria-hidden="true"></p><span class="sr-only">${clean(config.text)}</span></div>
                <button id="revealLine" class="conversation-reveal" type="button" title="Mostrar fala inteira (Espaço)" aria-label="Mostrar fala inteira">▾</button>
                <div id="responses" class="conversation-choices" hidden>${config.choices.map((choice,i)=>btn("choice"+i,clean(choice.label))).join("")}</div>
            </div><div class="conversation-speaker"><img id="dialoguePortrait" src="${clean(imersao.portrait(config.portrait,'neutral'))}" alt=""><span class="conversation-name">${clean(config.name)}</span>${config.role?`<small>${clean(config.role)}</small>`:""}</div></div>`);
        const spoken = $ui("spoken");
        const letters = Array.from(config.text.normalize("NFC"));
        const line = {timer:null, finish() {
            if (dialogue !== line || $ui("revealLine").hidden) return;
            clearTimeout(line.timer);
            spoken.textContent = letters.join("");
            imersao.expression($ui('dialoguePortrait'),config.portrait,'neutral');
            $ui("revealLine").hidden = true;
            $ui("responses").hidden = false;
            $ui("choice0")?.focus({preventScroll:true});
        }};
        dialogue = line;
        config.choices.forEach((choice,i)=>bind("choice"+i,()=>{
            if (dialogue !== line || $ui("responses").hidden) return;
            resume();
            choice.action?.();
        }));
        bind("revealLine", line.finish);
        let index = 0;
        function typeNext() {
            if (dialogue !== line) return;
            if (index >= letters.length) { line.finish(); return; }
            const letter = letters[index++];
            spoken.textContent += letter;
            if(index%4===0)imersao.expression($ui('dialoguePortrait'),config.portrait,index%76===0?'blink':index%8===0?'talk':'neutral');
            if (/\p{L}/u.test(letter)) sons.fala(config.voice ?? config.name.length, index);
            line.timer = setTimeout(typeNext, /[.!?]/.test(letter) ? 115 : 27);
        }
        typeNext();
    }
    function paperMap(){
        if(!api.snapshot().mapOwned)return false;
        const data=api.snapshot(), p={vila:[60,72],residencial:[176,72],bosque:[292,72],campoSul:[60,177],pradaria:[292,177],casa:[216,161],cachoeira:[34,112]}[data.region];
        const q=data.position||{x:724,y:543};const fixed=['casa','cachoeira'].includes(data.region);
        const x=p[0]+(fixed?4:q.x/1448*88),y=p[1]+(fixed?4:q.y/1086*66);
        const names=[['Vila Central',104,63],['Bairro das Patas',220,63],['Bosque',336,63],['Campo do Sul',104,168],['Pradaria do Lago',336,168],['Casa',220,187]];
        show('paperMap','Mapa do vale','',`<div class="paper-map-art"><img src="assets/world262/map_paper.png" alt="Mapa do vale com a Cachoeira a oeste da Vila Central"><span class="paper-title">DOGVALLEY</span><span class="paper-label paper-cachoeira" style="left:8.5%;top:34%">Cachoeira ↙</span>${names.map(([n,x,y])=>`<span class="paper-label" style="left:${x/440*100}%;top:${y/304*100}%">${n}</span>`).join('')}<span class="paper-pin" style="left:${x/440*100}%;top:${y/304*100}%" title="Você está aqui"></span><span class="paper-legend">● Você está aqui</span></div>`,btn('closePaper','Fechar · '+tecnicos.hint('m')+' / Esc'));
        bind('closePaper',resume);return true;
    }
    function key(e) {
        if(screen==='game') return false;
        if (screen==='dialogue' && (e.code==='Space' || e.key===' ')) {
            e.preventDefault();
            if (!e.repeat) dialogue?.finish();
            return true;
        }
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
            else if(screen==='inventory'||screen==='dogs'||screen==='wardrobe') back==='pause'?pause():resume();
            else if(screen==='settings') back==='title'?title():pause();
            else if(screen==='slots') title();
            else if(screen==='controls') options(back);
            else if(screen==='journal') back==='pause'?pause():resume();
            else if(screen==='dialogue'||screen==='expansion') resume();
            else if(screen==='confirm'){const cancel=cancelConfirmation;cancelConfirmation=null;cancel?.();}
        }
        if (['ArrowUp','ArrowDown'].includes(e.key) && document.activeElement?.tagName === 'BUTTON') {
            const buttons = [...panel().querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length);
            const index = buttons.indexOf(document.activeElement);
            if (index !== -1) { e.preventDefault(); buttons[(index + (e.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length]?.focus(); }
        }
        if(e.key==='Tab') {
            const focusable=[...panel().querySelectorAll('button:not(:disabled),input,select')].filter(b=>b.getClientRects().length);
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
    function expMenu(title,subtitle,content,notice=''){
        show('expansion',title,subtitle,`<p class="exp-notice" role="status">${clean(notice)}</p>${content}`,btn('expBack','Voltar ao jogo'));bind('expBack',resume);
    }
    const expItem=(id)=>gameplay.items.find(i=>i.id===id);
    const expRow=(title,desc,buttons='',art='')=>`<article class="exp-row">${art?`<img src="assets/${art}.png" alt="">`:''}<div><strong>${title}</strong><p>${desc}</p></div><div class="exp-actions">${buttons}</div></article>`;
    function questContent(){return `<h3>Pedidos do vale</h3><p>Aceite vários objetivos ao mesmo tempo. Acompanhe um deles e resgate sua recompensa ao terminar.</p>${gameplay.questRows().map(q=>expRow(q.title,`${q.desc}<br>${q.active?q.progress+'/'+q.target:'Disponível'} · ${q.reward} moedas ${q.done?' · Concluída':''}<progress max="${q.target}" value="${q.progress}"></progress>`,q.done?'✓':!q.active?btn('accept-'+q.id,'Aceitar','primary'):btn('track-'+q.id,gameplay.tracked()?.id===q.id?'Desmarcar':'Acompanhar')+(q.progress>=q.target?btn('reward-'+q.id,'Resgatar','primary'):''),'ui/retro/book')).join('')}<h3>Outros objetivos</h3>${feira.pending().map(q=>`<p>${clean(q.title)} · ${clean(q.goal)}</p>`).join('')||'<p>Nenhum favor pendente.</p>'}`;}
    function bindQuests(origin){for(const q of gameplay.questRows())for(const [prefix,cmd] of [['accept-','accept'],['track-','track'],['reward-','claim']])if($ui(prefix+q.id))bind(prefix+q.id,()=>{gameplay.questAction(q.id,cmd);journal(origin,'quests');});}
    function activitiesContent(){const s=gameplay.snapshot(), f=gameplay.festival(), d=api.snapshot();return `<h3>Atividades do vale</h3>${expRow('Pesca','Vá ao píer da Pradaria do Lago. Lance a linha e recolha quando o marcador estiver na faixa verde.','', 'expansao/rod')}${expRow('Jardinagem','Quatro canteiros no Bairro das Patas. Plante, regue em dois dias diferentes e colha no dia seguinte.','', 'expansao/carrot')}${expRow('Decoração','Use o caderno dentro da sua casa para comprar e reposicionar um vaso e mover o tapete adquirido.','', 'casa_v261/plant')}${expRow(f.name,`Dia 14 de ${f.season} · ${f.active?'Acontecendo hoje!': 'Aguarde o dia do festival.'} Leve ${expItem(f.item).name} à praça da Vila Central. ${f.claimed?'Participação registrada.':''}`,'','expansao/festival')}<h3>Moradores</h3>${Object.entries(gameplay.npcs).map(([id,name])=>expRow(name,`${gameplay.relation(id)} · ${gameplay.friendship(id)}/100<progress max="100" value="${gameplay.friendship(id)}"></progress>`)).join('')}<h3>Treinamento e adoção</h3><p>Treine na pista do Campo do Sul. Comandos concluídos com cães adotados aumentam a prática. Adoção: 50 de amizade; procure o cachorro na região onde vive.</p>${dogCatalog.map((dog,i)=>{const a=d.companions.caes[i];return expRow(a.conhecido?dog.name:'Cão desconhecido',a.conhecido?`${a.adotado?'Adotado':'Amizade '+Math.floor(a.amizade)+'/50'} · ${a.adotado?gameplay.tricks.map(t=>t+': '+s.mastery[i][t]).join(' · '):'Converse e faça carinho.'}`:'Explore o vale.','',a.conhecido?'dog_0_'+dog.type*4:'');}).join('')}<h3>Álbum de pesca</h3>${gameplay.items.filter(i=>i.category==='fish').map(i=>expRow(s.caught[i.id]?i.name:'Peixe desconhecido',`${s.caught[i.id]} capturas`, '',i.img)).join('')}`;}
    function bindActivities(origin){}
    function tradeMenu(kind,notice=''){
        const isFish=kind==='fish';const buying=expItem(isFish?'bait':'seed');const sellables=gameplay.items.filter(i=>isFish?i.category==='fish':i.id==='carrot');
        expMenu(isFish?'Banca de pesca':'Banca de jardinagem',`${balance} moedas`,expRow(buying.name,`${buying.price} moedas · ${gameplay.count(buying.id)} na mochila`,btn('tradeBuy','Comprar','primary'),buying.img)+sellables.map(i=>expRow(i.name,`${i.sell} moedas · ${gameplay.count(i.id)} na mochila`,gameplay.count(i.id)?btn('sell-'+i.id,'Vender 1'):'',i.img)).join(''),notice);
        bind('tradeBuy',()=>tradeMenu(kind,gameplay.buy(buying.id)));for(const i of sellables)if($ui('sell-'+i.id))bind('sell-'+i.id,()=>tradeMenu(kind,gameplay.sell(i.id)));
    }
    function fishMenu(notice=''){
        const s=gameplay.snapshot(), onDeck=deckNilo.piso(p.x,p.y);
        expMenu('Pesca no lago',`${gameplay.count('bait')} iscas · ${balance} moedas`,`<div class="exp-fishing"><img src="assets/expansao/rod.png" alt=""><p>${s.rod?'Lance a linha no píer. Aguarde a fisgada. Segure Espaço para subir a barra verde e solte para descer. Mantenha o peixe dentro dela.':'Pegue seu kit inicial de pesca gratuito.'}</p><div class="exp-actions">${s.rod?btn('castFish','Lançar linha','primary')+btn('fishTrade','Comprar iscas / vender'):btn('starterFish','Receber vara e 3 iscas','primary')}</div></div>`,notice||(!onDeck?'Caminhe até as tábuas do píer para lançar a linha.':''));
        if(!s.rod){bind('starterFish',()=>{gameplay.starter();fishMenu('Kit de pesca recebido.');});return;}
        $ui('castFish').disabled=gameplay.count('bait')===0||!onDeck;
        bind('fishTrade',()=>tradeMenu('fish'));
        bind('castFish',()=>{resume();if(!api.startFishing())fishMenu('Aproxime-se do centro do píer e verifique as iscas.');});
    }
    function gardenMenu(i,notice=''){
        const a=gameplay.snapshot().plots[i];const ready=a?.water===2&&a.last<clima.calendario().dia;
        expMenu('Horta · Canteiro '+(i+1),gameplay.gardenText(i),`<div class="exp-fishing"><img src="assets/expansao/${!a?'soil':a.water===2?'grown':'sprout'}.png" alt=""><p>Dia ${clima.calendario().dia} · ${gameplay.count('seed')} sementes · ${gameplay.count('carrot')} cenouras</p><p>Regue em dois dias diferentes. Colha a partir do dia seguinte.</p><div class="exp-actions">${!a?btn('plantSeed','Plantar semente','primary'):ready?btn('harvestCrop','Colher','primary'):btn('waterCrop','Regar','primary')}${btn('gardenTrade','Comprar sementes / vender')}</div></div>`,notice);
        for(const [id,cmd] of [['plantSeed','plant'],['harvestCrop','harvest'],['waterCrop','water']])if($ui(id))bind(id,()=>gardenMenu(i,gameplay.garden(i,cmd)));bind('gardenTrade',()=>tradeMenu('garden'));
    }
    function friendMenu(id,chat,notice=''){
        const f=gameplay.snapshot().friends[id], offered=gameplay.items.filter(i=>i.sell&&gameplay.count(i.id));const line=f.xp>=80?'Você faz parte da minha família no vale.':f.xp>=50?'Gosto muito das nossas conversas. Obrigado por sempre lembrar de mim.':f.xp>=20?'É bom ter alguém como você na vila.':chat.tip;
        expMenu(chat.name,`${gameplay.relation(id)} · ${f.xp}/100`,`<p>${clean(line)}</p><progress max="100" value="${f.xp}"></progress><h3>Presentes</h3><p>Converse e entregue um presente por dia do jogo.</p>${offered.length?offered.map(i=>expRow(i.name,`${gameplay.count(i.id)} disponíveis`,f.gift!==clima.calendario().dia?btn('gift-'+i.id,'Presentear'): 'Presente entregue hoje',i.img)).join(''):'<p>Pesque ou cultive um presente primeiro.</p>'}`,notice);
        for(const i of offered)if($ui('gift-'+i.id))bind('gift-'+i.id,()=>friendMenu(id,chat,gameplay.gift(id,i.id)));
    }
    function decorMenu(notice=''){
        const f=gameplay.snapshot().furniture;const positions=['Criado-mudo','Mesa','Cômoda'];expMenu('Decoração da casa',`${balance} moedas`,`<p>Escolha posições predefinidas para não bloquear caminhos.</p>${expRow('Vaso decorativo',f.plant?'Posição: '+positions[f.position]:'35 moedas',f.plant?btn('movePlant','Mover vaso'):btn('buyPlant','Comprar','primary'),'casa_v261/plant')}${expRow('Tapete da amizade',moradia.snapshot().upgrades.includes('tapete')?'Posição '+(f.rug+1)+' de 3':'Compre o tapete no caderno da casa.',moradia.snapshot().upgrades.includes('tapete')?btn('moveRug','Mover tapete'):'','casa_v261/rug')}`,notice);for(const [id,cmd] of [['movePlant','plant'],['buyPlant','buy'],['moveRug','rug']])if($ui(id))bind(id,()=>decorMenu(gameplay.furniture(cmd)));
    }
    function festivalMenu(notice=''){
        const f=gameplay.festival(),i=expItem(f.item);expMenu(f.name,'Festival sazonal · Dia 14',`<div class="exp-fishing"><img src="assets/expansao/festival.png" alt=""><p>Entregue ${i.name} para a mesa comunitária e receba 30 moedas.</p><p>${gameplay.count(i.id)} na mochila · ${f.claimed?'Participação concluída!':'Uma participação por estação.'}</p>${f.active&&!f.claimed&&gameplay.count(i.id)?btn('festivalAttend','Participar','primary'):''}</div>`,notice);if($ui('festivalAttend'))bind('festivalAttend',()=>festivalMenu(gameplay.attend()));
    }

    function journal(origin='game', tab='quests') {
        back=origin;
        if(tecnicos.rollover())save(api.snapshot());
        const data=tecnicos.snapshot();
        const index = [ ['quests','Missões'], ['story','História'], ['daily','Diárias'], ['awards','Conquistas'],
            ['dex','DogDex'], ['home','Moradia'], ['activities','Atividades'], ['stats','Estatísticas'], ['guide','Guias'] ];
        const journalIcons={quests:'ui/retro/book',activities:'expansao/rod',story:"ui/retro/book",daily:"ui/retro/save",awards:"coin_0_0",dex:"ui/retro/paw",home:"casa_v261/chest",stats:"itens/pedra",guide:"world262/map_icon"};
        const tabs=index.map(([key,label])=>`<button type="button" id="tab-${key}"${tab===key?' aria-current="page"':''}>${icon(journalIcons[key])}${label}</button>`).join('');
        let content='';
        if(tab==='quests'){content=questContent();}
        else if(tab==='activities'){content=activitiesContent();}
        else if(tab==='story') {
            const st=historia.snapshot();const step=historia.current();const chapters=['Uma vila esquecida','A alegria de Pingo','O segredo de Churros','A confiança de Yuki','A Festa das Patas'];
            const entries=chapters.map((title,i)=>{const group=historia.steps.filter(s=>s.chapter===i+1);const start=historia.steps.indexOf(group[0]);const done=Math.max(0,Math.min(group.length,st.stage-start));return `<article class="story-chapter ${done===group.length?'is-done':step?.chapter===i+1?'current':''}"><span>0${i+1}</span><div><strong>${title}</strong><p>${done===group.length?'Concluído':step?.chapter===i+1?'Em andamento':'Aguardando'}</p><progress max="${group.length}" value="${done}"></progress></div></article>`;}).join('');
            const goal=step?step.goal:st.errand==='collect'?historia.request().goal:st.errand==='return'?'Entregue o pedido a Bento.':'Visite Bento para aceitar novos pedidos.';
            content=`<div class="story-current"><small>${step?'CAPÍTULO '+step.chapter:'CAMPANHA CONCLUÍDA'}</small><h3>${step?.title||'A Festa das Patas'}</h3><p>${goal}</p><progress max="${historia.steps.length}" value="${st.stage}"></progress><p>${st.stage}/${historia.steps.length} objetivos concluídos${historia.finished()?' · '+st.round+(st.round===1?' pedido entregue':' pedidos entregues'):''}</p></div>${btn('trackStory','Acompanhar história','primary')}<div class="chapter-list">${entries}</div><p class="muted">Consulte o diário e as placas para encontrar seus objetivos. A campanha pode ser feita no seu ritmo.</p>`;
        } else if(tab==='home') {
            const home=moradia.snapshot(), target=moradia.target(), here=api.snapshot().region;
            const node=id=>`<div class="world-node ${here===id?'is-here':''}"><img src="assets/${regioes[id].imagem}.png" alt=""><strong>${regioes[id].nome}</strong>${here===id?'<small>VOCÊ ESTÁ AQUI</small>':''}</div>`;
            const world=api.snapshot().mapOwned?`<div class="world-diagram">${node('vila')}<span class="world-link">↔</span>${node('residencial')}<span class="world-link">↔</span>${node('bosque')}<span class="world-link">↕</span><span></span><span class="world-link">↕</span><span></span><span class="world-link">↕</span>${node('campoSul')}<span></span>${node('casa')}<span></span>${node('pradaria')}<div class="world-bottom">Cachoeira do Vale ↔ Vila Central<br>Campo do Sul ↔ Pradaria do Lago</div></div>`:'<p>Compre o mapa de Seu Nilo na Pradaria do Lago por 150 moedas.</p>';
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
            const breeds=[...new Set(dogCatalog.map(d=>d.breed))];const known=breeds.filter(b=>dogCatalog.some((d,i)=>d.breed===b&&companions.caes[i].conhecido));
            content=`<p class="muted">${known.length}/${breeds.length} raças descobertas · ${adoptedCount}/${companions.caes.length} cães adotados.</p><div class="exp-breeds">${breeds.map(b=>`<span>${known.includes(b)?b:'???'}</span>`).join('')}</div>${cards}`;
        } else {
            const guide=tab==='guide'; const entries=guide?tecnicos.tutorial:tecnicos.achievements; const done=guide?data.tutorial:data.achievements;
            content=`<p class="muted">${done.length}/${entries.length} concluídos</p>`+entries.map(entry=>`<div class="tech-task ${done.includes(entry.id)?'is-done':''}"><span class="tech-mark">${done.includes(entry.id)?'✓':'·'}</span><div><strong>${entry.title}</strong><p>${entry.desc}</p></div></div>`).join('');
        }
        const tracked = {title:$ui("questTitle").textContent,goal:$ui("questText").textContent};
        const goals = [tracked,...feira.pending()];
        const tasks = `<details class="journal-objectives" open><summary>Objetivos em andamento</summary>${goals.map(task=>`<p><strong>${clean(task.title)}</strong><br>${clean(task.goal)}</p>`).join("")}</details>`;
        show("journal","Diário de aventura","",`<div class="journal-spread"><nav class="journal-index" aria-label="Índice do diário">${tabs}</nav><div class="journal-page">${tab==="story"?tasks:""}${content}</div></div>`,btn("journalBack","Fechar diário"));
        for(const [key] of index) bind('tab-'+key,()=>{journal(origin,key);$ui('tab-'+key).focus({preventScroll:true});});
        bind('journalBack',()=>origin==='pause'?pause():resume());
        if(tab==='quests')bindQuests(origin);
        if(tab==='activities')bindActivities(origin);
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
    return {init,save,key,talk,pause,wardrobe,inventory,journal,dogsMenu,paperMap,settings,fishMenu,gardenMenu,tradeMenu,friendMenu,decorMenu,festivalMenu,blocked:()=>screen!=='game',active:()=>current>=0};
})();
