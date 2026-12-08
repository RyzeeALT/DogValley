// DogValley — câmera, corrida e treinamento
// Lógica do jogo e renderização no Canvas.


// Canvas e contexto de renderização
const C = document.querySelector('canvas');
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
    i.src = 'assets/' + src + '.png';
    return i;
};
const imagensRegioes = Object.fromEntries(
    Object.entries(regioes).map(([id, regiao]) => [id, load(regiao.imagem)])
);
let regiaoAtual = 'vila';
const regiao = () => regioes[regiaoAtual];
const naVila = () => regiaoAtual === 'vila';
const player = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => load(`player_${r}_${c}`)));
const runningPlayer = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => load(`run/run_${r}_${c}`)));
const dogs = Array.from({ length: 5 }, (_, t) => Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => load(`dog_${r}_${c + t * 4}`))));
const coins = Array.from({ length: 4 }, (_, c) => load(`coin_0_${c}`));

// O progresso é carregado apenas quando um slot é escolhido.
let balance = 0;
let treats = 0;
let kit = false;
let ball = false;
let completed = 0;
let autoTreat = true;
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
const DURACAO_FADE = 260;

// As colisões de cada região ficam em regioes.js.
function caoAtivo(){const i=companheiros.ativo();return i===null?null:pets[i];}
function caesDaRegiao(){
    const ativo=caoAtivo();
    const presentes=pets.filter(d=>d!==ativo && d.home===regiaoAtual);
    if(!naVila())presentes.push(treinamento.cao);
    if(ativo && treinamento.participante()===null)presentes.push(ativo);
    return presentes;
}
// O companheiro não bloqueia o jogador: evita aprisionar os dois em pontes e portas.
function livreCompanheiro(x,y){
    return x>26 && x<W-26 && y>25 && y<H-15 && !regiao().agua(x,y)
        && !(naVila() && lojaCenario.colide(x,y))
        && !caesDaRegiao().some(d=>d!==caoAtivo() && Math.hypot(x-d.x,y-d.y)<42)
        && !vegetacao.colisoes(regiaoAtual,regiao().colisoes).some(([a,b,w,h])=>x>a-12&&x<a+w+12&&y>b-10&&y<b+h+8);
}
function reposicionarCompanheiro(){const d=caoAtivo();if(d)companheiros.posicionar(d,p,livreCompanheiro);}
function dogAction(i,acao){
    if(!Number.isInteger(i)||!pets[i])return 'Escolha um cachorro.';
    const d=pets[i], f=companheiros.ficha(i), ativo=companheiros.ativo();
    const perto=(d.home===regiaoAtual||ativo===i)&&distance(d)<130;
    if(acao==='favorito'){if(!companheiros.favorito(i))return 'Adote primeiro.';save();return 'Preferência atualizada.';}
    if(acao.startsWith('equipar:')){const a=acao.split(':')[1];if(a!=='nenhum'&&!vidaCanina.tem(a))return 'Compre o acessório no Pet Shop.';if(!companheiros.equipar(i,a==='nenhum'?null:a))return 'Adote primeiro.';save();return 'Acessório atualizado.';}
    if(treinamento.ativo())return 'Termine o treinamento primeiro.';
    if(acao==='seguir'||acao==='dispensar'){
        fetchState=null;vidaCanina.cancelar();
        if(!f.adotado)return 'Adote o cachorro primeiro.';
        if(acao==='seguir'&&ativo!==i&&!perto)return 'Encontre esse amigo na região onde vive para levá-lo junto.';
        if(acao==='dispensar'&&ativo!==i)return 'Este cachorro já está em sua região.';
        if((ativo!==null&&ativo!==i)||acao==='dispensar'){
            const anterior=pets[ativo];if(anterior){Object.assign(anterior,origensCaes[ativo]);vida.limpar([anterior]);}
        }
        companheiros.selecionar(acao==='seguir'?i:null);reposicionarCompanheiro();save();
        return acao==='seguir'?`${d.name} está acompanhando você!`:`${d.name} voltou para sua região.`;
    }
    if(!perto)return 'Aproxime-se deste cachorro primeiro.';
    if(acao==='adotar'){
        if(mission?.dog===i)return 'Devolva o brinquedo antes de adotar.';
        if(!companheiros.adotar(i))return 'São necessários 50 pontos de amizade.';
        if(ativo===null){companheiros.selecionar(i);reposicionarCompanheiro();}
        tecnicos.notify('Novo amigo!',`${d.name} foi adotado.`);avancado.record('adoption',d.name);save();return `${d.name} agora faz parte da sua aventura!`;
    }
    if(['cavar','farejar','sentar','pata'].includes(acao)){
        if(!f.adotado||ativo!==i)return 'Leve este amigo junto primeiro.';
        if(fetchState||f.truque>0)return 'Aguarde um pouco antes de outro comando.';
        if(['cavar','farejar'].includes(acao)&&(dentroDaLoja()||regiao().ambiente.estrada(d.x,d.y)))return 'Procure um trecho de grama.';
        if(f.energia<5)return 'Seu amigo precisa descansar.';
        if(!vidaCanina.iniciar(i,acao,clock))return 'Seu amigo já está ocupado.';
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
    registrarEventoCao(i,a.tipo);avancado.record('care',`${d.name} · ${a.tipo}`,recompensa);$('status').textContent=recompensa?`${d.name} encontrou ${recompensa} moedas!`:`${d.name} aprendeu mais um pouco!`;companheiros.reiniciarCaminho();save();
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
function collidesWithDog(x, y) {
    const cachorros = caesDaRegiao().filter(d=>d!==caoAtivo());
    return cachorros.some(dog => {
        const halfWidth = dog.dir === 1 || dog.dir === 2 ? 32 : 26;
        const top = dog.y - 35;
        const bottom = dog.y + 4;
        return x + 12 > dog.x - halfWidth
            && x - 12 < dog.x + halfWidth
            && y + 8 > top
            && y - 10 < bottom;
    });
}

// Verifica se uma posição é acessível.
function valid(x, y) {
    return x > 26 && x < W - 26 && y > 25 && y < H - 15
        && !regiao().agua(x, y)
        && !collidesWithDog(x, y)
        && !(naVila() && lojaCenario.colide(x, y))
        && !vegetacao.colisoes(regiaoAtual, regiao().colisoes).some(([a, b, w, h]) =>
            x > a - 12 && x < a + w + 12 && y > b - 10 && y < b + h + 8
        );
}

// Cães respeitam obstáculos, o jogador e os outros cães; não entram na ponte.
function podePassear(cao, x, y, caes) {
    if (x < 55 || x > W - 55 || y < (naVila()?580:150) || y > 970 || regiao().agua(x, y)) return false;
    if (vegetacao.colisoes(regiaoAtual, regiao().colisoes).some(([a,b,w,h]) =>
        x > a - 34 && x < a + w + 34 && y > b - 18 && y < b + h + 36)) return false;
    if (Math.hypot(x - p.x, y - p.y) < 110) return false;
    if (caes.some(outro => outro !== cao && Math.hypot(x - outro.x, y - outro.y) < 82)) return false;
    if (toySpots.some(spot => Math.hypot(x - spot.x, y - spot.y) < 48)) return false;
    return true;
}

function dentroDaLoja() {
    return naVila() && p.x > 390 && p.x < 1050 && p.y > 305 && p.y < 490;
}

// Salva o progresso e atualiza o diário de aventura.
function snapshot() {
    return { balance, treats, kit, ball, accessories:vidaCanina.snapshot(), completed, mission, autoTreat,
        training: treinamento.dados(), companions:companheiros.snapshot(), region: regiaoAtual,
        position: { ...interacoes.posicaoSegura(p, valid), dir: p.dir }, world: clima.dados(), technical: tecnicos.snapshot(), advanced: avancado.snapshot() };
}

function save() {
    if (interfaceDV.active()) {
        tecnicos.rollover();
        tecnicos.evaluate(snapshot());
        interfaceDV.save(snapshot());
    }
    $('balance').textContent = balance;
    updateJournal();
    if (!$('shop').hidden) updateShop();
}

function updateJournal() {
    if (!mission) {
        $('questTitle').textContent = 'Um novo amigo';
        $('questText').textContent = completed
            ? `Missões concluídas: ${completed}. Ajude outro cachorro!`
            : `Aproxime-se de um cachorro e pressione ${tecnicos.hint('e')}.`;
        return;
    }
    const dog = pets[mission.dog];
    $('questTitle').textContent = `O brinquedo de ${dog.name}`;
    $('questText').textContent = mission.stage === 'search'
        ? `Encontre a bolinha ${toySpots[mission.spot].hint}.`
        : `Volte até ${dog.name} e pressione ${tecnicos.hint('e')} para entregar.`;
}

// Loja física. Produtos comprados têm efeitos na recompensa de missões.
const products = [
    { id: 'treat', name: 'Petisco', image: 'treat', price: 5,
        description: 'Alimenta seu cachorro (+35 saciedade) ou dá +8 moedas na próxima entrega.' },
    { id: 'kit', name: 'Kit de brinquedos', image: 'toy', price: 25,
        description: 'Melhoria permanente. Receba +5 moedas em todas as entregas.' },
    { id: 'ball', name: 'Bolinha', image: 'toy', price: 35,
        description: 'Item permanente. Libera a brincadeira de buscar bolinha com o companheiro ativo.' },
    ...dogAccessories.map(a=>({...a,image:a.id,description:'Acessório visual reutilizável. Equipe em Meus cães.'}))
];

function nearCounter() {
    return naVila() && p.x >= 643 && p.x <= 755 && p.y >= 325 && p.y <= 445;
}

function updateShop() {
    $('shopBalance').textContent = balance;
    $('inventory').textContent = `${treats} petisco(s) · ${kit ? 'Kit adquirido' : 'Sem kit'} · ${ball ? 'Bolinha adquirida' : 'Sem bolinha'}`;
    for (const product of products) {
        const button = $('buy-' + product.id);
        const owned = (product.id === 'kit' && kit) || (product.id === 'ball' && ball) || vidaCanina.tem(product.id);
        button.disabled = owned || balance < product.price;
        button.textContent = owned ? 'Adquirido' : balance < product.price ? 'Sem moedas' : 'Comprar';
    }
}

function buy(product) {
    if (!nearCounter() || $('shop').hidden || balance < product.price
        || (product.id === 'kit' && kit) || (product.id === 'ball' && ball) || vidaCanina.tem(product.id)) return;
    balance -= product.price;
    if (product.id === 'treat') treats++;
    else if (product.id === 'kit') kit = true;
    else if(product.id==='ball') ball = true;
    else vidaCanina.comprar(product.id);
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
        <div class="product-art"><img src="assets/${product.image}.png" alt=""></div>
        <h4>${product.name}</h4>
        <p>${product.description}</p>
        <div class="price"><img src="assets/coin_0_0.png" alt="">${product.price} moedas</div>
        <button id="buy-${product.id}">Comprar</button>`;
    $('catalog').append(card);
    $('buy-' + product.id).onclick = () => buy(product);
}

function openShop() {
    if (!nearCounter() || !$('shop').hidden) return;
    $('shop').hidden = false;
    $('worldPrompt').hidden = true;
    keys.clear();
    $('shopMessage').textContent = 'Escolha um item para sua aventura.';
    updateShop();
    $('close').focus();
}

function closeShop() {
    if ($('shop').hidden) return;
    $('shop').hidden = true;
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

    const texto = action.label + ' [' + tecnicos.hint('e') + ']';
    if (prompt.textContent !== texto) prompt.textContent = texto;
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

function contextualAction() {
    const objeto = interacoes.acao(p, regiaoAtual);
    if (interacoes.bloqueado()) return objeto;
    if (!naVila()) {
        if (treinamento.ativo()) return treinamento.acao(p);
        const i=companheiros.ativo();
        return objeto || treinamento.acao(p) || cachorroProximo();
    }
    if (objeto) return objeto;
    if (nearCounter()) return { type: 'shop', label: 'Abrir Pet Shop' };
    if (mission) {
        const dog = pets[mission.dog];
        if (mission.stage === 'search' && distance(toySpots[mission.spot]) < 48) {
            return { type: 'pick', label: 'Pegar brinquedo' };
        }
        if (mission.stage === 'return' && distance(dog) < 92) {
            return { type: 'deliver', label: `Entregar a ${dog.name}` };
        }
        const i=companheiros.ativo();
        return i!==null&&distance(pets[i])<105?{type:'dogCare',dog:i,anchor:pets[i],label:'Cuidar de '+pets[i].name}:null;
    }
    return cachorroProximo();
}
function cachorroProximo(){
    const nearby = pets.map((dog, index) => ({ index, distance: caesDaRegiao().includes(dog)?distance(dog):Infinity }))
        .filter(entry => entry.distance < 92)
        .sort((a, b) => a.distance - b.distance)[0];
    return nearby ? { type: companheiros.perfil(nearby.index).adotado?'dogCare':'start', dog: nearby.index, anchor:pets[nearby.index], label: `Conversar com ${pets[nearby.index].name}` } : null;
}

function interact() {
    if (interfaceDV.blocked() || !$('shop').hidden || transicao || avancado.locked() || avancado.photo) return;
    const action = contextualAction();
    if (!action) return;
    switch (action.type) {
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
        case 'shop':
            interfaceDV.talk({ name: 'Lojista', portrait: 'assets/loja/lojista_0_0.png',
                text: 'Bem-vindo ao Pet Shop! Temos algumas coisas úteis para seus amigos. O que você procura?',
                choices: [{ label: 'Ver produtos', action: openShop },
                    { label: 'Até mais!' }] });
            return;
        case 'start':
        case 'dogCare': {
            const i=action.dog,dog=pets[i];if(companheiros.conhecer(i))save();const f=companheiros.ficha(i);
            const choices=[];
            if(!mission&&naVila())choices.push({label:'Procurar brinquedo',action:()=>{
                mission={dog:i,spot:(i+completed)%toySpots.length,stage:'search'};
                $('status').textContent='Encontre o brinquedo perdido!';save();
            }});
            if(f.carinho<=0)choices.push({label:'Fazer carinho',action:()=>{$('status').textContent=dogAction(i,'carinho');}});
            if(!f.adotado&&f.amizade>=companheiros.limite&&mission?.dog!==i)choices.push({label:'Adotar '+dog.name,action:()=>{$('status').textContent=dogAction(i,'adotar');}});
            if(f.adotado)choices.push({label:'Cuidados e companhia',action:()=>interfaceDV.dogsMenu('game',i)});
            choices.push({label:'Até mais!'});
            interfaceDV.talk({name:dog.name,portrait:`assets/dog_0_${dog.t*4}.png`,text:`${f.raca} · ${f.personalidade} · Amizade ${Math.floor(f.amizade)}/100. ${f.adotado?'Seu amigo está feliz em ver você.':'Ajude e faça carinho para conquistar sua confiança (50 para adotar).'}`,choices});
            return;
        }
        case 'pick':
            avancado.animate('pick', {...toySpots[mission.spot]}, clock);
            keys.clear();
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
            avancado.animate('deliver', {...dog}, clock);
            keys.clear();
            tecnicos.notify('Missão concluída', `+${reward} moedas · +25 amizade`);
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

// Controles de teclado e toque.
const movement = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'];

addEventListener('keydown', e => {
    const k = tecnicos.resolve(e.key);
    sons.iniciar();
    if (interfaceDV.key(e)) return;
    if ($('shop').hidden && !interacoes.bloqueado() && !transicao && !treinamento.ativo() && avancado.key(e)) { e.preventDefault(); return; }
    if (avancado.photo && ['i','j','c','e','Escape'].includes(k)) { e.preventDefault();return; }
    if (!e.repeat && k === 'i' && $('shop').hidden && !interacoes.bloqueado() && !transicao) { e.preventDefault(); interfaceDV.inventory(); return; }
    if (!e.repeat && k === 'c' && $('shop').hidden && !interacoes.bloqueado() && !transicao && !treinamento.ativo()) { e.preventDefault(); interfaceDV.dogsMenu(); return; }
    if (!e.repeat && k === 'j' && $('shop').hidden && !interacoes.bloqueado() && !transicao) { e.preventDefault(); interfaceDV.journal(); return; }
    if (k === 'e' || k === 'Shift') e.preventDefault();
    if (!e.repeat && k === 'm') { sons.alternar(); return; }
    if ($('shop').hidden && !e.repeat && k === 't') { clima.avancar(); return; }
    if ($('shop').hidden && !e.repeat && k === 'r') { clima.alternarChuva(); return; }
    if (movement.includes(k)) {
        e.preventDefault();
        if ($('shop').hidden && !interacoes.bloqueado() && !e.repeat) {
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
    keys.delete(tecnicos.resolve(e.key));
});

addEventListener('blur', () => keys.clear());
addEventListener('pointerdown', () => sons.iniciar());

document.querySelectorAll('[data-key]').forEach(b => {
    b.onpointerdown = e => {
        b.setPointerCapture(e.pointerId);
        if (!interfaceDV.blocked() && $('shop').hidden && !interacoes.bloqueado()) keys.add(b.dataset.key);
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
function verificarTransicao(dy) {
    if (transicao) return false;
    for (const saida of regiao().saidas) {
        if (p.x < saida.xMin || p.x > saida.xMax) continue;
        const atravessando = saida.direcao === 'sul'
            ? dy > 0 && p.y >= saida.limite
            : dy < 0 && p.y <= saida.limite;
        if (!atravessando) continue;
        const imagem = imagensRegioes[saida.destino];
        if (!imagem.complete || !imagem.naturalWidth) {
            $('status').textContent = 'A próxima região ainda não carregou.';
            return false;
        }
        transicao = { saida, inicio: clock, trocou: false };
        $('worldPrompt').hidden = true;
        return true;
    }
    return false;
}

function atualizarTransicao(t) {
    if (!transicao) return false;
    const elapsed = t - transicao.inicio;
    if (!transicao.trocou && elapsed >= DURACAO_FADE) {
        treinamento.cancelar();fetchState=null;vidaCanina.cancelar();
        regiaoAtual = transicao.saida.destino;
        $('regionLabel').textContent = regiao().nome + ' · Aventura';
        p.y = transicao.saida.chegadaY;
        reposicionarCompanheiro();
        p.walkTime = 0;
        effects = [];
        ambiente.limpar(); clima.limpar();
        transicao.trocou = true;
        $('status').textContent = naVila() ? 'Vila Central · Bem-vindo de volta!' : 'Campo do Sul · Explore o parque!';
        camera.acompanhar(p, W, H, 0, true);
    }
    if (elapsed >= DURACAO_FADE * 2) {
        transicao = null;
        if (!naVila()) tecnicos.record('south');
        avancado.record('region', regiao().nome);
        save();
    }
    return true;
}

function desenharTransicao(t) {
    if (!transicao) return;
    const f = (t - transicao.inicio) / DURACAO_FADE;
    g.save(); g.globalAlpha = Math.max(0, Math.min(1, f <= 1 ? f : 2 - f));
    g.fillStyle = '#17251d'; g.fillRect(0, 0, C.width, C.height); g.restore();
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
    if (t - lastAutosave >= 15000 && !transicao) { save(); lastAutosave = t; }
    clima.atualizar(dt);
    polimento.atualizar(dt, clima.intensidade());
    atualizarTransicao(t);
    const abrigado = (x, y) => naVila() && lojaCenario.abrigado(x, y);
    clima.atualizarChuva(dt, W, H, regiaoAtual, abrigado);

    // Movimento do jogador.
    let dx = +(keys.has('d') || keys.has('ArrowRight')) - +(keys.has('a') || keys.has('ArrowLeft'));
    let dy = +(keys.has('s') || keys.has('ArrowDown')) - +(keys.has('w') || keys.has('ArrowUp'));
    // Movimento cardinal: a última tecla pressionada define a direção.
    if (!$('shop').hidden || interacoes.bloqueado() || transicao || avancado.locked()) {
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
            if (vx && valid(p.x + vx, p.y)) p.x += vx;
            if (vy && valid(p.x, p.y + vy)) p.y += vy;
        }
    }
    interacoes.atualizar(p, t);
    const mudouRegiao = verificarTransicao(dy);
    const estavaCorrendo = p.run;
    p.walk = !mudouRegiao && !interacoes.bloqueado() && (dx || dy) !== 0 && (p.x !== oldX || p.y !== oldY);
    p.run = Boolean(p.walk && correndo);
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
    p.walkTime = p.walk ? (estavaCorrendo === p.run ? p.walkTime + dt * 1000 : 0) : 0;
    camera.acompanhar(p, W, H, dt, mudouRegiao || dt === 0);

    if (!naVila()) {
        if(!treinamento.ativo()){const i=companheiros.ativo();treinamento.escolher(i===null?null:{...companheiros.ficha(i),tipo:pets[i].t});}
        const estavaTreinando=treinamento.ativo();
        const resultado = treinamento.atualizar(t, p);
        if(estavaTreinando&&!treinamento.ativo())reposicionarCompanheiro();
        if (resultado) {
            $('status').textContent = resultado.mensagem;
            if (resultado.moedas !== undefined) {
                balance += resultado.moedas;
                if(resultado.dog!==null&&resultado.dog!==undefined){companheiros.treino(resultado.dog,resultado.xp);registrarEventoCao(resultado.dog,'treino');}
                tecnicos.record('training');
                avancado.record('training',resultado.mensagem,resultado.moedas);
                tecnicos.notify('Treinamento concluído', resultado.mensagem);
                if (resultado.moedas > 0) effects.push({ x: treinamento.cao.x, y: treinamento.cao.y - 65, start: t, value: resultado.moedas });
                save();
            }
        }
    }

    const cachorrosVisiveis = caesDaRegiao();
    const parceiro=caoAtivo();
    companheiros.tick(dt,p,clima.intensidade(),!!interacoes.pose(t)?.sentado,dentroDaLoja());
    if(parceiro&&vidaCanina.ativa(parceiro.id)&&distance(parceiro)>200)vidaCanina.cancelar();
    vidaCanina.atualizar(t,concluirTruque);
    const brincando = parceiro && !treinamento.ativo() && !transicao && fetchState?.dog === companheiros.ativo() ? atualizarBuscaBolinha(dt, t) : false;
    if(parceiro && !treinamento.ativo() && !transicao && !brincando && !vidaCanina.ativa(parceiro.id))companheiros.seguir(parceiro,p,dt,livreCompanheiro,!!interacoes.pose(t)?.sentado);
    vida.atualizar(cachorrosVisiveis.filter(d=>d!==parceiro), p, t, dt, (d,x,y)=>podePassear(d,x,y,cachorrosVisiveis), treinamento.ativo() ? treinamento.cao : null, clima.intensidade());
    const poses = new Map(cachorrosVisiveis.map(d => {const pose=d===parceiro?companheiros.pose(d,t,dogs):vida.pose(d,t,dogs,d===treinamento.cao&&treinamento.ativo());if(d===parceiro&&brincando&&d.walk)pose.img=dogs[d.t][d.dir][Math.floor(t/100)%4];return [d,vidaCanina.pose(d,pose,t,dogs)];}));
    sons.atualizar(p, regiaoAtual, regiao().ambiente.estrada, t, clima.intensidade(), clima.noite(), dentroDaLoja());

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

    vegetacao.fundo(g, regiaoAtual);
    aguaAnimada.desenhar(g, t, regiaoAtual, W, H, clima.noite(), clima.intensidade(), (interfaceDV.settings.flashes ? polimento.brilhoRaio() : 0));
    polimento.pocas(g, regiaoAtual, t, clima.intensidade(), clima.noite());
    const playerIndex = p.walk ? Math.floor(p.walkTime / (p.run ? 85 : 145)) % 4 : [0,0,0,2][p.dir];
    const playerImage = p.run && runningPlayer[p.dir][playerIndex].naturalWidth ? runningPlayer[p.dir][playerIndex] : player[p.dir][playerIndex];
    const poseBanco = interacoes.pose(t);
    reflexos.desenhar(g,regiaoAtual,t,[...vegetacao.reflexos(regiaoAtual),
        ...cachorrosVisiveis.map(d=>({img:poses.get(d).img,x:d.x,y:d.y,w:76,h:poses.get(d).altura})),
        {img:poseBanco?.sentado?poseBanco.sprite:playerImage,x:p.x,y:p.y,w:72,h:poseBanco?.altura||90}],polimento.umidade(),qualidade);
    reflexos.nuvens(g,t,clima.noite(),clima.intensidade(),qualidade);
    const sol = clima.sol();
    for (const arvore of vegetacao.pontos(regiaoAtual)) {
        iluminacao.projetada(g, arvore.x, arvore.y, arvore.w*.55, arvore.h, sol, clima.noite(), clima.intensidade());
    }
    clima.rastros(g, p, regiao().ambiente.estrada, t);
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

    // Sombras de contato no chão, antes dos sprites.
    for (const d of cachorrosVisiveis) {
        iluminacao.projetada(g,d.x,d.y,52,60,sol,clima.noite(),clima.intensidade());
        iluminacao.sombra(g, d.x, d.y, 52, poses.get(d).salto);
    }
    const poseDescanso = interacoes.pose(t);
    if (!poseDescanso?.sentado) {
        if (!dentroDaLoja()) iluminacao.projetada(g,p.x,p.y,44,90,sol,clima.noite(),clima.intensidade());
        iluminacao.sombra(g, p.x, p.y, 44);
    }

    // Árvores e personagens são ordenados pelos pés/tronco, permitindo oclusão.
    let actors = [
        ...vegetacao.atores(g, regiaoAtual, t, clima.intensidade()),
        ...cachorrosVisiveis.map(d => ({
            y: d.y,
            render: () => {
                const pose = poses.get(d);
                const tremor = pose.sacudindo ? Math.round(Math.sin(t/23)*3) : 0;
                draw(pose.img, d.x+tremor, d.y - pose.salto, 76, pose.altura);
                vidaCanina.enfeite(g,d,pose,tremor);vidaCanina.efeito(g,d,t);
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
            y: p.y,
            render: () => {
                if (avancado.playerPose(g,playerImage,p,t,draw,toyImage)) return;
                if (poseDescanso) {
                    const sprite = poseDescanso.sentado && poseDescanso.sprite.naturalWidth ? poseDescanso.sprite : player[0][0];
                    draw(sprite, p.x, p.y, 72, poseDescanso.altura);
                    return;
                }
                const indice = p.walk ? Math.floor(p.walkTime / (p.run ? 85 : 145)) % 4 : [0, 0, 0, 2][p.dir];
                const sprite = p.run && runningPlayer[p.dir][indice].naturalWidth
                    ? runningPlayer[p.dir][indice] : player[p.dir][indice];
                draw(sprite, p.x, p.y, 72, p.walk ? 90 : 90 + Math.round(Math.sin(t / 520) * 2));
            }
        }
    ];
    actors.sort((a, b) => a.y - b.y).forEach(a => a.render());

    ambiente.frente(g, t, dt);
    iluminacao.aplicar(g, t, W, H, regiao().ambiente.lampadas, clima.noite(), clima.intensidade(), naVila() ? lojaCenario.lampadas : null, (interfaceDV.settings.flashes ? polimento.brilhoRaio() : 0), naVila() ? lojaCenario.janelas : []);
    polimento.insetos(g, regiaoAtual, t, clima.intensidade(), clima.noite());
    clima.desenharChuva(g, abrigado);

    if (!naVila()) treinamento.renderizar(g, t);

    // Mostra a ação contextual dentro do próprio mapa.
    const action = $('shop').hidden && !transicao && !avancado.locked() && !avancado.photo ? contextualAction() : null;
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
    const rectsAtuais=vegetacao.colisoes(regiaoAtual,regiao().colisoes);
    avancado.hitboxes(g,rectsAtuais,p,cachorrosVisiveis);
    const objective=mission?(naVila()?(mission.stage==='search'?toySpots[mission.spot]:pets[mission.dog]):{x:724,y:30}):null;
    avancado.hud({id:regiaoAtual,p,dogs:cachorrosVisiveis,objective,rects:rectsAtuais,clock:clima.hora(),weather:clima.intensidade()>.2?'Chuva':'Tempo limpo',goal:mission?(naVila()?(mission.stage==='search'?'Objetivo: brinquedo':'Objetivo: entrega'):'Objetivo: voltar à vila'):'Roxo: você · azul: ponte'},t);
    g.restore(); // Interface HTML fica fora da transformação da câmera.
    desenharTransicao(t);
    // HUD e placas usam pixels CSS, independentemente do zoom e da proporção.
    if (telaCSS.largura && telaCSS.altura) {
        g.save();
        g.scale(C.width / telaCSS.largura, C.height / telaCSS.altura);
        if (!transicao && !avancado.photo) clima.hud(g, telaCSS.largura, telaCSS.altura, sons.ativo());
        interacoes.desenharPlaca(g, telaCSS.largura, telaCSS.altura);
        g.restore();
    }
}

// Carregamento independente de cada slot; mantém as coordenadas quando seguras.
const origensCaes = pets.map(d => ({ ...d }));
function carregarSlot(data = {}) {
    closeShop();
    interacoes.limpar(p, valid);
    transicao = null;
    fetchState = null;
    keys.clear(); effects = [];
    const inteiro = v => Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number(v) || 0)));
    tecnicos.load(data.technical);
    avancado.carregar(data.advanced);
    tutorialWalk = 0; tutorialRun = 0;
    balance = inteiro(data.balance); treats = inteiro(data.treats);
    kit = data.kit === true; ball = data.ball === true; completed = inteiro(data.completed); autoTreat = data.autoTreat !== false;
    mission = null;
    if (data.mission && Number.isInteger(data.mission.dog) && pets[data.mission.dog]
        && Number.isInteger(data.mission.spot) && toySpots[data.mission.spot]
        && ['search','return'].includes(data.mission.stage)) mission = { ...data.mission };
    treinamento.carregar(data.training);
    companheiros.carregar(data.companions);vidaCanina.carregar(data.accessories);
    pets.forEach((d,i) => { Object.assign(d, origensCaes[i]); delete d.happy; d.walk=false; });
    vida.limpar([...pets, treinamento.cao]);
    clima.carregar(data.world); polimento.limpar(); ambiente.limpar();
    regiaoAtual = Object.hasOwn(regioes, data.region) ? data.region : 'vila';
    $('regionLabel').textContent = regiao().nome + ' · Aventura';
    const pos = data.position;
    const seguro = regiaoAtual === 'vila' ? { x:724,y:805 } : { x:724,y:95 };
    const ponto = pos && Number.isFinite(pos.x) && Number.isFinite(pos.y) && valid(pos.x,pos.y) ? pos : seguro;
    Object.assign(p, { x:ponto.x, y:ponto.y, dir:[0,1,2,3].includes(pos?.dir)?pos.dir:0, walk:false,run:false,walkTime:0 });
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
    keys.clear(); p.walk=false;p.run=false;last=null;ultimoQuadro=null;
    sons.pausar(estado);
    if (estado) { avancado.setPhoto(false); avancado.setDebug(false); }
}
$('dogsButton').onclick=()=>{if(!transicao&&$('shop').hidden&&!interfaceDV.blocked()&&!interacoes.bloqueado()&&!treinamento.ativo())interfaceDV.dogsMenu();};
$('pauseButton').onclick=()=>{if(!transicao && $('shop').hidden && !interfaceDV.blocked()) interfaceDV.pause();};
$('journalButton').onclick=()=>{if(!transicao && $('shop').hidden && !interfaceDV.blocked() && !interacoes.bloqueado()) interfaceDV.journal();};
$('bagButton').onclick=()=>{if(!transicao && $('shop').hidden && !interfaceDV.blocked() && !interacoes.bloqueado()) interfaceDV.inventory();};
addEventListener('pagehide',()=>{if(interfaceDV.active()&&!transicao) save();});
document.addEventListener('visibilitychange',()=>{
    keys.clear(); last=null; ultimoQuadro=null;
    sons.pausar(document.hidden || interfaceDV.blocked());
    if(document.hidden && interfaceDV.active() && !transicao) save();
});
avancado.init({canvas:C,player:p,clear:()=>keys.clear(),command:cmd=>{
    if(interfaceDV.blocked()||!$('shop').hidden||interacoes.bloqueado()||transicao||treinamento.ativo())return;
    if(cmd==='time')clima.avancar();
    if(cmd==='rain')clima.alternarChuva();
    if(cmd==='teleport'){
        const destino=naVila()?'campoSul':'vila';
        if(!imagensRegioes[destino].naturalWidth)return;
        fetchState=null;vidaCanina.cancelar();regiaoAtual=destino;Object.assign(p,{x:724,y:destino==='vila'?805:165,walk:false,run:false,walkTime:0});
        avancado.cancelAnimation();keys.clear();effects=[];ambiente.limpar();clima.limpar();reposicionarCompanheiro();
        $('regionLabel').textContent=regiao().nome+' · Aventura';
        $('status').textContent='Modo desenvolvedor · '+regiao().nome;
        camera.acompanhar(p,W,H,0,true);save();
    }
}});
interfaceDV.init({load:carregarSlot, snapshot, settings:aplicarOpcoes, pause:bloquearMenu,
    clear:()=>keys.clear(), focus:()=>C.focus({preventScroll:true}),
    dogAction,
    toggleTreat:()=>{autoTreat=!autoTreat;save();},
    techEvent: id=>{tecnicos.record(id);save();},
    claimDaily: id=>{const reward=tecnicos.claim(id);if(reward){balance+=reward;avancado.record('daily','Recompensa diária',reward);tecnicos.notify('Missão diária', `+${reward} moedas`);save();}return reward;},
    refreshHints: updateJournal});
requestAnimationFrame(frame);
