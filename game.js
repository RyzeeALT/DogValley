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

function ajustarTela() {
    const rect = C.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    if (rect.width === telaCSS.largura && rect.height === telaCSS.altura) return false;
    telaCSS = { largura: rect.width, altura: rect.height };
    // Limita o custo de renderização em monitores muito largos.
    const escala = Math.min(1086 / rect.height, 3000 / rect.width);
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
const dogs = Array.from({ length: 2 }, (_, t) => Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => load(`dog_${r}_${c + t * 4}`))));
const coins = Array.from({ length: 4 }, (_, c) => load(`coin_0_${c}`));

// Carregamento do progresso. Preserva moedas da versão anterior, sem bônus de clique.
const SAVE_KEY = 'dogvalley-v08';
let saved = {};
try {
    saved = JSON.parse(localStorage.getItem(SAVE_KEY)
        || localStorage.getItem('dogvalley-v1') || '{}') || {};
} catch {}
let balance = Math.max(0, Math.floor(Number(saved.balance) || 0));
let treats = Math.max(0, Math.floor(Number(saved.treats) || 0));
let kit = saved.kit === true;
let completed = Math.max(0, Math.floor(Number(saved.completed) || 0));
treinamento.carregar(saved.training);

// Personagem e cachorros. Os dois últimos ficam fora dos cercados para facilitar o contato.
const p = { x: 724, y: 805, dir: 0, walk: false, run: false, walkTime: 0 };
const pets = [
    { x: 435, y: 757, t: 0, dir: 1, name: 'Biscoito' },
    { x: 1000, y: 750, t: 1, dir: 2, name: 'Luna' },
    { x: 245, y: 745, t: 0, dir: 0, name: 'Toby' },
    { x: 1220, y: 735, t: 1, dir: 0, name: 'Nina' }
];

// Brinquedos perdidos em pontos acessíveis da vila.
const toySpots = [
    { x: 570, y: 785, hint: 'na praça, à esquerda' },
    { x: 840, y: 775, hint: 'na praça, à direita' },
    { x: 724, y: 930, hint: 'perto da ponte' },
    { x: 1180, y: 850, hint: 'na grama, ao sudeste' }
];
const toyImage = load('toy');
let mission = null;
if (saved.mission && Number.isInteger(saved.mission.dog) && pets[saved.mission.dog]
    && Number.isInteger(saved.mission.spot) && toySpots[saved.mission.spot]
    && ['search', 'return'].includes(saved.mission.stage)) {
    mission = saved.mission;
}

// Estado do jogo
let keys = new Set();
let effects = [];
let last = null;
let clock = 0;
let transicao = null;
const DURACAO_FADE = 260;

// As colisões de cada região ficam em regioes.js.


// Cachorros ocupam espaço no chão, inclusive durante a animação de carinho.
// A caixa acompanha a posição de cada cachorro, não o salto visual.
function collidesWithDog(x, y) {
    const cachorros = naVila() ? pets : [treinamento.cao];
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
    if (x < 55 || x > W - 55 || y < 580 || y > 970 || regiao().agua(x, y)) return false;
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
function save() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ balance, treats, kit, completed, mission, training: treinamento.dados() }));
    } catch {} // O jogo continua sem armazenamento local.
    $('balance').textContent = balance;
    updateJournal();
    if (!$('shop').hidden) updateShop();
}

function updateJournal() {
    if (!mission) {
        $('questTitle').textContent = 'Um novo amigo';
        $('questText').textContent = completed
            ? `Missões concluídas: ${completed}. Ajude outro cachorro!`
            : 'Aproxime-se de um cachorro e pressione E.';
        return;
    }
    const dog = pets[mission.dog];
    $('questTitle').textContent = `O brinquedo de ${dog.name}`;
    $('questText').textContent = mission.stage === 'search'
        ? `Encontre a bolinha ${toySpots[mission.spot].hint}.`
        : `Volte até ${dog.name} e pressione E para entregar.`;
}

// Loja física. Produtos comprados têm efeitos na recompensa de missões.
const products = [
    { id: 'treat', name: 'Petisco', image: 'treat', price: 5,
        description: 'Consumido na próxima entrega. Dá +8 moedas na recompensa.' },
    { id: 'kit', name: 'Kit de brinquedos', image: 'toy', price: 25,
        description: 'Melhoria permanente. Receba +5 moedas em todas as entregas.' }
];

function nearCounter() {
    return naVila() && p.x >= 643 && p.x <= 755 && p.y >= 325 && p.y <= 445;
}

