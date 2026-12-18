// DogValley — câmera, corrida e treinamento
// Lógica do jogo e renderização no Canvas.


// Canvas e contexto de renderização
const C = document.getElementById('game');
const g = C.getContext('2d');
g.imageSmoothingEnabled = false;
// Dimensões fixas do mundo. O canvas acompanha a proporção da janela.
const W = 1448;
const H = 1086;
let telaCSS = { largura: 0, altura: 0 };
let qualidade = "balanced";

let lastAutosave = 0;
let tutorialWalk = 0;
let tutorialRun = 0;
let ultimoQuadro = null;

function ajustarTela() {
    const rect = C.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    if (rect.width === telaCSS.largura && rect.height === telaCSS.altura) return false;
    telaCSS = { largura: rect.width, altura: rect.height };
    // Limita o custo de renderização em monitores muito largos.
    const alturaInterna = { low: 540, balanced: 900, high: 1086 }[qualidade];
    const escala = Math.min(alturaInterna / rect.height, (alturaInterna * 2.8) / rect.width);
    C.width = Math.ceil(rect.width * escala);
    C.height = Math.ceil(rect.height * escala);
    g.imageSmoothingEnabled = false;
    camera.configurar(C.width, C.height, W, H);
    camera.acompanhar(p, W, H, 0, true);
    return true;
}
const $ = id => document.getElementById(id);

// Carregamento dos recursos gráficos
const load = src => {
    const i = new Image();
    i.src = 'assets/' + src + '.png?v=2855';
    return i;
};
const imagensRegioes = Object.fromEntries(
    Object.entries(regioes).map(([id, regiao]) => [id, load(regiao.imagem)])
);
let regiaoAtual = 'vila';
const regiao = () => regioes[regiaoAtual];
const naVila = () => regiaoAtual === 'vila';
const noCampo = () => regiaoAtual === 'campoSul';
const emCasa = () => regiaoAtual === 'casa';
const player = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => load(`player_${r}_${c}`)));
const runningPlayer = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => load(`run/run_${r}_${c}`)));
const dogs = Array.from({ length: 5 }, (_, t) => Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => load(`dog_${r}_${c + t * 4}`))));
// Registra os sprites de caminhada antes de selecionar poses.
for (let type=0; type<dogs.length; type++) for (let dir=0; dir<4; dir++)
    dogs[type][dir].forEach((img, frame)=>acessoriosCaes.registrar(img,type,'walk',dir,frame));
const coins = Array.from({ length: 4 }, (_, c) => load(`coin_0_${c}`));

// O progresso é carregado apenas quando um slot é escolhido.
let balance = 0;
let mapOwned = false;
let treats = 0;
let kit = false;
let ball = false;
let completed = 0;
let autoTreat = true;
let appearance = figurino.limpar();
let fetchState = null;
// Personagem e cachorros. Os dois últimos ficam fora dos cercados para facilitar o contato.
const p = { x: 724, y: 805, dir: 0, walk: false, run: false, walkTime: 0 };
const pets = dogCatalog.map((d,id)=>({id,x:d.x,y:d.y,t:d.type,dir:0,name:d.name,home:d.home}));

// Brinquedos perdidos em pontos acessíveis da vila.
const toySpots = [
    { x: 570, y: 785, hint: 'na praça, à esquerda' },
    { x: 840, y: 775, hint: 'na praça, à direita' },
    { x: 724, y: 930, hint: 'perto da ponte' },
    { x: 1180, y: 850, hint: 'na grama, ao sudeste' }
];
const toyImage = load('toy');
let mission = null;
// Estado do jogo
let keys = new Set();
let effects = [];
let last = null;
let clock = 0;
let transicao = null;
const DURACAO_FADE = 420;

// As colisões de cada região ficam em regioes.js.
function caoAtivo(){const i=companheiros.ativo();return i===null?null:pets[i];}
function caesDaRegiao(){
    const ativo=caoAtivo();
    const presentes=pets.filter(d=>d!==ativo && d.home===regiaoAtual);
    if(noCampo())presentes.push(treinamento.cao);
    if(ativo && treinamento.participante()===null)presentes.push(ativo);
    return presentes;
}
// O companheiro não bloqueia o jogador: evita aprisionar os dois em pontes e portas.
function rectsRegiao(id) {
    return id==='casa' ? casaVisual.colisoes() : [...vegetacao.colisoes(id,regioes[id].colisoes),...natureza2853.colisoes(id)];
}
function colisaoEstatica(id,x,y) {
    const r=regioes[id];
    return x>26 && x<W-26 && y>25 && y<H-15 && !(r.bloqueia ? r.bloqueia(x,y) : r.agua(x,y))
        && !(id==='vila' && lojaCenario.colide(x,y))
        && !rectsRegiao(id).some(([a,b,w,h])=>x>a-12&&x<a+w+12&&y>b-10&&y<b+h+8);
}
function livreCompanheiro(x,y){
    return colisaoEstatica(regiaoAtual,x,y)
        && !caesDaRegiao().some(d=>d!==caoAtivo() && Math.hypot(x-d.x,y-d.y)<42);
}
function mandarParaCasa(d){festivalVisitors.delete(d.id);vida.limpar([d]);caesCasa.send(d,pets,(x,y)=>colisaoEstatica('casa',x,y));}
function reposicionarCompanheiro(){const d=caoAtivo();if(d)companheiros.posicionar(d,p,livreCompanheiro);}
function dogAction(i,acao){
    if(!Number.isInteger(i)||!pets[i])return 'Escolha um cachorro.';
    const d=pets[i], f=companheiros.ficha(i), ativo=companheiros.ativo();
    const perto=(d.home===regiaoAtual||ativo===i)&&distance(d)<130;
    if(acao==='favorito'){if(!companheiros.favorito(i))return 'Adote primeiro.';save();return 'Preferência atualizada.';}
    if(acao.startsWith('equipar:')){const a=acao.split(':')[1];if(a!=='nenhum'&&!vidaCanina.tem(a))return 'Compre o acessório no Pet Shop.';const anterior=f.acessorio;if(!companheiros.equipar(i,a==='nenhum'?null:a))return 'Adote primeiro.';if(anterior!==(a==='nenhum'?null:a)){imersao.equipWorld(d,clock,regiaoAtual);sons.efeito(a==='nenhum'?'unequip':'equip');}save();return 'Acessório atualizado.';}
    if(treinamento.ativo())return 'Termine o treinamento primeiro.';
    if(acao==='seguir'||acao==='dispensar'){
        fetchState=null;vidaCanina.cancelar();
        if(!f.adotado)return 'Adote o cachorro primeiro.';
        if(acao==='seguir'&&ativo!==i&&!perto)return 'Encontre esse amigo na região onde vive para levá-lo junto.';
        if(acao==='dispensar'&&ativo!==i)return 'Este cachorro já está em sua região.';
        if((ativo!==null&&ativo!==i)||acao==='dispensar'){
            const anterior=pets[ativo];if(anterior)mandarParaCasa(anterior);
        }
        companheiros.selecionar(acao==='seguir'?i:null);if(acao==='seguir')caesCasa.release(d);reposicionarCompanheiro();save();
        return acao==='seguir'?`${d.name} está acompanhando você!`:`${d.name} foi descansar na sua casa.`;
    }
    if(!perto)return 'Aproxime-se deste cachorro primeiro.';
    if(acao==='adotar'){
        if(mission?.dog===i)return 'Devolva o brinquedo antes de adotar.';
        if(!companheiros.adotar(i))return 'São necessários 50 pontos de amizade.';
        if(ativo===null){companheiros.selecionar(i);reposicionarCompanheiro();}else mandarParaCasa(d);
        gameplay.event('adopt');tecnicos.notify('Novo amigo!',`${d.name} foi adotado.`);avancado.record('adoption',d.name);save();return `${d.name} agora faz parte da sua aventura!`;
    }
    if(['cavar','farejar','sentar','pata','rolar'].includes(acao)){
        if(!f.adotado||ativo!==i)return 'Leve este amigo junto primeiro.';
        if(fetchState||f.truque>0)return 'Aguarde um pouco antes de outro comando.';
        if(['cavar','farejar'].includes(acao)&&(dentroDaLoja()||regiao().ambiente.estrada(d.x,d.y)))return 'Procure um trecho de grama.';
        if(f.energia<5)return 'Seu amigo precisa descansar.';
        if(!vidaCanina.iniciar(i,acao,clock))return 'Seu amigo já está ocupado.';
        sons.efeito(acao==='cavar'?'dig':acao==='farejar'?'sniff':'happy');
        companheiros.perfil(i).truque=12;d.walk=false;d.dir=0;companheiros.reiniciarCaminho();save();return `${d.name}: ${acao}!`;
    }
    if(acao==='buscar'){
        if(!f.adotado)return 'Adote o cachorro primeiro.';
        if(ativo!==i)return 'Leve esse companheiro junto para brincar.';
        if(!ball)return 'Compre a bolinha no Pet Shop primeiro.';
        if(fetchState||vidaCanina.ativa(i))return 'Seu companheiro já está brincando.';
        if(f.energia<6)return 'Seu amigo precisa descansar.';
        if(!iniciarBuscaBolinha(i))return 'Não há espaço livre para jogar a bolinha agora.';
        avancado.record('care',d.name+' · Buscar bolinha');save();return `${d.name} saiu correndo atrás da bolinha!`;
    }
    if(acao==='comer'&&treats<=0)return 'Compre petiscos no Pet Shop.';
    if(!companheiros.cuidar(i,acao))return 'Aguarde um pouco ou verifique as necessidades.';
    if(acao==='comer')treats--;
    registrarEventoCao(i,acao);
    animacoes.command(d,acao==='comer'?'eat':'happy',clock,1000);
    if(acao==='carinho'||acao==='comer'){animacoes.command(p,acao==='comer'?'eat':'pet',clock,850);sensacao.burst(d.x,d.y-65,clock);sons.efeito(acao==='comer'?'eat':'happy');}
    d.happy=clock;avancado.record('care',d.name+' · '+({carinho:'Carinho',comer:'Petisco',brincar:'Brincadeira',limpar:'Higiene'}[acao]||acao));save();
    return ({carinho:'Carinho recebido! Amizade aumentada.',comer:'Petisco dado! Saciedade recuperada.',brincar:'Brincadeira! +20 felicidade.',limpar:'Higiene recuperada! +30.'})[acao];
}

