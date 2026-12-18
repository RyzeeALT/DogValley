// DogValley v0.17 — controles, diário técnico e formato de backup.
const tecnicos = (() => {
    const defaults = { w:'w', a:'a', s:'s', d:'d', Shift:'Shift', e:'e', i:'i', j:'j', m:'m', c:'c', Escape:'Escape' };
    const labels = {w:'Andar para cima',a:'Andar para esquerda',s:'Andar para baixo',d:'Andar para direita',Shift:'Correr',e:'Interagir',i:'Mochila',j:'Diário',m:'Mapa do vale',c:'Meus cães',Escape:'Pausa / voltar'};
    const aliases = {ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'};
    const normalize = key => key.length === 1 ? key.toLowerCase() : key;
    const allowed = key => typeof key === 'string' && (/^[a-z0-9 ]$/.test(key) || ['Shift','Escape'].includes(key));
    let bindings = {...defaults};
    function configure(raw) {
        const next = {...defaults};
        for (const action of Object.keys(next)) {
            if (action !== 'Escape' && allowed(raw?.[action]) && !['t','r','n'].includes(raw[action]) && (raw[action] !== 'Escape' || action === 'Escape')) next[action]=raw[action];
        }
        // Migração: uma tecla antiga pode já usar C. Escolha outra sem perder o remapeamento.
        if (!raw?.c && Object.entries(next).some(([a,k])=>a!=='c' && k===next.c)) next.c = ['k','b','n','v','u','o','0','1','2'].find(k=>!Object.values(next).includes(k)) || 'c';
        bindings = new Set(Object.values(next)).size === Object.keys(next).length ? next : {...defaults};
    }
    function assign(action, key) {
        key = normalize(key);
        if (action === 'Escape' || !Object.hasOwn(defaults,action) || !allowed(key) || ['t','r','n'].includes(key) || (key==='Escape' && action!=='Escape')) return 'Tecla reservada ou não suportada.';
        const other = Object.keys(bindings).find(a=>a!==action && bindings[a]===key);
        if (other) return 'Tecla já usada em: '+labels[other]+'.';
        bindings[action]=key;
        return '';
    }
    function resolve(key) {
        key=normalize(key);
        if(key==='Escape') return 'Escape';
        return Object.keys(bindings).find(a=>bindings[a]===key) || (aliases[key] ? key : null) || (['t','r','n'].includes(key)?key:null);
    }
    function display(key) {
        return ({' ':'Espaço',Escape:'Esc',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'})[key] || (key.length===1?key.toUpperCase():key);
    }
    const hint = action => display(bindings[action]);
    const controls = () => ({...bindings});
    const dateKey = () => { const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
    const tutorial = [
        {id:'walk',title:'Primeiros passos',desc:'Caminhe um pouco pela vila.'},
        {id:'run',title:'Mais rápido!',desc:'Corra alguns passos.'},
        {id:'bag',title:'Sua mochila',desc:'Abra o inventário.'},
        {id:'sign',title:'Conheça os caminhos',desc:'Leia uma placa.'},
        {id:'delivery',title:'Um novo amigo',desc:'Devolva um brinquedo perdido.'},
        {id:'south',title:'Além da ponte',desc:'Visite o Campo do Sul.'},
        {id:'training',title:'Hora do treino',desc:'Conclua uma sessão de agilidade com um cachorro.'}
    ];
    const achievements = [
        {id:'first',title:'Amigo dos cães',desc:'Concluir a primeira entrega.',test:s=>s.completed>=1},
        {id:'five',title:'Patinhas felizes',desc:'Concluir cinco entregas.',test:s=>s.completed>=5},
        {id:'explorer',title:'Explorador',desc:'Visitar o Campo do Sul.',test:s=>data.tutorial.includes('south')},
        {id:'trainer',title:'Treinador iniciante',desc:'Concluir um treino de agilidade.',test:s=>s.training.sessoes>=1},
        {id:'perfect',title:'Salto perfeito',desc:'Acumular 50 XP de treinamento.',test:s=>s.training.xp>=50},
        {id:'shopper',title:'Cliente da vila',desc:'Comprar um item.',test:s=>data.purchases>=1||s.kit||s.treats>0},
        {id:'saver',title:'Cofrinho cheio',desc:'Ter 100 moedas.',test:s=>s.balance>=100},
        {id:'angler',title:'Pescador',desc:'Capturar 5 peixes.',test:s=>(s.expansion?.counts?.fish||0)>=5},
        {id:'gardener',title:'Dedos verdes',desc:'Colher 6 cenouras.',test:s=>(s.expansion?.counts?.harvest||0)>=6},
        {id:'bestfriend',title:'Amizade verdadeira',desc:'Chegar a 80 de amizade com um morador.',test:s=>Object.values(s.expansion?.friends||{}).some(f=>f.xp>=80)},
        {id:'collector',title:'Amigo de todas as raças',desc:'Conhecer as cinco raças do vale.',test:s=>new Set(dogCatalog.filter((_,i)=>s.companions?.caes?.[i]?.conhecido).map(d=>d.breed)).size===5},
        {id:'festival',title:'Dia de festa',desc:'Participar de um festival sazonal.',test:s=>(s.expansion?.festivals?.length||0)>=1},
        {id:'family',title:'Família de patas',desc:'Adotar três cães.',test:s=>(s.companions?.caes?.filter(d=>d.adotado).length||0)>=3},
        {id:'guide',title:'Pronto para a aventura',desc:'Completar o tutorial.',test:()=>tutorial.every(t=>data.tutorial.includes(t.id))}
    ];
    const daily = [
        {id:'delivery',title:'Amigos da vila',desc:'Devolva 2 brinquedos.',target:2,reward:15},
        {id:'training',title:'Treino do dia',desc:'Conclua 1 sessão de agilidade.',target:1,reward:10},
        {id:'sign',title:'Pelos caminhos',desc:'Leia 2 placas diferentes.',target:2,reward:8}
    ];
    const integer = (v,max=1e9) => typeof v==='number' && Number.isFinite(v) ? Math.max(0,Math.min(max,Math.floor(v))) : 0;
    const plain = v => v && typeof v==='object' && !Array.isArray(v);
    const unique = (v, ids) => Array.isArray(v)?[...new Set(v.filter(x=>ids.includes(x)))]:[];
    const signs = ['vila:Vila Central','vila:Caminhos da vila','campoSul:Campo do Sul'];
    function cleanData(raw) {
        const d = plain(raw)?raw:{};
        const day = plain(d.daily)?d.daily:{};
        const today = dateKey();
        return {tutorial:unique(d.tutorial,tutorial.map(t=>t.id)), achievements:unique(d.achievements,achievements.map(a=>a.id)),purchases:integer(d.purchases),daily:{date:today,delivery:day.date===today?integer(day.delivery,2):0,training:day.date===today?integer(day.training,1):0,signs:day.date===today?unique(day.signs,signs):[],claimed:day.date===today?unique(day.claimed,daily.map(t=>t.id)):[]}};
    }
    let data = cleanData(null);
    let queue = [], currentToast=null, toastTimer=null;
    function nextToast() {
        const el=document.getElementById('techToast');
        if(!el || currentToast || !queue.length)return;
        currentToast=queue.shift();
        el.querySelector('strong').textContent=currentToast.title;
        el.querySelector('span').textContent=currentToast.text;
        el.hidden=false;
        toastTimer=setTimeout(()=>{el.hidden=true;currentToast=null;nextToast();},3400);
    }
    function notify(title,text) {
        if(queue.length>=8) queue.shift();
        queue.push({title,text});nextToast();
        if(typeof sons!=='undefined'&&/conclu|conquista|missão de amizade/i.test(title))sons.efeito('complete');
    }
    let completionTimer;
    function complete(title, reward = "", heading = "Pedido concluído") {
        const el = document.getElementById("questComplete");
        clearTimeout(completionTimer);
        el.hidden = true;
        el.querySelector("strong").textContent = heading;
        el.querySelector(".completion-title").textContent = title;
        el.querySelector(".completion-reward").textContent = reward;
        void el.offsetWidth;
        el.hidden = false;
        sons.efeito("complete");
        completionTimer = setTimeout(()=>{el.hidden = true;},4500);
    }
    function clearToasts() {
        clearTimeout(completionTimer);
        document.getElementById("questComplete").hidden = true;
        clearTimeout(toastTimer); queue=[];currentToast=null;
        const el=document.getElementById('techToast');if(el)el.hidden=true;
    }
    function load(raw) {data=cleanData(raw);clearToasts();}
    function rollover() {
        if(data.daily.date===dateKey()) return false;
        data.daily=cleanData(null).daily;
        notify('Novo dia','As missões diárias foram renovadas.');return true;
    }
    function record(id, detail) {
        let changed=rollover();
        if(tutorial.some(t=>t.id===id)&&!data.tutorial.includes(id)) {
            data.tutorial.push(id);changed=true;
        }
        if(id==='purchase'){data.purchases++;changed=true;}
        const before=JSON.stringify(data.daily);
        if(id==='delivery')data.daily.delivery=Math.min(2,data.daily.delivery+1);
        if(id==='training')data.daily.training=1;
        if(id==='sign'&&signs.includes(detail)&&!data.daily.signs.includes(detail))data.daily.signs.push(detail);
        return changed||before!==JSON.stringify(data.daily);
    }
    function evaluate(s) {
        let changed=false;
        for(const a of achievements) if(!data.achievements.includes(a.id)&&a.test(s)){
            data.achievements.push(a.id);changed=true;notify('Conquista!',a.title);
        }
        return changed;
    }
    function tasks() {
        rollover();
        return daily.map(d=>({...d,progress:Math.min(d.target,d.id==='sign'?data.daily.signs.length:data.daily[d.id]),claimed:data.daily.claimed.includes(d.id)}));
    }
    function progress() { return snapshot(); }
    function claim(id) {
        const task=tasks().find(d=>d.id===id);
        if(!task || task.claimed || task.progress<task.target)return 0;
        data.daily.claimed.push(id);return task.reward;
    }
    const snapshot = () => JSON.parse(JSON.stringify(data));
    // Backup versionado e limitado aos campos realmente usados pelo jogo.
    function validateBackup(raw) {
        if(!plain(raw)||raw.format!=='DogValley-save'||raw.version!==1||!plain(raw.save))throw Error('Arquivo de salvamento incompatível.');
        const s=raw.save;
        if(!Number.isSafeInteger(s.balance)||s.balance<0||s.balance>1e9)throw Error('Saldo inválido no arquivo.');
        const out={balance:s.balance,treats:integer(s.treats),kit:s.kit===true,completed:integer(s.completed),autoTreat:s.autoTreat!==false,region:Object.hasOwn(regioes,s.region)?s.region:'vila',training:{xp:integer(s.training?.xp),sessoes:integer(s.training?.sessoes)},world:{dia:Math.max(1,integer(s.world?.dia)),minutos:Number.isFinite(s.world?.minutos)?((s.world.minutos%1440)+1440)%1440:480,chuva:s.world?.chuva===true,intensidade:Math.min(1,Math.max(0,Number(s.world?.intensidade)||0)),acumuloNeve:Math.min(1,Math.max(0,Number(s.world?.acumuloNeve)||0))},mission:null,technical:cleanData(s.technical)};
        if(plain(s.position)&&Number.isFinite(s.position.x)&&Number.isFinite(s.position.y)&&s.position.x>=0&&s.position.x<=1448&&s.position.y>=0&&s.position.y<=1086)out.position={x:s.position.x,y:s.position.y,dir:integer(s.position.dir,3)};
        const m=s.mission;if(plain(m)&&Number.isInteger(m.dog)&&m.dog>=0&&m.dog<dogCatalog.length&&Number.isInteger(m.spot)&&m.spot>=0&&m.spot<4&&['search','return'].includes(m.stage))out.mission={dog:m.dog,spot:m.spot,stage:m.stage};
        out.advanced=avancado.clean(s.advanced);out.expansion=gameplay.clean(s.expansion);
        out.mapOwned=s.mapOwned===true;out.village=npcVila.clean(s.village);
        out.appearance=figurino.limpar(s.appearance);
        out.achados=achados.clean(s.achados);
        out.story=historia.clean(s.story);out.home=moradia.clean(s.home);
        out.companions=companheiros.clean(s.companions);out.ball=s.ball===true;out.accessories=vidaCanina.clean(s.accessories);
        out.training.maxXp=integer(s.training?.maxXp??out.training.xp,out.training.xp);
        out.training.maxSessoes=integer(s.training?.maxSessoes??out.training.sessoes,out.training.sessoes);
        return out;
    }
    function exportFile(s,slot) {
        const payload={format:'DogValley-save',version:1,save:s};
        const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
        const a=document.createElement('a');a.href=url;a.download=`DogValley-slot-${slot+1}-${dateKey()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    return {defaults,labels,configure,assign,resolve,display,hint,controls,dateKey,tutorial,achievements,load,record,evaluate,rollover,tasks,claim,progress,snapshot,notify,complete,clearToasts,validateBackup,exportFile};
})();