function updateShop() {
    $('shopBalance').textContent = balance;
    $('inventory').textContent = `${treats} petisco(s) · ${kit ? 'Kit adquirido' : 'Sem kit'}`;
    for (const product of products) {
        const button = $('buy-' + product.id);
        const owned = product.id === 'kit' && kit;
        button.disabled = owned || balance < product.price;
        button.textContent = owned ? 'Adquirido' : balance < product.price ? 'Sem moedas' : 'Comprar';
    }
}

function buy(product) {
    if (!nearCounter() || $('shop').hidden || balance < product.price
        || (product.id === 'kit' && kit)) return;
    balance -= product.price;
    if (product.id === 'treat') treats++;
    else kit = true;
    $('shopMessage').textContent = `${product.name} adicionado à mochila!`;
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
$('leave').onclick = closeShop;
$('reset').onclick = () => {
    if (!confirm('Reiniciar todo o progresso das aventuras?')) return;
    balance = 0;
    treats = 0;
    kit = false;
    completed = 0;
    treinamento.carregar();
    transicao = null;
    interacoes.limpar(p, valid);
    keys.clear();
    mission = null;
    save();
    $('status').textContent = 'Uma nova aventura começou!';
};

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

    prompt.textContent = action.label + ' [E]';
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
        return objeto || treinamento.acao(p);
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
        return null;
    }
    const nearby = pets.map((dog, index) => ({ index, distance: distance(dog) }))
        .filter(entry => entry.distance < 92)
        .sort((a, b) => a.distance - b.distance)[0];
    return nearby ? { type: 'start', dog: nearby.index, label: `Ajudar ${pets[nearby.index].name}` } : null;
}