function registrarEventoCao(i,tipo){
    if(companheiros.evento(i,tipo)){balance+=20;companheiros.premiar(i,{amizade:10,xp:15});tecnicos.notify('Missão de amizade',dogCatalog[i].title+' · +20 moedas');avancado.record('care',dogCatalog[i].title,20);}
}
function concluirTruque(a){
    const i=a.i,d=pets[i];if(!d||companheiros.ativo()!==i)return;
    let recompensa=0;
    if(a.tipo==='cavar'||a.tipo==='farejar'){recompensa=(a.tipo==='cavar'?3:2)+(a.tipo==='cavar'&&i===7?3:a.tipo==='farejar'&&i===1?2:0);balance+=recompensa;effects.push({x:d.x,y:d.y-65,start:clock,value:recompensa});}
    companheiros.premiar(i,{energia:a.tipo==='sentar'?(i===8?8:3):-3,felicidade:a.tipo==='pata'&&i===5?8:5,amizade:2,xp:4});
    gameplay.mastery(i,a.tipo);registrarEventoCao(i,a.tipo);avancado.record('care',`${d.name} · ${a.tipo}`,recompensa);$('status').textContent=recompensa?`${d.name} encontrou ${recompensa} moedas!`:`${d.name} aprendeu mais um pouco!`;companheiros.reiniciarCaminho();save();
}
function alvoBolinha() {
    const frente = [[0, 1], [1, 0], [-1, 0], [0, -1]][p.dir] || [0, 1];
    const lateral = [frente[1], -frente[0]];
    for (const dist of [150, 128, 176, 104]) {
        for (const side of [0, 42, -42, 70, -70]) {
            const x = p.x + frente[0] * dist + lateral[0] * side;
            const y = p.y + frente[1] * dist + lateral[1] * side;
            if (valid(x, y) && livreCompanheiro(x, y)) return { x, y };
        }
    }
    return null;
}
function moverCaoPara(cao, alvo, dt, velocidade = 290) {
    if(Math.hypot(cao.x-alvo.x,cao.y-alvo.y)<6){cao.walk=false;return true;}
    const st=fetchState; if(!st)return false;
    if(!st.route || !st.goal || Math.hypot(st.goal.x-alvo.x,st.goal.y-alvo.y)>28){
        st.goal={...alvo};st.route=companheiros.segmento(cao,alvo,livreCompanheiro)?[alvo]:companheiros.rota(cao,alvo,livreCompanheiro);
    }
    while(st.route.length&&Math.hypot(cao.x-st.route[0].x,cao.y-st.route[0].y)<5)st.route.shift();
    const next=st.route[0];if(!next){cao.walk=false;return false;}
    const dx=next.x-cao.x,dy=next.y-cao.y,d=Math.hypot(dx,dy),n=Math.min(d,velocidade*dt);
    const q={x:cao.x+dx/d*n,y:cao.y+dy/d*n};
    if(!companheiros.segmento(cao,q,livreCompanheiro)){st.route=null;cao.walk=false;return false;}
    Object.assign(cao,q);cao.walk=n>.05;cao.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?0:3);return Math.hypot(cao.x-alvo.x,cao.y-alvo.y)<6;
}
function iniciarBuscaBolinha(i) {
    const alvo = alvoBolinha();
    if (!alvo) return false;
    animacoes.command(p,'throw',clock,450);sons.efeito('throw');
    fetchState = { dog: i, phase: 'throw', target: alvo, origin:{x:p.x,y:p.y-35}, until: 0, start:clock };
    keys.delete('Shift');
    return true;
}
function atualizarBuscaBolinha(dt, t) {
    if (!fetchState) return false;
    const cao = pets[fetchState.dog];
    if (!cao || t-fetchState.start>14000) { fetchState = null;companheiros.reiniciarCaminho();return false; }
    if(fetchState.phase==='throw'){cao.walk=false;if(t-fetchState.start>=350)fetchState.phase='go';return true;}
    if (fetchState.phase === 'go') {
        if (moverCaoPara(cao, fetchState.target, dt, 320)) {
            fetchState.phase = 'return';fetchState.route=null;
            cao.happy = t;
        }
        return true;
    }
    if (fetchState.phase === 'return') {
        const volta = { x: p.x + (p.dir === 1 ? -52 : p.dir === 2 ? 52 : 0), y: p.y + (p.dir === 0 ? -34 : p.dir === 3 ? 36 : 8) };
        if (Math.hypot(cao.x-p.x,cao.y-p.y)<85 || moverCaoPara(cao, volta, dt, 340)) {
            fetchState.phase = 'cooldown';
            fetchState.until = t + 800;
            cao.walk = false;
            companheiros.premiar(fetchState.dog, { felicidade: 12, amizade: fetchState.dog===6?7:4, xp: fetchState.dog===0?12:8, energia: -6 });
            registrarEventoCao(fetchState.dog,'buscar');
            tecnicos.notify('Brincadeira concluída', `${cao.name} adorou buscar a bolinha.`);
            $('status').textContent = `${cao.name} trouxe a bolinha de volta!`;
            save();
        }
        return true;
    }
    if (fetchState.phase === 'cooldown' && t >= fetchState.until) {
        fetchState = null;companheiros.reiniciarCaminho();
    }
    return true;
}



// Cachorros ocupam espaço no chão, inclusive durante a animação de carinho.
// A caixa acompanha a posição de cada cachorro, não o salto visual.
function collidesWithDog(x, y, from) {
    const cachorros = caesDaRegiao().filter(d=>d!==caoAtivo());
    if(emCasa())return false; // Cães em casa não aprisionam o jogador entre móveis.
    // Um NPC em uma passagem estreita nunca deve impedir a troca de região.
    if (corredorSaida(regiaoAtual,x,y,110)) return false;
    return cachorros.some(dog => {
        const halfWidth = dog.dir === 1 || dog.dir === 2 ? 32 : 26;
        const top = dog.y - 35;
        const bottom = dog.y + 4;
        const depth = (a,b) => Math.min(a-(dog.x-halfWidth-12), dog.x+halfWidth+12-a, b-(top-8), bottom+10-b);
        const next = depth(x,y);
        // Se o cão virou ao lado do jogador, ainda é possível sair da área sobreposta.
        return next > 0 && (!from || next >= depth(from.x,from.y));
    });
}

// Verifica se uma posição é acessível.
function valid(x, y, from) {
    return colisaoEstatica(regiaoAtual,x,y) && !collidesWithDog(x,y,from) && !npcVila.collides(regiaoAtual,x,y);
}

// Cães respeitam obstáculos, o jogador e os outros cães; não entram na ponte.
function podePassear(cao, x, y, caes) {
    if (corredorSaida(regiaoAtual,x,y,150)) return false;
    if (x < 55 || x > W - 55 || y < (naVila()?580:150) || y > 970 || regiao().agua(x, y)) return false;
    if (rectsRegiao(regiaoAtual).some(([a,b,w,h]) =>
        x > a - 34 && x < a + w + 34 && y > b - 18 && y < b + h + 36)) return false;
    if (Math.hypot(x - p.x, y - p.y) < 110) return false;
    if (caes.some(outro => outro !== cao && Math.hypot(x - outro.x, y - outro.y) < 82)) return false;
    if (toySpots.some(spot => Math.hypot(x - spot.x, y - spot.y) < 48)) return false;
    return true;
}

function dentroDaLoja() {
    return emCasa() || (naVila() && p.x > 390 && p.x < 1050 && p.y > 305 && p.y < 490);
}

// Salva o progresso e atualiza o diário de aventura.
function snapshot() {
    return { expansion:gameplay.snapshot(), achados:achados.snapshot(), appearance:{...appearance}, story:historia.snapshot(), home:moradia.snapshot(), mapOwned, balance, treats, kit, ball, accessories:vidaCanina.snapshot(), completed, mission, autoTreat,
        training: treinamento.dados(), companions:companheiros.snapshot(), village: npcVila.snapshot(), region: regiaoAtual,
        position: { ...interacoes.posicaoSegura(p, valid), dir: p.dir }, world: clima.dados(), technical: tecnicos.snapshot(), advanced: avancado.snapshot() };
}

function save() {
    let persisted = false;
    if (interfaceDV.active()) {
        tecnicos.rollover();
        tecnicos.evaluate(snapshot());
        persisted = interfaceDV.save(snapshot());
    }
    imersao.money(balance);
    sensacao.reward(balance,clock,p);
    if(interfaceDV.blocked()||!$('shop').hidden)sensacao.wallet(balance,0,true);
    updateJournal();
    if (!$('shop').hidden) updateShop();
    return persisted;
}

function updateJournal() {
    const extra=gameplay.tracked();document.querySelector('.quest-hud').hidden=!extra;if(extra){$('questTitle').textContent=extra.title;$('questText').textContent=extra.desc+` (${extra.progress}/${extra.target})`;return;}
    if (!mission) {
        const story=historia.target(pets,companheiros.ativo(),regiaoAtual);
        const lar=moradia.target();
        if(lar&&moradia.snapshot().tracking){$('questTitle').textContent='Um lugar para chamar de lar';$('questText').textContent=lar.goal;return;}
        if(story){$('questTitle').textContent=story.title;$('questText').textContent=story.goal;return;}
        if(historia.finished()){
            const lar=moradia.target();
            const vila=npcVila.progress();
            if(!lar && !vila.complete){$('questTitle').textContent='Vida na vila';$('questText').textContent=`Conheça os moradores do vale (${vila.met}/${vila.total}).`;return;}
            $('questTitle').textContent=lar?'Um lugar para chamar de lar':'Festa das Patas';
            $('questText').textContent=lar?.goal||'Campanha concluída! Faça pedidos da vila, conheça moradores e melhore sua casa.';
            return;
        }
        $('questTitle').textContent = 'Um novo amigo';
        $('questText').textContent = completed
            ? `Missões concluídas: ${completed}. Ajude outro cachorro!`
            : 'Converse com um cachorro da vila.';
        return;
    }
    const dog = pets[mission.dog];
    $('questTitle').textContent = `O brinquedo de ${dog.name}`;
    $('questText').textContent = mission.stage === 'search'
        ? `Encontre a bolinha ${toySpots[mission.spot].hint}.`
        : 'Volte até '+dog.name+' para entregar a bolinha.';
}

// Loja física. Produtos comprados têm efeitos na recompensa de missões.
const products = [
    { id: 'treat', name: 'Petisco', image: 'treat', price: 5,
        description: 'Alimenta seu cachorro (+35 saciedade) ou dá +8 moedas na próxima entrega.' },
    { id: 'kit', name: 'Kit de brinquedos', image: 'itens/kit', price: 25,
        description: 'Melhoria permanente. Receba +5 moedas em todas as entregas.' },
    { id: 'ball', name: 'Bolinha', image: 'toy', price: 35,
        description: 'Item permanente. Libera a brincadeira de buscar bolinha com o companheiro ativo.' },
    ...dogAccessories.map(a=>({...a,image:a.id,description:'Acessório visual reutilizável. Equipe em Meus cães.'})),
    ...achados.goods
];

function nearCounter() {
    return naVila() && p.x >= 643 && p.x <= 755 && p.y >= 325 && p.y <= 445;
}

let shopVendor = null;

function shopAccess() {
    if (!npcVila.isOpen(shopVendor)) return false;
    if (!shopVendor) return nearCounter();
    return (feira.action(regiaoAtual,p) || npcVila.action(p,regiaoAtual))?.npc === shopVendor;
}

function offers(product) {
    return shopVendor ? feira.stalls[shopVendor].products.includes(product.id) : !product.effect;
}

function updateShop() {
    $('shopBalance').textContent = balance;
    $('inventory').textContent = `${treats} petisco(s) · ${kit ? 'Kit adquirido' : 'Sem kit'} · ${ball ? 'Bolinha adquirida' : 'Sem bolinha'}`;
    for (const product of products) {
        const button = $('buy-' + product.id);
        button.closest('article').hidden = !offers(product);
        const owned = (product.id === 'kit' && kit) || (product.id === 'ball' && ball) || vidaCanina.tem(product.id);
        const full = product.effect && achados.count(product.id)>=999;
        button.disabled = owned || full || balance < product.price;
        button.textContent = full?'Mochila cheia':owned ? 'Adquirido' : balance < product.price ? 'Sem moedas' : 'Comprar';
    }
}

