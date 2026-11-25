// DogValley — Protótipo 0.7
// Lógica do jogo e renderização no Canvas.


// Canvas e contexto de renderização
const C = document.querySelector('canvas');
const g = C.getContext('2d');
g.imageSmoothingEnabled = false;
const W = C.width;
const H = C.height;
const $ = id => document.getElementById(id);

// Carregamento dos recursos gráficos
const load = src => {
    const i = new Image();
    i.src = 'assets/' + src + '.png';
    return i;
};
const map = load('map');
const player = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => load(`player_${r}_${c}`)));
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

// Personagem e cachorros. Os dois últimos ficam fora dos cercados para facilitar o contato.
const p = { x: 724, y: 805, dir: 0, walk: false, walkTime: 0 };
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

// Áreas de colisão do mapa
const rects = [
    // Pet Shop: paredes, entrada livre e móveis (coordenadas do mapa).
    [350, 35, 730, 270],  // Fachada e prateleiras ao fundo
    [380, 305, 35, 245], // Parede esquerda
    [1020, 305, 45, 245], // Parede direita
    [390, 490, 270, 60], // Parede frontal esquerda
    [770, 490, 280, 60], // Parede frontal direita
    [435, 355, 195, 65], // Balcão de atendimento
    [430, 432, 180, 60], // Vitrine esquerda
    [795, 350, 95, 82], // Mesa de acessórios
    [905, 345, 120, 140], // Estante direita
    [22, 0, 152, 165],
    [260, 0, 145, 120],
    [935, 0, 150, 100],
    [1170, 10, 160, 175],
    [1300, 95, 148, 160],
    [132, 105, 155, 160],
    [22, 250, 150, 160],
    [1030, 250, 150, 160],
    [1020, 495, 150, 140],
    [65, 450, 125, 120],
    [385, 825, 130, 65],
    [925, 825, 130, 65],
    [0, 825, 135, 150],
    [1265, 810, 180, 170],
    [30, 420, 285, 20],
    [30, 420, 18, 245],
    [290, 420, 20, 245],
    [30, 645, 280, 20],
    [1220, 277, 200, 20],
    [1395, 277, 20, 220],
    [1175, 475, 240, 20],
    [145, 955, 355, 20],
    [940, 955, 355, 20],
    // Placas e seus suportes, medidos na imagem original.
    [84, 615, 94, 91],  // Placa de osso à esquerda
    [1024, 636, 88, 74], // Placa de pata à direita
    // Postes de luz: toda a estrutura visível, sem incluir o halo.
    [466, 588, 68, 120], // Praça, esquerda
    [916, 588, 70, 120], // Praça, direita
    [558, 872, 68, 118], // Ponte, esquerda
    [812, 872, 68, 118], // Ponte, direita
    [624, 454, 48, 89],  // Entrada da loja, esquerda
    [772, 454, 48, 89],  // Entrada da loja, direita
    // Vasos e pedras do cenário.
    [600, 510, 37, 57],
    [800, 510, 37, 57],
    [1143, 192, 65, 50],
    [1348, 606, 68, 58],
    [1226, 1020, 62, 48]
];

// Cachorros ocupam espaço no chão, inclusive durante a animação de carinho.
// A caixa acompanha a posição de cada cachorro, não o salto visual.
function collidesWithDog(x, y) {
    return pets.some(dog => {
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
        && !(y > 1005 && (x < 650 || x > 798))
        && !collidesWithDog(x, y)
        && !rects.some(([a, b, w, h]) =>
            x > a - 12 && x < a + w + 12 && y > b - 10 && y < b + h + 8
        );
}

// Salva o progresso e atualiza o diário de aventura.
function save() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ balance, treats, kit, completed, mission }));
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
    return p.x >= 643 && p.x <= 755 && p.y >= 325 && p.y <= 445;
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

    if (action.type === 'shop') {
        anchorX = promptAnchors.shop.x + promptAnchors.shopOffset.x;
        anchorY = promptAnchors.shop.y + promptAnchors.shopOffset.y;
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
    const x = (anchorX / W) * rect.width;
    const y = (anchorY / H) * rect.height;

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
    if (!$('shop').hidden) return;
    const action = contextualAction();
    if (!action) return;
    switch (action.type) {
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
    if (movement.includes(k)) {
        e.preventDefault();
        if ($('shop').hidden && !e.repeat) {
            keys.delete(k);
            keys.add(k);
        }
    }
    if (k === 'Escape') closeShop();
    if (k === 'e' && !e.repeat) interact();
});