function interact() {
    if (!$('shop').hidden || transicao) return;
    const action = contextualAction();
    if (!action) return;
    switch (action.type) {
        case 'sit':
        case 'stand':
        case 'sign':
        case 'closeSign':
            keys.clear();
            $('status').textContent = interacoes.executar(action, p, clock, valid);
            return;
        case 'training': {
            const mensagem = treinamento.comando(clock, p);
            if (mensagem) $('status').textContent = mensagem;
            return;
        }
        case 'shop':
            openShop();
            return;
        case 'start':
            mission = { dog: action.dog, spot: (action.dog + completed) % toySpots.length, stage: 'search' };
            $('status').textContent = 'Encontre o brinquedo perdido!';
            break;
        case 'pick':
            mission.stage = 'return';
            $('status').textContent = 'Brinquedo encontrado! Volte ao cachorro.';
            break;
        case 'deliver': {
            const dog = pets[mission.dog];
            const bonus = treats > 0 ? 8 : 0;
            const reward = 12 + (kit ? 5 : 0) + bonus;
            if (bonus) treats--;
            balance += reward;
            completed++;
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
    let k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    sons.iniciar();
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
    if (k === 'Escape') {
        if (interacoes.fechar(p, clock, valid)) { keys.clear(); return; }
        closeShop();
        if (treinamento.ativo()) {
            treinamento.cancelar();
            $('status').textContent = 'Treino cancelado.';
        }
    }
    if (k === 'e' && !e.repeat) interact();
});

addEventListener('keyup', e => {
    keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
});

addEventListener('blur', () => keys.clear());
addEventListener('pointerdown', () => sons.iniciar());

document.querySelectorAll('[data-key]').forEach(b => {
    b.onpointerdown = e => {
        b.setPointerCapture(e.pointerId);
        if ($('shop').hidden && !interacoes.bloqueado()) keys.add(b.dataset.key);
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
        treinamento.cancelar();
        regiaoAtual = transicao.saida.destino;
        p.y = transicao.saida.chegadaY;
        p.walkTime = 0;
        effects = [];
        ambiente.limpar(); clima.limpar();
        transicao.trocou = true;
        $('status').textContent = naVila() ? 'Vila Central · Bem-vindo de volta!' : 'Campo do Sul · Explore o parque!';
        camera.acompanhar(p, W, H, 0, true);
    }
    if (elapsed >= DURACAO_FADE * 2) transicao = null;
    return true;
}

function desenharTransicao(t) {
    if (!transicao) return;
    const f = (t - transicao.inicio) / DURACAO_FADE;
    g.save(); g.globalAlpha = Math.max(0, Math.min(1, f <= 1 ? f : 2 - f));
    g.fillStyle = '#17251d'; g.fillRect(0, 0, C.width, C.height); g.restore();
}

// Loop principal: movimento, animações e efeitos.
function frame(t) {
    ajustarTela();
    const dt = last === null ? 0 : Math.min((t - last) / 1000, 0.05);
    last = t;
    clock = t;
    clima.atualizar(dt);
    polimento.atualizar(dt, clima.intensidade());
    atualizarTransicao(t);
    const abrigado = (x, y) => naVila() && lojaCenario.abrigado(x, y);
    clima.atualizarChuva(dt, W, H, regiaoAtual, abrigado);

    // Movimento do jogador.
    let dx = +(keys.has('d') || keys.has('ArrowRight')) - +(keys.has('a') || keys.has('ArrowLeft'));
    let dy = +(keys.has('s') || keys.has('ArrowDown')) - +(keys.has('w') || keys.has('ArrowUp'));
    // Movimento cardinal: a última tecla pressionada define a direção.
    if (!$('shop').hidden || interacoes.bloqueado() || transicao) {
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
            if (valid(p.x + vx, p.y)) p.x += vx;
            if (valid(p.x, p.y + vy)) p.y += vy;
        }
    }
    interacoes.atualizar(p, t);
    const mudouRegiao = verificarTransicao(dy);
    const estavaCorrendo = p.run;
    p.walk = !mudouRegiao && !interacoes.bloqueado() && (dx || dy) !== 0 && (p.x !== oldX || p.y !== oldY);
    p.run = Boolean(p.walk && correndo);
    p.walkTime = p.walk ? (estavaCorrendo === p.run ? p.walkTime + dt * 1000 : 0) : 0;
    camera.acompanhar(p, W, H, dt, mudouRegiao || dt === 0);

    if (!naVila()) {
        const resultado = treinamento.atualizar(t, p);
        if (resultado) {
            $('status').textContent = resultado.mensagem;
            if (resultado.moedas !== undefined) {
                balance += resultado.moedas;
                if (resultado.moedas > 0) effects.push({ x: treinamento.cao.x, y: treinamento.cao.y - 65, start: t, value: resultado.moedas });
                save();
            }
        }
    }

    const cachorrosVisiveis = naVila() ? pets : [treinamento.cao];
    vida.atualizar(cachorrosVisiveis, p, t, dt, podePassear, treinamento.ativo() ? treinamento.cao : null, clima.intensidade());
    const poses = new Map(cachorrosVisiveis.map(d => [d, vida.pose(d, t, dogs, d === treinamento.cao && treinamento.ativo())]));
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
    aguaAnimada.desenhar(g, t, regiaoAtual, W, H, clima.noite(), clima.intensidade(), polimento.brilhoRaio());
    polimento.pocas(g, regiaoAtual, t, clima.intensidade(), clima.noite());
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
    iluminacao.aplicar(g, t, W, H, regiao().ambiente.lampadas, clima.noite(), clima.intensidade(), naVila() ? lojaCenario.lampadas : null, polimento.brilhoRaio(), naVila() ? lojaCenario.janelas : []);
    polimento.insetos(g, regiaoAtual, t, clima.intensidade(), clima.noite());
    clima.desenharChuva(g, abrigado);

    if (!naVila()) treinamento.renderizar(g, t);

    // Mostra a ação contextual dentro do próprio mapa.
    const action = $('shop').hidden && !transicao ? contextualAction() : null;
    positionWorldPrompt(action);

    // Sinal discreto sobre o cachorro que aguarda uma entrega.
    if (naVila() && mission && mission.stage === 'return') {
        const dog = pets[mission.dog];
        g.font = 'bold 23px monospace';
        g.textAlign = 'center';
        g.fillStyle = '#503622';
        g.fillRect(dog.x - 12, dog.y - 108, 24, 26);
        g.fillStyle = '#ffe18c';
        g.fillText('!', dog.x, dog.y - 88);
        g.textAlign = 'start';
    }

    // Efeitos de moedas recebidas.
    effects = effects.filter(f => t - f.start < 950);
    for (let f of effects) {
        let a = (t - f.start) / 950;
        g.globalAlpha = 1 - a;
        draw(coins[Math.floor(t / 100) % 4], f.x - 17, f.y - a * 70, 36, 36);
        g.font = 'bold 26px monospace';
        g.lineWidth = 5;
        g.strokeStyle = '#51351a';
        g.fillStyle = '#ffe477';
        g.strokeText('+' + f.value, f.x + 5, f.y - a * 70 - 8);
        g.fillText('+' + f.value, f.x + 5, f.y - a * 70 - 8);
    }
    g.globalAlpha = 1;
    g.restore(); // Interface HTML fica fora da transformação da câmera.
    desenharTransicao(t);
    // HUD e placas usam pixels CSS, independentemente do zoom e da proporção.
    if (telaCSS.largura && telaCSS.altura) {
        g.save();
        g.scale(C.width / telaCSS.largura, C.height / telaCSS.altura);
        if (!transicao) clima.hud(g, telaCSS.largura, telaCSS.altura, sons.ativo());
        interacoes.desenharPlaca(g, telaCSS.largura, telaCSS.altura);
        g.restore();
    }
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