function buy(product) {
    if (!shopAccess() || $('shop').hidden || balance < product.price
        || !offers(product)
        || (product.id === 'kit' && kit) || (product.id === 'ball' && ball) || vidaCanina.tem(product.id)) return;
    if (product.effect && !achados.buy(product.id)) return;
    balance -= product.price;
    imersao.purchase(product);
    if (product.id === 'treat') treats++;
    else if (product.id === 'kit') kit = true;
    else if(product.id==='ball') ball = true;
    else if(!product.effect) vidaCanina.comprar(product.id);
    $('shopMessage').textContent = `${product.name} adicionado à mochila!`;
    tecnicos.record('purchase');
    avancado.record('purchase', product.name, -product.price);
    tecnicos.notify('Compra realizada', product.name+' adicionado à mochila.');
    save();
}

for (const product of products) {
    const card = document.createElement('article');
    card.className = 'product';
    card.innerHTML = `
        <div class="product-art"><img src="assets/${product.image}.png?v=279" alt=""></div>
        <h4>${product.name}</h4>
        <p>${product.description}</p>
        <div class="price"><img src="assets/coin_0_0.png" alt="">${product.price} moedas</div>
        <button id="buy-${product.id}">Comprar</button>`;
    $('catalog').append(card);
    $('buy-' + product.id).onclick = () => buy(product);
}

function openShop(vendor = null) {
    if (!$('shop').hidden) return;
    shopVendor = vendor;
    if (!npcVila.isOpen(vendor)) {tecnicos.notify("Loja fechada", "Horário: "+npcVila.hours(vendor));shopVendor=null;return;}
    if (!shopAccess()) { shopVendor = null; return; }
    $('shopTitle').textContent = vendor ? feira.stalls[vendor].name : 'Pet Shop';
    $('shop').hidden = false;
    imersao.menuOpen(document.querySelector('.shop-panel'));
    $('worldPrompt').hidden = true;
    keys.clear();
    $('shopMessage').textContent = 'Escolha um item para sua aventura.';
    updateShop();
    $('close').focus();
}

function closeShop() {
    if ($('shop').hidden) return;
    imersao.menuClose($('shop'));
    $('shop').hidden = true;
    shopVendor = null;
    keys.clear();
    C.focus();
}

$('close').onclick = closeShop;

// Interações por proximidade: não há mais cliques nos cachorros.
const promptAnchors = {
    shop: { x: 640, y: 340 },
    shopOffset: { x: -10, y: -24 }
};

function positionWorldPrompt(action) {
    const prompt = $('worldPrompt');
    if (!action || !$('shop').hidden) {
        prompt.hidden = true;
        return;
    }

    let anchorX = p.x;
    let anchorY = p.y - 80;

    if (action.anchor) {
        anchorX = action.anchor.x - 32;
        anchorY = action.anchor.y - 115;
    } else if (action.type === 'shop') {
        anchorX = promptAnchors.shop.x + promptAnchors.shopOffset.x;
        anchorY = promptAnchors.shop.y + promptAnchors.shopOffset.y;
    } else if (action.type === 'training') {
        anchorX = treinamento.estacao.x - 80;
        anchorY = treinamento.estacao.y - 55;
    } else if (action.type === 'pick' && mission) {
        const spot = toySpots[mission.spot];
        anchorX = spot.x - 18;
        anchorY = spot.y - 58;
    } else if ((action.type === 'start' || action.type === 'deliver') && pets[action.dog ?? mission?.dog]) {
        const dog = pets[action.dog ?? mission.dog];
        anchorX = dog.x - 18;
        anchorY = dog.y - 88;
    }

    if (prompt.getAttribute('aria-label') !== action.label) {
        prompt.setAttribute('aria-label', action.label);
        prompt.title = action.label;
    }
    const symbol = ({sit:'▾',stand:'▴',pick:'✦',favorItem:'✦',worldPickup:'✦',valeEvent:'✦',homeCollect:'✦',deliver:'✓'})[action.type] || '···';
    if (prompt.textContent !== symbol) prompt.textContent = symbol;
    prompt.hidden = false;

    const rect = C.getBoundingClientRect();
    const posicao = camera.tela(anchorX, anchorY);
    const x = (posicao.x / C.width) * rect.width;
    const y = (posicao.y / C.height) * rect.height;

    const maxX = rect.width - prompt.offsetWidth - 8;
    const maxY = rect.height - prompt.offsetHeight - 12;
    const clampedX = Math.max(8, Math.min(x, maxX));
    const clampedY = Math.max(8, Math.min(y, maxY));

    prompt.style.left = clampedX + 'px';
    prompt.style.top = clampedY + 'px';
}

function distance(target) {
    return Math.hypot(p.x - target.x, p.y - target.y);
}

// Campanha narrativa, independente das missões secundárias e dos truques.
let festivalUntil=0;
const festivalVisitors=new Set();
function encerrarFestival(){
    for(const i of festivalVisitors){const d=pets[i];if(companheiros.ativo()===i)d.home=origensCaes[i].home;else{Object.assign(d,origensCaes[i]);vida.limpar([d]);}}
    festivalVisitors.clear();festivalUntil=0;
}
function iniciarFestival(){
    festivalUntil=clock+45000;
    const spots=[{x:610,y:740},{x:850,y:740},{x:724,y:875}];
    [6,7,8].forEach((i,j)=>{
        if(companheiros.perfil(i).adotado)return;
        const d=pets[i];const spot=spots[j];
        const candidate=[spot,{x:spot.x,y:spot.y+40},{x:spot.x+35,y:spot.y}].find(q=>valid(q.x,q.y)&&distance(q)>70);
        if(!candidate)return;
        Object.assign(d,candidate,{home:'vila',dir:0,walk:false,happy:clock});vida.limpar([d]);festivalVisitors.add(i);
    });
}
function storyTarget(){return historia.target(pets,companheiros.ativo(),regiaoAtual);}
function storyAdvance(expected){
    const step=historia.advance(expected);if(!step)return;
    if(step.friendship&&Number.isInteger(step.dog)){companheiros.conhecer(step.dog);companheiros.amizade(step.dog,step.friendship);pets[step.dog].happy=clock;}
    balance+=step.coins||0;treats+=step.treats||0;if(step.ball)ball=true;if(step.bandana)vidaCanina.comprar('bandana');
    const message=step.message||'Novo objetivo no Diário de aventura.';
    $('status').textContent=message;
    if(step.coins)avancado.record('care',step.title,step.coins);
    tecnicos.complete(step.title,step.coins?'+'+step.coins+' moedas':'',historia.finished()?'Campanha concluída':'Objetivo concluído');
    if(historia.finished())iniciarFestival();
    save();
    if(historia.finished())interfaceDV.talk({name:'Bento',portrait:'assets/loja/lojista_0_0.png?v=2710',text:'A Festa das Patas está de volta! Você ganhou 60 moedas, dois petiscos e uma bandana. Pingo, Churros e Yuki agora confiam em você. Continue explorando, adotando seus amigos e atendendo aos pedidos da vila.',choices:[{label:'Continuar aventura'}]});
}
const pickupArt = Object.fromEntries(['itens/caderno','itens/caixa','itens/sementes','props/madeira','props/flores','itens/fita','itens/boia','itens/pedra'].map(path=>[path,load(path)]));
const storyArt = {book:pickupArt['itens/caderno'],chest:pickupArt['itens/caixa'],ball:toyImage};
function recolher(target,item) {
    const dx=target.x-p.x,dy=target.y-p.y;
    if(Math.abs(dx)+Math.abs(dy)>5)p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?0:3);
    keys.clear();
    animacoes.command(p,'pick',clock,880);
    avancado.animate('pick',target,clock,item);
    sons.efeito('pick');
}