addEventListener('keyup', e => {
    keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
});

addEventListener('blur', () => keys.clear());

document.querySelectorAll('[data-key]').forEach(b => {
    b.onpointerdown = e => {
        b.setPointerCapture(e.pointerId);
        if ($('shop').hidden) keys.add(b.dataset.key);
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

// Loop principal: movimento, animações e efeitos.
function frame(t) {
    const dt = last === null ? 0 : Math.min((t - last) / 1000, 0.05);
    last = t;
    clock = t;

    // Movimento do jogador.
    let dx = +(keys.has('d') || keys.has('ArrowRight')) - +(keys.has('a') || keys.has('ArrowLeft'));
    let dy = +(keys.has('s') || keys.has('ArrowDown')) - +(keys.has('w') || keys.has('ArrowUp'));
    // Movimento cardinal: a última tecla pressionada define a direção.
    if (!$('shop').hidden) {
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
    if (dx || dy) {
        p.dir = dy > 0 ? 0 : dy < 0 ? 3 : dx > 0 ? 1 : 2;
        const speed = 190;
        const vx = dx * speed * dt;
        const vy = dy * speed * dt;
        if (valid(p.x + vx, p.y)) p.x += vx;
        if (valid(p.x, p.y + vy)) p.y += vy;
    }
    p.walk = p.x !== oldX || p.y !== oldY;
    p.walkTime = p.walk ? p.walkTime + dt * 1000 : 0;

    // Renderização do mapa.
    g.clearRect(0, 0, W, H);
    if (map.complete && map.naturalWidth) {
        g.drawImage(map, 0, 0, W, H);
    } else {
        g.fillStyle = '#75b843';
        g.fillRect(0, 0, W, H);
    }

    ambiente.fundo(g, t, dt, p);

    // Brinquedo perdido: marcador e sprite são desenhados no chão.
    if (mission && mission.stage === 'search') {
        const spot = toySpots[mission.spot];
        iluminacao.sombra(g, spot.x, spot.y, 25);
        draw(toyImage, spot.x, spot.y - 3, 34, 34);
        g.fillStyle = '#fff0a1';
        g.fillRect(spot.x - 2, spot.y - 45 - Math.round(Math.sin(t / 200) * 3), 4, 8);
    }

    // Sombras de contato no chão, antes dos sprites.
    for (const d of pets) {
        const salto = d.happy !== undefined && t - d.happy < 350
            ? Math.sin((t - d.happy) / 350 * Math.PI) * 17
            : 0;
        iluminacao.sombra(g, d.x, d.y, 52, salto);
    }
    iluminacao.sombra(g, p.x, p.y, 44);

    // Renderização dos personagens por profundidade.
    let actors = [
        ...pets.map(d => ({
            y: d.y,
            render: () => {
                let hop = d.happy !== undefined && t - d.happy < 350
                    ? Math.sin((t - d.happy) / 350 * Math.PI) * 17
                    : 0;
                draw(dogs[d.t][d.dir][0], d.x, d.y - hop, 76, 80);
            }
        })),
        {
            y: p.y,
            render: () => draw(player[p.dir][p.walk ? Math.floor(p.walkTime / 145) % 4 : [0, 0, 0, 2][p.dir]], p.x, p.y, 72, 90)
        }
    ];
    actors.sort((a, b) => a.y - b.y).forEach(a => a.render());

    ambiente.frente(g, t, dt);
    iluminacao.aplicar(g, t, W, H);

    // Mostra a ação contextual dentro do próprio mapa.
    const action = $('shop').hidden ? contextualAction() : null;
    positionWorldPrompt(action);

    // Sinal discreto sobre o cachorro que aguarda uma entrega.
    if (mission && mission.stage === 'return') {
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
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