function storyItemAction(){
    const target=storyTarget();if(!target||target.region!==regiaoAtual||distance(target)>55)return;
    if(target.kind==='wait'){
        if(historia.waiting())return;
        keys.clear();historia.beginWait();$('status').textContent='Fique parado por 5 segundos.';return;
    }
    if(target.kind!=='item')return;
    if(historia.current()){
        if(storyArt[target.item])recolher(target,storyArt[target.item]);
        storyAdvance(historia.snapshot().stage);
    } else if(historia.collectRequest()){
        recolher(target,storyArt[target.item]);
        $('status').textContent='Pedido recolhido! Volte a Bento.';save();
    }
}
function storyShop(){
    const step=historia.current();const choices=[];
    const portrait = "assets/loja/lojista_0_0.png?v=2710";
    const bento = (text, options)=>interfaceDV.talk({name:"Bento",role:"Pet Shop",portrait,text,choices:options});
    const leave = {label:"Até mais",action:()=>bento("Até logo! Se passar pela praça amanhã, traga seu amigo para me visitar.",[{label:"Fechar"}])};
    const about = {label:"Como a loja reabriu?",action:()=>bento(
        "As chaves ficaram penduradas na porta por meses. Voltei para buscar uma caixa de petiscos e encontrei o Pingo dormindo no degrau.",[
            {label:"E o Pingo?",action:()=>bento("Ele me seguiu até o balcão. Varri a loja com ele por perto, deitei um pano na entrada e abri a porta naquela mesma tarde.",[{label:"Voltar à conversa",action:storyShop},leave])},
            {label:"Voltar à conversa",action:storyShop}
        ])};
    if(step?.kind==='shop'){
        const expected=historia.snapshot().stage;
        choices.push({label:step.choice,action:()=>storyAdvance(expected)});
        choices.push({label:'Ver produtos',action:openShop},about,leave);
        interfaceDV.talk({name:'Bento',portrait:'assets/loja/lojista_0_0.png?v=2710',text:step.text,choices});return;
    }
    if(historia.finished()){
        const state=historia.snapshot();const request=historia.request();
        if(!state.errand)choices.push({label:'Aceitar pedido',action:()=>{if(historia.startRequest()){tecnicos.notify('Pedido da vila',request.title);save();}}});
        if(state.errand==='return')choices.push({label:'Entregar pedido',action:()=>{if(historia.deliverRequest()){balance+=15;avancado.record('care',request.title,15);tecnicos.complete(request.title,'+15 moedas');save();}}});
        choices.push({label:'Ver produtos',action:openShop},about,leave);
        const text=state.errand==='return'?'Obrigado por trazer o pedido! Aqui está sua recompensa.':state.errand==='collect'?request.goal:'A festa está de volta, mas ainda precisamos de pequenas ajudas. Pedido disponível: '+request.title+'. '+request.goal+' Recompensa: 15 moedas.';
        interfaceDV.talk({name:'Bento',portrait:'assets/loja/lojista_0_0.png?v=2710',text,choices});return;
    }
    bento('Que bom ver alguém passar por aqui. Os cães gostaram de ter companhia na praça de novo.',[{label:'Ver produtos',action:openShop},about,leave]);
}
function storyMarker(g,t){
    const target=storyTarget();if(!target||target.region!==regiaoAtual||avancado.photo)return;
    const x=Math.round(target.x),y=Math.round(target.y);g.save();
    if(target.kind==='item'||target.kind==='wait'){
        const yy=y-4;
        if(storyArt[target.item])draw(storyArt[target.item],x,yy,32,32);
        else if(target.item==='tracks'){g.fillStyle='#90643c';for(const [a,b] of [[-9,-8],[5,-15]]){g.fillRect(x+a,yy+b,6,5);g.fillRect(x+a-2,yy+b-4,2,3);g.fillRect(x+a+2,yy+b-5,2,3);}}
        else {g.strokeStyle='#ffe6a2';g.lineWidth=3;g.beginPath();g.ellipse(x,y,16,8,0,0,Math.PI*2);g.stroke();}
    }
    const offset=target.kind==='dog'?98:target.kind==='shop'?52:39;
    const my=y-offset-Math.round(Math.sin(t/260)*4);g.fillStyle='#523322';g.fillRect(x-7,my-7,14,14);g.fillStyle='#ffdb73';g.fillRect(x-5,my-5,10,10);g.fillStyle='#6f4825';g.fillRect(x-1,my-4,2,5);g.fillRect(x-1,my+3,2,2);g.restore();
}
// Portas, materiais, caderno e cama são interações físicas, não atalhos de menu.
function acaoMoradia(){
    const perto=(x,y,r=68)=>Math.hypot(p.x-x,p.y-y)<r;
    if(regiaoAtual==='residencial'&&perto(724,455,76))return {type:'homeDoor',label:'Entrar em casa',anchor:{x:724,y:455}};
    if(emCasa()){
        const {porta,livro,cama,guardaRoupa}=casaVisual;
        if(perto(guardaRoupa.x,guardaRoupa.y,55))return {type:'wardrobe',label:'Abrir guarda-roupa',anchor:guardaRoupa};
        if(perto(porta.x,porta.y,60))return {type:'homeExit',label:'Sair de casa',anchor:porta};
        if(perto(livro.x,livro.y,58))return {type:'homeBook',label:'Caderno da casa',anchor:livro};
        if(perto(cama.x,cama.y,56))return {type:'homeSleep',label:'Descansar',anchor:cama};
    }
    const item=moradia.point(regiaoAtual);
    if(item&&moradia.available(regiaoAtual)&&distance(item)<56)return {type:'homeCollect',label:item.label,anchor:item};
    return null;
}
function abrirCaderno(){
    const h=moradia.snapshot(),choices=[];let text;
    if(h.stage===0){text='Este é o seu novo lar! A tempestade deixou o bairro esquecido. Recolha madeira na clareira do Bosque dos Achados e flores na Pradaria do Lago para renovar a casa. As primeiras duas regiões ficam a leste da Vila Central.';choices.push({label:'Começar a reforma',action:()=>{if(moradia.start()){tecnicos.notify('Nova missão','Um lugar para chamar de lar');save();}}});}
    else if(h.stage===1||h.order){text=h.wood&&h.flowers?'Tudo pronto! Entregue os materiais para concluir '+(h.stage===1?'a reforma.':'o pedido do bairro.'):(moradia.target()?.goal||'Explore as novas trilhas.');if(h.wood&&h.flowers)choices.push({label:'Entregar materiais',action:()=>{const reward=moradia.finish();if(reward){balance+=reward;avancado.record('care','Materiais da casa',reward);tecnicos.complete(h.stage===1?'Reforma da casa':'Materiais para o bairro','+'+reward+' moedas');save();}}});}
    else {text='Sua casa está renovada! Você pode comprar melhorias permanentes e fazer novos pedidos de madeira e flores para o bairro.';choices.push({label:'Aceitar pedido do bairro',action:()=>{if(moradia.startOrder()){tecnicos.notify('Novo pedido','Recolha madeira e flores.');save();}}});}
    if(h.stage===2){for(const m of moradia.melhorias.filter(m=>!h.upgrades.includes(m.id)))choices.push({label:m.nome+' · '+m.preco+' moedas',action:()=>{const price=moradia.purchase(m.id,balance);if(!price){$('status').textContent='Moedas insuficientes.';tecnicos.notify('Melhoria indisponível','Você precisa de '+m.preco+' moedas.');return;}balance-=price;avancado.record('purchase',m.nome,-price);tecnicos.notify('Casa melhorada',m.nome+' instalada!');save();}});}
    choices.push({label:'Decorar a casa',action:()=>interfaceDV.decorMenu()});
    choices.push({label:'Fechar caderno'});
    interfaceDV.talk({name:'Caderno da casa',portrait:'assets/ui/save.png',text,choices});
}
const rostoSono = load("player_0_0");
function iniciarSono(){
    if(!emCasa()||!sonoCasa.iniciar(clock))return;
    keys.clear();p.walk=false;p.run=false;$("worldPrompt").hidden=true;
}
function atualizarSono(t){
    const etapa=sonoCasa.atualizar(t);
    if(etapa==="amanheceu"){
        clima.dormir();
        const h=moradia.snapshot();
        pets.forEach((_,i)=>companheiros.premiar(i,{energia:h.upgrades.includes("cama")?100:35,felicidade:h.upgrades.includes("tapete")?20:0}));
        save();
    } else if(etapa==="fim"){
        keys.clear();
        tecnicos.notify("Bom dia!","Você e seus cães descansaram.");
    }
}
function descansarEmCasa(){
    interfaceDV.talk({name:'Minha casa',portrait:'assets/player_0_0.png',text:'Descansar até as 08:00? Seus amigos recuperam energia. A caminha e o tapete tornam o descanso ainda melhor.',choices:[{label:'Descansar até amanhã',action:iniciarSono},{label:'Agora não'}]});
}
function trocarPorPorta(destino,x,y){
    if(transicao||!imagensRegioes[destino]?.naturalWidth)return;
    sensacao.openDoor(clock,regiaoAtual);keys.clear();transicao={saida:{destino,chegadaX:x,chegadaY:y},inicio:clock,trocou:false,porta:true};$('worldPrompt').hidden=true;
}
function contextualAction() {
    const objeto = interacoes.acao(p, regiaoAtual);
    if (interacoes.bloqueado()) return objeto;
    if(!treinamento.ativo()){const extra=gameplay.action(regiaoAtual,p);if(extra)return extra;}
    if(!treinamento.ativo()){const lar=acaoMoradia();if(lar)return lar;}
    const finding=achados.visible(regiaoAtual).find(item=>distance(item)<48);
    if(finding)return {type:'worldPickup',label:'Recolher pedra de rio',anchor:finding};
    if(regiaoAtual==='cachoeira'&&distance(cachoeira.ponto)<40)return {type:'lookout',label:'Observar a cachoeira',anchor:cachoeira.ponto};
    const story=storyTarget();
    if(!treinamento.ativo() && story?.region===regiaoAtual && ['item','wait'].includes(story.kind) && distance(story)<55)return {type:'storyItem',anchor:story,label:historia.waiting()?'Aguarde em silêncio':story.choice};
    if(story?.kind==='dog'&&story.region===regiaoAtual&&distance(pets[story.dog])<92&&!treinamento.ativo())return {type:'dogCare',dog:story.dog,anchor:pets[story.dog],label:'Conversar com '+pets[story.dog].name};
    if(mission?.stage==='return'&&caesDaRegiao().includes(pets[mission.dog])&&distance(pets[mission.dog])<92)return {type:'deliver',label:`Entregar a ${pets[mission.dog].name}`,anchor:pets[mission.dog]};
    const event=vidaVale.action(regiaoAtual,p);if(event&&!treinamento.ativo())return event;
    const favor = feira.targets(regiaoAtual).find(item=>distance(item)<53);
    if (favor && !treinamento.ativo()) return {type:'favorItem',favor,anchor:favor,label:'Recolher '+favor.item.toLowerCase()};
    const npcAction = feira.action(regiaoAtual,p) || npcVila.action(p, regiaoAtual);
    if (!naVila()) {
        if (noCampo()&&treinamento.ativo()) return treinamento.acao(p);
        return objeto || (noCampo()?treinamento.acao(p):null) || npcAction || cachorroProximo();
    }
    if (objeto) return objeto;
    if (nearCounter()) return { type: 'shop', label: npcVila.isOpen(null)?'Abrir Pet Shop':'Pet Shop fechado · '+npcVila.hours(null) };
    if (mission) {
        const dog = pets[mission.dog];
        if (mission.stage === 'search' && distance(toySpots[mission.spot]) < 48) {
            return { type: 'pick', label: 'Pegar brinquedo' };
        }
        if (mission.stage === 'return' && caesDaRegiao().includes(dog) && distance(dog) < 92) {
            return { type: 'deliver', label: `Entregar a ${dog.name}` };
        }
        const i=companheiros.ativo();
        return i!==null&&distance(pets[i])<105?{type:'dogCare',dog:i,anchor:pets[i],label:'Cuidar de '+pets[i].name}:npcAction;
    }
    return npcAction || cachorroProximo();
}
function cachorroProximo(){
    const nearby = pets.map((dog, index) => ({ index, distance: caesDaRegiao().includes(dog)?distance(dog):Infinity }))
        .filter(entry => entry.distance < 92)
        .sort((a, b) => a.distance - b.distance)[0];
    return nearby ? { type: companheiros.perfil(nearby.index).adotado?'dogCare':'start', dog: nearby.index, anchor:pets[nearby.index], label: `Conversar com ${pets[nearby.index].name}` } : null;
}

function conversarMorador(action) {
    const id = action.npc;
    const chat = npcVila.talk(id,{rain:clima.intensidade()>.2,night:clima.noite()});
    if (!chat) return;
    gameplay.talk(id);
    if (chat.reward) {
        balance += chat.reward;
        avancado.record("care",chat.name+" · conversa",chat.reward);
        if (chat.completedNow) tecnicos.complete("Conheceu todos os moradores","+"+chat.reward+" moedas","Vida na vila");
    }
    save();
    const [storyTitle,storyText,question,answer] = feira.stories[id];
    const stall = feira.stalls[id];
    const leave = {label:"Até mais",action:()=>page(feira.farewells[id]||"Até logo!",[{label:"Fechar"}])};
    const page = (text,choices)=>interfaceDV.talk({...chat,text,choices});
    const menu = (text=chat.text) => {
        const choices = [
            {label:storyTitle,action:()=>{
                feira.read(id,1);save();
                page(storyText,[{label:question,action:()=>{
                    feira.read(id,2);save();
                    page(answer,[{label:"Voltar à conversa",action:menu},leave]);
                }},{label:"Voltar à conversa",action:menu},leave]);
            }},
            {label:"Alguma novidade?",action:()=>page(chat.tip,[{label:"Voltar à conversa",action:menu},leave])}
        ];
        if (stall) {
            const favor = stall.favor;
            const status = feira.stage(id);
            choices.push({label:npcVila.isOpen(id)?"Ver produtos":"Fechado · "+npcVila.hours(id),action:()=>openShop(id)});
            if (!status) choices.unshift({label:"Precisa de ajuda?",action:()=>page(favor.ask+ " Pago "+favor.reward+" moedas pelo favor.",[
                {label:"Aceitar favor",action:()=>{if(feira.transition(id,undefined,"collect")){
                    tecnicos.notify("Favor aceito",favor.goal); save();
                }}},
                {label:"Talvez depois",action:menu}
            ])});
            if (status==="collect") choices.push({label:"Relembrar o favor",action:()=>page(favor.goal,[{label:"Voltar à conversa",action:menu},leave])});
            if (status==="return") choices.unshift({label:"Entregar "+favor.item.toLowerCase(),action:()=>{
                if (!feira.transition(id,"return","done")) return;
                balance += favor.reward;
                avancado.record("delivery",favor.title,favor.reward);
                save();
                page(favor.ready,[{label:"Continuar"},{label:"Voltar à conversa",action:menu}]);
                tecnicos.complete(favor.title,"+"+favor.reward+" moedas");
            }});
        }
        if (id==="pescador" && !mapOwned) choices.push({label:"Comprar mapa · 150 moedas", action:()=>{
            if(!npcVila.isOpen(id)){page("Volte durante o horário "+npcVila.hours(id),[{label:"Voltar à conversa",action:menu},leave]);return;}
            if (balance<150) {page("O mapa custa 150 moedas.",[{label:"Voltar à conversa",action:menu},leave]);return;}
            balance-=150;mapOwned=true;avancado.record("purchase","Mapa do vale",-150);
            tecnicos.notify("Mapa adquirido","Disponível no menu de pausa.");save();
        }});
        choices.push({label:"Amizade · "+gameplay.friendship(id)+"/100",action:()=>interfaceDV.friendMenu(id,chat)});
        if(id==="pescador")choices.push({label:"Comprar iscas / vender peixes",action:()=>interfaceDV.tradeMenu("fish")});
        if(id==="florista")choices.push({label:"Comprar sementes / vender cenouras",action:()=>interfaceDV.tradeMenu("garden")});
        page(text,[...choices,leave]);
    };
    menu();
}

function interact() {
    if(pescaAnimada.active()){pescaAnimada.reel(clock);return;}
    if (sonoCasa.ativo() || interfaceDV.blocked() || !$('shop').hidden || transicao || avancado.locked() || avancado.photo) return;
    const action = contextualAction();
    if (!action) return;
    switch (action.type) {
        case 'expFish': interfaceDV.fishMenu();return;
        case 'expGarden': interfaceDV.gardenMenu(action.index);return;
        case 'expFestival': interfaceDV.festivalMenu();return;
        case 'valeEvent': {const e=vidaVale.collect(regiaoAtual,p);if(e){balance+=e.reward;recolher(e,vidaVale.image(e));tecnicos.notify(e.title,'+'+e.reward+' moedas · '+e.text);save();}return;}
        case 'worldPickup':
            if(achados.collect(action.anchor.id)){
                recolher(action.anchor,pickupArt[action.anchor.image]);
                tecnicos.notify('Achado da cachoeira',action.anchor.name+' guardada na mochila.');save();
            }
            return;
        case 'lookout':
            interfaceDV.talk({name:'Mirante da Cachoeira',portrait:'assets/maps/cachoeira.png',text:'O riacho nasce na queda d’água e se esconde entre os barrancos. Da ponte, dá para ver a corrente passar por baixo das tábuas.',choices:[{label:'Voltar à trilha'}]});
            return;
        case 'favorItem': {
            const item = action.favor;
            if (feira.transition(item.id,'collect','return')) {
                recolher(item,pickupArt[item.image]);
                tecnicos.notify('Item recolhido',item.item+' · Volte à banca.');
                save();
            }
            return;
        }
        case 'homeDoor': trocarPorPorta('casa',724,838);return;
        case 'homeExit': trocarPorPorta('residencial',724,500);return;
        case 'homeBook': abrirCaderno();return;
        case 'wardrobe': interfaceDV.wardrobe();return;
        case 'homeSleep': descansarEmCasa();return;
        case 'homeCollect': if(moradia.collect(regiaoAtual)){recolher(action.anchor,pickupArt[action.anchor.image]);tecnicos.notify('Material recolhido',action.label);save();}return;
        case 'sit':
        case 'stand':
        case 'sign':
        case 'closeSign':
            keys.clear();
            $('status').textContent = interacoes.executar(action, p, clock, valid);
            if (action.type === 'sign') {
                tecnicos.record('sign', regiaoAtual + ':' + action.anchor.titulo);
                avancado.record('sign', action.anchor.titulo);
                save();
            }
            return;
        case 'training': {
            fetchState=null;vidaCanina.cancelar();
            const i=companheiros.ativo();
            if(!treinamento.ativo()){
                if(i!==null&&companheiros.perfil(i).energia<8){$('status').textContent='Seu amigo precisa descansar antes de treinar.';return;}
                treinamento.escolher(i===null?null:{...companheiros.ficha(i),tipo:pets[i].t});
            }
            const mensagem = treinamento.comando(clock, p);
            if (mensagem) $('status').textContent = mensagem;
            return;
        }
        case 'storyItem':
            storyItemAction();return;
        case 'shop':
            storyShop();return;
        case 'npc': conversarMorador(action);return;
        case 'start':
        case 'dogCare': {
            const i=action.dog,dog=pets[i];if(companheiros.conhecer(i))save();const f=companheiros.ficha(i);
            const choices=[];
            const step=historia.current();const storyDog=step?.kind==='dog'&&step.dog===i;
            if(storyDog){const expected=historia.snapshot().stage;choices.push({label:step.choice,action:()=>storyAdvance(expected)});}
            if(!mission&&naVila()&&!f.adotado)choices.push({label:'Procurar brinquedo',action:()=>{
                mission={dog:i,spot:(i+completed)%toySpots.length,stage:'search'};
                $('status').textContent='Encontre o brinquedo perdido!';save();
            }});
            if(f.carinho<=0)choices.push({label:'Fazer carinho',action:()=>{$('status').textContent=dogAction(i,'carinho');}});
            if(!f.adotado&&f.amizade>=companheiros.limite&&mission?.dog!==i)choices.push({label:'Adotar '+dog.name,action:()=>{$('status').textContent=dogAction(i,'adotar');}});
            if(f.adotado)choices.push({label:'Cuidados e companhia',action:()=>interfaceDV.dogsMenu('game',i)});
            choices.push({label:'Até mais!'});
            interfaceDV.talk({name:dog.name,portrait:`assets/dog_0_${dog.t*4}.png`,text:storyDog?step.text:`${f.raca} · ${f.personalidade} · Amizade ${Math.floor(f.amizade)}/100. ${f.adotado?'Seu amigo está feliz em ver você.':'Ajude e faça carinho para conquistar sua confiança (50 para adotar).'}`,choices});
            return;
        }
        case 'pick':
            recolher(toySpots[mission.spot],toyImage);
            mission.stage = 'return';
            $('status').textContent = 'Brinquedo encontrado! Volte ao cachorro.';
            break;
        case 'deliver': {
            const dog = pets[mission.dog];
            const bonus = treats > 0 && autoTreat ? 8 : 0;
            const reward = 12 + (kit ? 5 : 0) + bonus;
            if (bonus) treats--;
            balance += reward;
            completed++;
            companheiros.amizade(mission.dog,25);
            tecnicos.record('delivery');
            avancado.record('delivery', `Brinquedo de ${dog.name}`, reward);
            avancado.animate('deliver', {...dog}, clock,toyImage);
            keys.clear();
            tecnicos.complete('O brinquedo de '+dog.name, '+'+reward+' moedas · +25 amizade', 'Missão concluída');
            dog.happy = clock;
            effects.push({ x: dog.x, y: dog.y - 65, start: clock, value: reward });
            $('status').textContent = `Missão concluída! +${reward} moedas.`;
            mission = null;
            break;
        }
    }
    save();
}

$('worldPrompt').onclick = interact;
C.tabIndex = 0;
save();

function abrirMapa(){
    if(pescaAnimada.active()||!interfaceDV.active()||avancado.locked()||interfaceDV.blocked()||!$('shop').hidden||interacoes.bloqueado()||transicao||treinamento.ativo()||avancado.photo)return;
    if(!mapOwned){tecnicos.notify('Mapa ainda não adquirido','Compre com Seu Nilo na Pradaria do Lago · 150 moedas.');$('status').textContent='Compre o mapa com Seu Nilo.';return;}
    interfaceDV.paperMap();
}
$('paperMapButton').onclick=abrirMapa;
// Controles de teclado e toque.
const movement = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'];

addEventListener('keydown', e => {
    const k = tecnicos.resolve(e.key);
    sons.iniciar();
    if (interfaceDV.key(e)) return;
    if(pescaAnimada.active()){e.preventDefault();if(e.code==='Space')pescaAnimada.hold(true);else if(!e.repeat&&k==='Escape')pescaAnimada.cancel();return;}
    if (sonoCasa.ativo() || avancado.locked()) { e.preventDefault(); return; }
    if ($('shop').hidden && !interacoes.bloqueado() && !transicao && !treinamento.ativo() && avancado.key(e)) { e.preventDefault(); return; }
    if (avancado.photo && ['i','j','c','e','Escape'].includes(k)) { e.preventDefault();return; }
    if (!e.repeat && k === 'i' && $('shop').hidden && !interacoes.bloqueado() && !transicao) { e.preventDefault(); interfaceDV.inventory(); return; }
    if (!e.repeat && k === 'c' && $('shop').hidden && !interacoes.bloqueado() && !transicao && !treinamento.ativo()) { e.preventDefault(); interfaceDV.dogsMenu(); return; }
    if (!e.repeat && k === 'j' && $('shop').hidden && !interacoes.bloqueado() && !transicao) { e.preventDefault(); interfaceDV.journal(); return; }
    if (k === 'e' || k === 'Shift') e.preventDefault();
    if (!e.repeat && k === 'm') { e.preventDefault(); abrirMapa(); return; }
    if (!e.repeat && k === 'n') { sons.alternar(); return; }
    if ($('shop').hidden && !e.repeat && k === 't') { clima.avancar(); return; }
    if ($('shop').hidden && !e.repeat && k === 'r') { clima.alternarChuva(); return; }
    if (movement.includes(k)) {
        e.preventDefault();
        if ($('shop').hidden && !interacoes.bloqueado() && (!e.repeat || !keys.has(k))) {
            keys.delete(k);
            keys.add(k);
        }
    }
    if (k === 'Shift' && $('shop').hidden && !interacoes.bloqueado()) keys.add('Shift');
    if (k === 'Escape' && !e.repeat) {
        e.preventDefault();
        if (interacoes.fechar(p, clock, valid)) { keys.clear(); return; }
        if (!$('shop').hidden) { closeShop(); return; }
        if (treinamento.ativo()) {
            treinamento.cancelar();reposicionarCompanheiro();
            $('status').textContent = 'Treino cancelado.';
            return;
        }
        if (!transicao) interfaceDV.pause();
        return;
    }
    if (k === 'e' && !e.repeat) interact();
});

addEventListener('keyup', e => {
    keys.delete(tecnicos.resolve(e.key));if(e.code==='Space')pescaAnimada.hold(false);
});

addEventListener('blur', () => {keys.clear();pescaAnimada.hold(false);});
addEventListener('pointerdown', e => {sons.iniciar();if(e.target.closest?.('button:not(:disabled)'))sons.efeito('menu');});

document.querySelectorAll('[data-key]').forEach(b => {
    b.onpointerdown = e => {
        b.setPointerCapture(e.pointerId);
        if (!pescaAnimada.active() && !interfaceDV.blocked() && $('shop').hidden && !interacoes.bloqueado()) keys.add(b.dataset.key);
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => {
        keys.delete(b.dataset.key);
    };
});

// Desenha um sprite centralizado nos pés.
function draw(i, x, y, w, h) {
    if (i.complete && i.naturalWidth) {
        g.drawImage(i, Math.round(x - w / 2), Math.round(y - h), w, h);
    }
}

// Troca de região ao caminhar até uma saída. Conserva a coordenada X na ponte.
// Os efeitos de uma região não vazam para a próxima.
function chegadaSegura(saida) {
    const id=saida.destino;
    const lateral=saida.direcao==='leste'||saida.direcao==='oeste';
    // Conserva a coordenada transversal. Se a margem estiver bloqueada, procura
    // outra posição próxima da mesma entrada, jamais o spawn distante.
    const cx=Number.isFinite(saida.chegadaX)?saida.chegadaX:p.x;
    const cy=lateral?p.y:(Number.isFinite(saida.chegadaY)?saida.chegadaY:p.y);
    if (colisaoEstatica(id,cx,cy)) return {x:cx,y:cy};
    const oposta={leste:'oeste',oeste:'leste',norte:'sul',sul:'norte'}[saida.direcao];
    const portal=regioes[id].saidas.find(s=>s.destino===regiaoAtual&&s.direcao===oposta);
    for(const d of [0,8,-8,16,-16,24,-24,32,-32,40,-40,48,-48]) {
        const x=cx+(lateral?0:d),y=cy+(lateral?d:0);
        if ((!portal||faixaSaida(portal,x,y))&&colisaoEstatica(id,x,y)) return {x,y};
    }
    return null;
}
function verificarTransicao(dx,dy) {
    if (transicao || treinamento.ativo() || interacoes.bloqueado()) return false;
    for(const saida of regiao().saidas){
        if(!faixaSaida(saida,p.x,p.y))continue;
        const atravessando=saida.direcao==='leste'?dx>0&&p.x>=saida.limite:saida.direcao==='oeste'?dx<0&&p.x<=saida.limite:saida.direcao==='sul'?dy>0&&p.y>=saida.limite:dy<0&&p.y<=saida.limite;
        if(!atravessando)continue;
        const imagem=imagensRegioes[saida.destino];
        if(!imagem.complete||!imagem.naturalWidth){$('status').textContent='A próxima região ainda não carregou.';return false;}
        const chegada=chegadaSegura(saida);
        if(!chegada){$('status').textContent='Passagem bloqueada. Tente pelo centro da estrada.';return false;}
        transicao={saida,chegada,inicio:clock,trocou:false};sons.efeito('travel');$('worldPrompt').hidden=true;return true;
    }
    return false;
}

function atualizarTransicao(t) {
    if (!transicao) return false;
    const elapsed = t - transicao.inicio;
    if (!transicao.trocou && elapsed >= DURACAO_FADE) {
        treinamento.cancelar();fetchState=null;vidaCanina.cancelar();animacoes.reset();
        regiaoAtual = transicao.saida.destino;
        if(transicao.chegada)Object.assign(p,transicao.chegada);
        else {
            if(Number.isFinite(transicao.saida.chegadaX))p.x=transicao.saida.chegadaX;
            if(Number.isFinite(transicao.saida.chegadaY))p.y=transicao.saida.chegadaY;
        }
        moradia.visit(regiaoAtual);
        if(!valid(p.x,p.y))Object.assign(p,regiao().spawn);
        reposicionarCompanheiro();
        p.walkTime = 0; p.stride = 0;
        effects = [];
        ambiente.limpar(); clima.limpar();
        transicao.trocou = true;
        $('status').textContent = regiao().nome+' · Boa aventura!';
        camera.acompanhar(p, W, H, 0, true);
    }
    if (elapsed >= DURACAO_FADE * 2) {
        transicao = null;
        if (noCampo()) tecnicos.record('south');
        avancado.record('region', regiao().nome);
        save();
    }
    return true;
}

function desenharTransicao(t) {
    if (!transicao) return;
    const f = (t - transicao.inicio) / DURACAO_FADE;
    imersao.transition(g,C.width,C.height,f,regioes[transicao.saida.destino].nome,transicao.porta);
}

// Loop principal: movimento, animações e efeitos.
function frame(realTime) {
    requestAnimationFrame(frame);
    if (interfaceDV.blocked() || document.hidden) { last = null; ultimoQuadro = null; return; }
    const intervalo = qualidade === 'low' ? 1000 / 30 : 1000 / 60;
    if (ultimoQuadro !== null && realTime - ultimoQuadro < intervalo - 1.5) return;
    ultimoQuadro = realTime;
    ajustarTela();
    const elapsed = last === null ? 0 : (realTime-last)/1000;
    const dt = Math.min(elapsed,0.05);
    last = realTime;
    clock += dt * 1000;
    const t = clock;
    pescaAnimada.update(t);
    if(festivalUntil && (t>=festivalUntil || !naVila()))encerrarFestival();
    if (t - lastAutosave >= 15000 && !transicao) { save(); lastAutosave = t; }
    if(sonoCasa.ativo()) atualizarSono(t);
    else clima.atualizar(dt);
    if(!$("shop").hidden&&!npcVila.isOpen(shopVendor)){const h=npcVila.hours(shopVendor);closeShop();tecnicos.notify("Fim do expediente","Horário: "+h);}
    polimento.atualizar(dt, clima.nevando()?0:clima.intensidade());
    atualizarTransicao(t);
    const abrigado = (x, y) => emCasa() || (naVila() && lojaCenario.abrigado(x, y)) || (regiaoAtual==='residencial'&&[[128,188,384,310],[532,88,384,310],[932,188,384,310]].some(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h));
    clima.atualizarChuva(dt, W, H, regiaoAtual, abrigado);

    // Movimento do jogador.
    let dx = +(keys.has('d') || keys.has('ArrowRight')) - +(keys.has('a') || keys.has('ArrowLeft'));
    let dy = +(keys.has('s') || keys.has('ArrowDown')) - +(keys.has('w') || keys.has('ArrowUp'));
    // Movimento cardinal: a última tecla pressionada define a direção.
    if (pescaAnimada.active() || sonoCasa.ativo() || !$('shop').hidden || interacoes.bloqueado() || transicao || avancado.locked()) {
        dx = 0;
        dy = 0;
    }
    if (dx && dy) {
        const recent = [...keys].reverse().find(k => movement.includes(k));
        if (['w', 's', 'ArrowUp', 'ArrowDown'].includes(recent)) dx = 0;
        else dy = 0;
    }
    const oldX = p.x;
    const oldY = p.y;
    const correndo = keys.has('Shift') && (dx || dy);
    if (dx || dy) {
        p.dir = dy > 0 ? 0 : dy < 0 ? 3 : dx > 0 ? 1 : 2;
        const speed = correndo ? 315 : 190;
        const passos = Math.max(1, Math.ceil(speed * dt / 4));
        const vx = dx * speed * dt / passos;
        const vy = dy * speed * dt / passos;
        for (let i = 0; i < passos; i++) {
            if (vx && valid(p.x + vx, p.y, p)) p.x += vx;
            if (vy && valid(p.x, p.y + vy, p)) p.y += vy;
        }
    }
    interacoes.atualizar(p, t);
    const mudouRegiao = verificarTransicao(dx,dy);
    p.walk = !mudouRegiao && !interacoes.bloqueado() && (dx || dy) !== 0 && (p.x !== oldX || p.y !== oldY);
    p.run = Boolean(p.walk && correndo);
    if(historia.waiting()){
        const target=storyTarget();const result=historia.tick(dt,target?.region===regiaoAtual&&distance(target)<55,p.walk);
        if(result==='done')storyAdvance(historia.snapshot().stage);
        else if(result==='cancel')$('status').textContent='Yuki precisa de calma. Volte ao ponto e tente novamente.';
        else if(Number.isInteger(result))$('status').textContent='Aguarde em silêncio: '+result+' s';
    }
    avancado.tick(dt,p.walk?Math.hypot(p.x-oldX,p.y-oldY):0,p.run,t,elapsed);
    if (p.walk) {
        const deslocamento = Math.hypot(p.x-oldX,p.y-oldY);
        tutorialWalk += deslocamento;
        if (p.run) tutorialRun += deslocamento;
        let changed = false;
        if (tutorialWalk >= 35) { changed = tecnicos.record('walk'); tutorialWalk = -Infinity; }
        if (tutorialRun >= 35) { changed = tecnicos.record('run') || changed; tutorialRun = -Infinity; }
        if (changed) save();
    }
    p.walkTime = p.walk ? p.walkTime + dt * 1000 : 0;
    p.stride = p.walk ? ((p.stride || 0) + Math.hypot(p.x-oldX,p.y-oldY)) % 2016 : 0;
    camera.acompanhar(p, W, H, dt, mudouRegiao || dt === 0);

    if (noCampo()) {
        if(!treinamento.ativo()){const i=companheiros.ativo();treinamento.escolher(i===null?null:{...companheiros.ficha(i),tipo:pets[i].t});}
        const estavaTreinando=treinamento.ativo();
        const resultado = treinamento.atualizar(t, p);
        if(estavaTreinando&&!treinamento.ativo())reposicionarCompanheiro();
        if (resultado) {
            $('status').textContent = resultado.mensagem;
            if (resultado.moedas !== undefined) {
                balance += resultado.moedas;
                if(resultado.dog!==null&&resultado.dog!==undefined){companheiros.treino(resultado.dog,resultado.xp);registrarEventoCao(resultado.dog,'treino');}
                tecnicos.record('training');if(resultado.dog!==null&&resultado.dog!==undefined)gameplay.event('train');
                avancado.record('training',resultado.mensagem,resultado.moedas);
                tecnicos.complete(resultado.mensagem, "+"+resultado.moedas+" moedas", "Treinamento concluído");
                if (resultado.moedas > 0) effects.push({ x: treinamento.cao.x, y: treinamento.cao.y - 65, start: t, value: resultado.moedas });
                save();
            }
        }
    }

    npcVila.update(dt,regiaoAtual,p,(n,x,y)=>colisaoEstatica(n.region,x,y)
        && !corredorSaida(n.region,x,y,140)
        && Math.hypot(x-p.x,y-p.y)>40
        && !caesDaRegiao().some(d=>Math.hypot(x-d.x,y-d.y)<40)
        && !npcVila.visible(n.region).some(o=>o!==n&&Math.hypot(x-o.x,y-o.y)<50),
        (n,x,y)=>colisaoEstatica(n.region,x,y)&&!corredorSaida(n.region,x,y,140),t);
    const moradoresVisiveis = npcVila.visible(regiaoAtual);
    const cachorrosVisiveis = caesDaRegiao();
    const parceiro=caoAtivo();
    companheiros.tick(dt,p,clima.intensidade(),!!interacoes.pose(t)?.sentado,parceiro?abrigado(parceiro.x,parceiro.y):dentroDaLoja(),clima.nevando());
    if(parceiro&&vidaCanina.ativa(parceiro.id)&&distance(parceiro)>200)vidaCanina.cancelar();
    vidaCanina.atualizar(t,concluirTruque);
    const brincando = parceiro && !treinamento.ativo() && !transicao && fetchState?.dog === companheiros.ativo() ? atualizarBuscaBolinha(dt, t) : false;
    if(parceiro && !treinamento.ativo() && !transicao && !brincando && !vidaCanina.ativa(parceiro.id))companheiros.seguir(parceiro,p,dt,livreCompanheiro,!!interacoes.pose(t)?.sentado);
    const moradoresCasa=emCasa()?cachorrosVisiveis.filter(d=>d!==parceiro&&d.home==='casa'):[];
    for(const d of moradoresCasa)caesCasa.update(d,cachorrosVisiveis,p,t,dt,(x,y)=>colisaoEstatica('casa',x,y));
    vida.atualizar(cachorrosVisiveis.filter(d=>d!==parceiro&&!moradoresCasa.includes(d)), p, t, dt, (d,x,y)=>podePassear(d,x,y,cachorrosVisiveis), treinamento.ativo() ? treinamento.cao : null, emCasa()?0:clima.intensidade(), clima.dados().minutos/60, abrigado, clima.nevando());
    vidaVale.update(regiaoAtual,p,t,(x,y)=>colisaoEstatica(regiaoAtual,x,y)&&!corredorSaida(regiaoAtual,x,y,140));
    mundo262.update(regiaoAtual,p,dt,clima.intensidade(),clima.noite());
    const poses = new Map(cachorrosVisiveis.map(d => {
        const base=d===parceiro?companheiros.pose(d,t,dogs):moradoresCasa.includes(d)?caesCasa.pose(d,t,dogs):vida.pose(d,t,dogs,d===treinamento.cao&&treinamento.ativo());
        const pose=vidaCanina.pose(d,base,t,dogs);
        const quadro = moradoresCasa.includes(d)&&base.dormindo
            ? {...pose,img:base.img,altura:animacoes.respiracao(d,t,true),dormindo:true}
            : animacoes.dog(d,pose,t,dogs,pose.modo,dt,pose.truque);
        return [d,neveCaes.vestir(acessoriosCaes.vestir(d,quadro))];
    }));
    sensacao.wallet(balance,dt);
    sons.atualizar(p, regiaoAtual, regiao().ambiente.estrada, t, clima.nevando()?clima.intensidade()*.15:clima.intensidade(), clima.noite(), dentroDaLoja());

    if (polimento.consumirTrovao()) sons.trovao(dentroDaLoja());

    // Renderização do mapa.
    g.clearRect(0, 0, C.width, C.height);
    camera.iniciar(g);
    const map = imagensRegioes[regiaoAtual];
    if (map.complete && map.naturalWidth) {
        g.drawImage(map, 0, 0, W, H);
    } else {
        g.fillStyle = '#75b843';
        g.fillRect(0, 0, W, H);
    }

    if (emCasa()) casaVisual.fundo(g);
    else if(!estacoes.mapa(g,regiaoAtual)) vegetacao.fundo(g, regiaoAtual);
    if(regiaoAtual==='cachoeira')cachoeira.desenharRio(g,t);
    if(transicao)sensacao.doorArt(g,regiaoAtual,t);
    aguaAnimada.desenhar(g, t, regiaoAtual, W, H, clima.noite(), clima.intensidade(), (interfaceDV.settings.flashes ? polimento.brilhoRaio() : 0));
    if(!clima.nevando())polimento.pocas(g, regiaoAtual, t, clima.intensidade(), clima.noite());
    estacoes.piso(g,regiaoAtual);
    const playerImage=figurino.quadro(animacoes.player(p,t,player,runningPlayer),appearance,p.dir);
    const poseDescanso=interacoes.pose(t);
    const restImage=poseDescanso ? figurino.quadro(poseDescanso.sentado&&poseDescanso.sprite.naturalWidth
        ? poseDescanso.sprite : player[p.dir][0],appearance,p.dir) : null;
    reflexos.desenhar(g,regiaoAtual,t,[...vegetacao.reflexos(regiaoAtual),
        ...cachorrosVisiveis.map(d=>({img:poses.get(d).img,x:d.x,y:d.y,w:76,h:poses.get(d).altura})),
        {img:restImage||playerImage,x:p.x,y:p.y,w:72,h:poseDescanso?.altura||90}],polimento.umidade(),qualidade);
    if(!emCasa())reflexos.nuvens(g,t,clima.noite(),clima.intensidade(),qualidade);
    const sol = clima.sol();
    for (const arvore of vegetacao.pontos(regiaoAtual)) {
        iluminacao.projetada(g, arvore.x, arvore.y, arvore.w*.62, arvore.h, sol, clima.noite(), clima.intensidade());
        iluminacao.sombra(g,arvore.x,arvore.y,48);
    }
    if(regiaoAtual==='pradaria')deckNilo.desenhar(g);
    if(regiaoAtual==='cachoeira')cachoeira.desenharQueda(g,t,clima.noite());
    mundo262.piso(g,regiaoAtual,t);
    natureza2853.piso(g,regiaoAtual,t);
    if(regiaoAtual==='cachoeira')cachoeira.desenharPonte(g);
    moradia.render(g,t,regiaoAtual);gameplay.render(g,regiaoAtual);
    if(pescaAnimada.active())pescaAnimada.line(g,t);
    if (emCasa()) polimento.poeiraCasa(g, t, clima.noite());
    clima.rastros(g, p, regiao().ambiente.estrada, t, regiaoAtual);
    ambiente.fundo(g, t, dt, p, regiao().ambiente);
    clima.desenharImpactos(g);
    if (naVila()) lojaCenario.desenhar(g, map, t, clima.noite());

    // Brinquedo perdido: marcador e sprite são desenhados no chão.
    if (naVila() && mission && mission.stage === 'search') {
        const spot = toySpots[mission.spot];
        iluminacao.sombra(g, spot.x, spot.y, 25);
        draw(toyImage, spot.x, spot.y - 3, 34, 34);
        g.fillStyle = '#fff0a1';
        g.fillRect(spot.x - 2, spot.y - 45 - Math.round(Math.sin(t / 200) * 3), 4, 8);
    }

    if (fetchState && pets[fetchState.dog]) {
        const alvo = fetchState.target;
        if(fetchState.phase==='throw'&&alvo){const f=Math.max(0,Math.min(1,(t-fetchState.start)/350));const x=fetchState.origin.x+(alvo.x-fetchState.origin.x)*f;const y=fetchState.origin.y+(alvo.y-fetchState.origin.y)*f-Math.sin(f*Math.PI)*42;draw(toyImage,x,y,28,28);}
        if (fetchState.phase === 'go' && alvo) {
            iluminacao.sombra(g, alvo.x, alvo.y, 20);
            draw(toyImage, alvo.x, alvo.y - 1, 28, 28);
        }
    }

    for(const item of [...feira.targets(regiaoAtual),...achados.visible(regiaoAtual)]) {
        const y=item.y-2;
        iluminacao.contatoAnimal(g,item.x,item.y,12);
        draw(pickupArt[item.image],item.x,y,36,36);
        if(!avancado.photo){
            const pulse=Math.floor(t/300+item.x)%4;
            if(pulse===0){g.fillStyle='#ffe5a2';g.fillRect(item.x+10,y-34,3,9);g.fillRect(item.x+7,y-31,9,3);}
        }
    }

    // Sombras de contato no chão, antes dos sprites.
    if(emCasa()) casaVisual.sombras(g);
    for(const n of moradoresVisiveis){
        iluminacao.projetada(g,n.x,n.y,40,82,sol,clima.noite(),clima.intensidade());
        iluminacao.sombra(g,n.x,n.y,40);
    }
    for (const d of cachorrosVisiveis) {
        if (!caesCasa.onBed(d)) iluminacao.contatoAnimal(g,d.x,d.y,poses.get(d).salto);
    }
    if (!poseDescanso?.sentado && !sonoCasa.deitado()) {
        if (!dentroDaLoja()) iluminacao.projetada(g,p.x,p.y,44,90,sol,clima.noite(),clima.intensidade());
        iluminacao.sombra(g, p.x, p.y, 44);
    }

    // Árvores e personagens são ordenados pelos pés/tronco, permitindo oclusão.
    let actors = [
        ...vegetacao.atores(g, regiaoAtual, t, clima.intensidade()),
        ...propsMundo.atores(g, regiaoAtual),
        ...mundo262.atores(g,regiaoAtual),
        ...natureza2853.atores(g,regiaoAtual,t),
        ...mundo262.aves(g,regiaoAtual,t),
        ...(emCasa()?casaVisual.atores(g):[]),
        ...(sonoCasa.deitado()?[{y:536,render:()=>sonoCasa.cama(g,figurino.quadro(rostoSono,appearance,0),t)}]:[]),
        ...moradoresVisiveis.map(n => ({
            y: n.y,
            render: () => {
                const sprite = npcVila.sprite(n.id, n.dir, n.frame,n.working);
                if (!sprite) return;
                npcVila.drawSprite(g,sprite,n.x,n.y);
            }
        })),
        ...cachorrosVisiveis.map(d => ({
            y: caesCasa.onBed(d)&&emCasa()?843:d.y,
            render: () => {
                const pose = poses.get(d);
                const tremor = pose.sacudindo ? Math.round(Math.sin(t/23)*3) : 0;
                draw(pose.img, d.x+tremor, d.y - pose.salto, 76, pose.altura);
                vidaCanina.efeito(g,d,t);
                if (fetchState && fetchState.dog === pets.indexOf(d) && fetchState.phase === 'return') {
                    draw(toyImage, d.x + (d.dir === 1 ? 10 : d.dir === 2 ? -10 : 0) + tremor, d.y - pose.salto - 20, 24, 24);
                }
                if (pose.molhado > .25) {
                    g.save();g.globalAlpha = pose.molhado*.52;
                    g.fillStyle='#b8dbe7';
                    g.fillRect(Math.round(d.x-13+tremor),Math.round(d.y-pose.altura*.63),2,4);
                    g.fillRect(Math.round(d.x+18+tremor),Math.round(d.y-pose.altura*.48),2,3);g.restore();
                }
                vida.simbolo(g, d, pose, t);
            }
        })),
        {
            y: poseDescanso?.sentado ? poseDescanso.banco.base+.1 : p.y,
            render: () => {
                if (sonoCasa.deitado()) return;
                if(pescaAnimada.playerPose(g,t))return;
                if (avancado.playerPose(playerImage,p,t,draw)) return;
                if (poseDescanso) {
                    draw(restImage, p.x, p.y, 72, poseDescanso.altura);
                    return;
                }
                draw(playerImage, p.x, p.y, 72, 90);
            }
        }
    ];
    actors.sort((a, b) => a.y - b.y).forEach(a => a.render());

    npcVila.chatBubbles(g,regiaoAtual,t);
    vidaVale.render(g,regiaoAtual,t);
    storyMarker(g,t);
    if(!clima.nevando())ambiente.frente(g, t, dt);
    sensacao.world(g,regiaoAtual,t,clima.intensidade(),clima.noite(),qualidade);
    sensacao.draw(g,t);
    imersao.world(g,t,regiaoAtual);
    iluminacao.aplicar(g, t, W, H, regiao().ambiente.lampadas, emCasa()?.04:clima.noite(), emCasa()?0:clima.intensidade(), naVila() ? lojaCenario.lampadas : null, (!emCasa() && interfaceDV.settings.flashes ? polimento.brilhoRaio() : 0), naVila() ? lojaCenario.janelas : (regiao().janelas || []));
    if(!clima.nevando())polimento.insetos(g, regiaoAtual, t, clima.intensidade(), clima.noite());
    if(!clima.nevando())clima.desenharChuva(g, abrigado);
    estacoes.frente(g,regiaoAtual,t,abrigado,qualidade);
    estacoes.hud();

    if (noCampo() && (treinamento.ativo() || treinamento.perto(p))) treinamento.renderizar(g, t);

    // Mostra a ação contextual dentro do próprio mapa.
    const action = !pescaAnimada.active() && !sonoCasa.ativo() && $('shop').hidden && !transicao && !avancado.locked() && !avancado.photo ? contextualAction() : null;
    positionWorldPrompt(action);

    // Sinal discreto sobre o cachorro que aguarda uma entrega.
    avancado.worldMarkers(g,regiaoAtual,t,mission,pets,toySpots);

    // Efeitos de moedas recebidas.
    effects = effects.filter(f => t - f.start < 950);
    for (let f of effects) {
        let a = (t - f.start) / 950;
        g.globalAlpha = 1 - a;
        draw(coins[Math.floor(t / 100) % 4], f.x - 17, f.y - a * 70, 36, 36);
        g.font = 'bold 26px DogValleyPixel, monospace';
        g.lineWidth = 5;
        g.strokeStyle = '#51351a';
        g.fillStyle = '#ffe477';
        g.strokeText('+' + f.value, f.x + 5, f.y - a * 70 - 8);
        g.fillText('+' + f.value, f.x + 5, f.y - a * 70 - 8);
    }
    g.globalAlpha = 1;
    const rectsAtuais=rectsRegiao(regiaoAtual);
    avancado.hitboxes(g,rectsAtuais,p,cachorrosVisiveis,regiaoAtual==="cachoeira"?cachoeira.formas:[]);
    const story=storyTarget();
    const lar=moradia.target();
    const target=mission?{...(mission.stage==='search'?toySpots[mission.spot]:pets[mission.dog]),region:mission.stage==='search'?'vila':companheiros.ativo()===mission.dog?regiaoAtual:pets[mission.dog].home}:((lar&&(moradia.snapshot().tracking||(!naVila()&&!noCampo())))?lar:story||lar);
    const objective=target?(target.region===regiaoAtual?target:rotaRegiao(regiaoAtual,target.region)):null;
    const goal=target?(target.region===regiaoAtual?(target.goal||'Objetivo da missão'):'Rumo a '+regioes[target.region].nome):'Explore o vale';
    avancado.hud({id:regiaoAtual,p,dogs:cachorrosVisiveis,objective,rects:rectsAtuais,clock:clima.hora(),weather:clima.nevando()?(clima.neveIntensidade()>.08?'Neve':'Inverno · limpo'):clima.intensidade()>.2?'Chuva':'Tempo limpo',goal},t);
    g.restore(); // Interface HTML fica fora da transformação da câmera.
    desenharTransicao(t);
    sonoCasa.desenhar(g,C.width,C.height);
    // HUD e placas usam pixels CSS, independentemente do zoom e da proporção.
    if (telaCSS.largura && telaCSS.altura) {
        g.save();
        g.scale(C.width / telaCSS.largura, C.height / telaCSS.altura);

        interacoes.desenharPlaca(g, telaCSS.largura, telaCSS.altura);
        g.restore();
    }
}

// Carregamento independente de cada slot; mantém as coordenadas quando seguras.
const origensCaes = pets.map(d => ({ ...d }));
function carregarSlot(data = {}) {
    pescaAnimada.cancel();
    gameplay.load(data.expansion);
    sonoCasa.limpar();
    closeShop();
    encerrarFestival();
    interacoes.limpar(p, valid);
    transicao = null;
    fetchState = null;
    keys.clear(); effects = [];
    const inteiro = v => Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number(v) || 0)));
    appearance=figurino.limpar(data.appearance);
    figurino.reset();
    achados.load(data.achados);
    mundo262.reset();
    tecnicos.load(data.technical);
    historia.load(data.story);
    moradia.load(data.home);
    avancado.carregar(data.advanced);
    tutorialWalk = 0; tutorialRun = 0;
    mapOwned=data.mapOwned===true;
    balance = inteiro(data.balance); imersao.reset(balance); sensacao.reset(balance);animacoes.reset(); treats = inteiro(data.treats);
    kit = data.kit === true; ball = data.ball === true; completed = inteiro(data.completed); autoTreat = data.autoTreat !== false;
    mission = null;
    if (data.mission && Number.isInteger(data.mission.dog) && pets[data.mission.dog]
        && Number.isInteger(data.mission.spot) && toySpots[data.mission.spot]
        && ['search','return'].includes(data.mission.stage)) mission = { ...data.mission };
    treinamento.carregar(data.training);
    companheiros.carregar(data.companions);vidaCanina.carregar(data.accessories); npcVila.load(data.village);vidaVale.reset();
    pets.forEach((d,i) => { Object.assign(d, origensCaes[i]); delete d.happy; d.walk=false; });
    vida.limpar([...pets, treinamento.cao]);
    caesCasa.reset();
    pets.forEach((d,i)=>{if(companheiros.perfil(i).adotado&&companheiros.ativo()!==i)mandarParaCasa(d);});
    clima.carregar(data.world); polimento.limpar(); ambiente.limpar();
    regiaoAtual = Object.hasOwn(regioes, data.region) ? data.region : 'vila';
    const pos = data.position;
    moradia.visit(regiaoAtual);
    const seguro = regiao().spawn;
    const ponto = pos && Number.isFinite(pos.x) && Number.isFinite(pos.y) && valid(pos.x,pos.y) ? pos : seguro;
    Object.assign(p, { x:ponto.x, y:ponto.y, dir:[0,1,2,3].includes(pos?.dir)?pos.dir:0, walk:false,run:false,walkTime:0,stride:0 });
    reposicionarCompanheiro();
    camera.acompanhar(p,W,H,0,true);
    last = null; ultimoQuadro = null; lastAutosave = clock;
    $('status').textContent = `${regiao().nome} · Boa aventura!`;
    $('worldPrompt').hidden = true;
    save();
}
function aplicarOpcoes(settings) {
    qualidade=settings.quality;
    telaCSS={largura:0,altura:0};
    sons.configurar(settings);
}
function bloquearMenu(estado) {
    if(estado)pescaAnimada.cancel();
    keys.clear(); p.walk=false;p.run=false;last=null;ultimoQuadro=null;
    sons.pausar(estado);
    if (estado) { avancado.setPhoto(false); avancado.setDebug(false); }
}
$('dogsButton').onclick=()=>{if(!pescaAnimada.active()&&!sonoCasa.ativo()&&!avancado.locked()&&!transicao&&$('shop').hidden&&!interfaceDV.blocked()&&!interacoes.bloqueado()&&!treinamento.ativo())interfaceDV.dogsMenu();};
$('pauseButton').onclick=()=>{if(!pescaAnimada.active()&&!sonoCasa.ativo()&&!avancado.locked()&&!transicao && $('shop').hidden && !interfaceDV.blocked()) interfaceDV.pause();};
$('journalButton').onclick=()=>{if(!pescaAnimada.active()&&!sonoCasa.ativo()&&!avancado.locked()&&!transicao && $('shop').hidden && !interfaceDV.blocked() && !interacoes.bloqueado()) interfaceDV.journal();};
$('bagButton').onclick=()=>{if(!pescaAnimada.active()&&!sonoCasa.ativo()&&!avancado.locked()&&!transicao && $('shop').hidden && !interfaceDV.blocked() && !interacoes.bloqueado()) interfaceDV.inventory();};
addEventListener('pagehide',()=>{if(interfaceDV.active()&&!transicao) save();});
document.addEventListener('visibilitychange',()=>{
    keys.clear(); last=null; ultimoQuadro=null;
    sons.pausar(document.hidden || interfaceDV.blocked());
    if(document.hidden && interfaceDV.active() && !transicao) save();
});
avancado.init({canvas:C,player:p,clear:()=>keys.clear(),command:cmd=>{
    if(pescaAnimada.active()||interfaceDV.blocked()||!$('shop').hidden||interacoes.bloqueado()||transicao||treinamento.ativo())return;
    if(cmd==='time')clima.avancar();
    if(cmd==='rain')clima.alternarChuva();
    if(cmd==='season'){clima.proximaEstacao();ambiente.limpar();polimento.limpar();save();}
    if(cmd==='teleport'){
        const ids=Object.keys(regioes);const destino=ids[(ids.indexOf(regiaoAtual)+1)%ids.length];
        if(!imagensRegioes[destino].naturalWidth)return;
        fetchState=null;vidaCanina.cancelar();regiaoAtual=destino;moradia.visit(destino);Object.assign(p,{...regioes[destino].spawn,walk:false,run:false,walkTime:0,stride:0});
        avancado.cancelAnimation();keys.clear();effects=[];ambiente.limpar();clima.limpar();reposicionarCompanheiro();
        $('status').textContent='Modo desenvolvedor · '+regiao().nome;
        camera.acompanhar(p,W,H,0,true);save();
    }
}});
florestamento.iniciar();
mundo262.iniciarVegetacao();
natureza2853.iniciar();
estacoes.preparar();
gameplay.prepare();
$('fishWorldReel').onpointerdown=e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pescaAnimada.hold(true);};
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('fishWorldReel').addEventListener(event,()=>pescaAnimada.hold(false));
$('fishWorldCancel').onclick=()=>pescaAnimada.cancel();
interfaceDV.init({load:carregarSlot, snapshot, settings:aplicarOpcoes, pause:bloquearMenu,
    clear:()=>keys.clear(), focus:()=>C.focus({preventScroll:true}),
    dogAction,
    startFishing:()=>pescaAnimada.start(clock),
    useGood:id=>{if(achados.use(id,companheiros.ativo())){sons.efeito("happy");save();return true;}return false;},
    previewStyle:(canvas,style,dir)=>figurino.amostra(canvas,style,player[dir][dir===3?2:0],dir),
    applyStyle:style=>{appearance=figurino.limpar(style);return save();},
    trackHome:value=>{moradia.track(value);save();},
    toggleTreat:()=>{autoTreat=!autoTreat;save();},
    techEvent: id=>{tecnicos.record(id);save();},
    claimDaily: id=>{const reward=tecnicos.claim(id);if(reward){balance+=reward;avancado.record('daily','Recompensa diária',reward);tecnicos.complete('Recompensa diária','+'+reward+' moedas');save();}return reward;},
    refreshHints: updateJournal});
requestAnimationFrame(frame);

// Carrega recursos essenciais antes de liberar a tela inicial.
imersao.loading([...Object.values(imagensRegioes), ...player.flat(), ...runningPlayer.flat(), ...dogs.flat(2), ...npcVila.resources(),...natureza2853.resources(),...estacoes.recursosMapas(),...pescaAnimada.resources()]);
