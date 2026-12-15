// Amizade, adoção, necessidades e navegação do companheiro.
const companheiros = (() => {
    const nomes = dogCatalog.map(d=>d.name);
    const racas = dogCatalog.map(d=>d.breed);
    const personalidades = dogCatalog.map(d=>d.personality);
    const limite = 50;
    const clamp = (v, fallback = 100, max = 100) => typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : fallback;
    function clean(raw) {
        const caes = nomes.map((_, i) => {
            const d = raw?.caes?.[i];
            return {
                adotado: d?.adotado === true, conhecido: d?.conhecido===true || d?.adotado===true || Number(d?.amizade)>0,
                acessorio: dogAccessories.some(a=>a.id===d?.acessorio)?d.acessorio:null,
                truque: clamp(d?.truque,0,30), evento:Math.floor(clamp(d?.evento,0,dogCatalog[i].target)), recebido:d?.recebido===true,
                amizade: clamp(d?.amizade, 0),
                energia: clamp(d?.energia),
                saciedade: clamp(d?.saciedade),
                higiene: clamp(d?.higiene),
                felicidade: clamp(d?.felicidade),
                xp: Math.floor(clamp(d?.xp, 0, 1e9)),
                sessoes: Math.floor(clamp(d?.sessoes, 0, 1e9)),
                carinho: clamp(d?.carinho, 0, 30),
                brincar: clamp(d?.brincar, 0, 30),
                limpar: clamp(d?.limpar, 0, 30)
            };
        });
        const ativo = Number.isInteger(raw?.ativo) && caes[raw.ativo]?.adotado ? raw.ativo : null;
        return { caes, ativo, favorito:Number.isInteger(raw?.favorito)&&caes[raw.favorito]?.adotado?raw.favorito:null };
    }
    let data = clean(), trilha = [], caminho = [], espera = 0, ultimoAlvo = null;
    let passos = 0, descanso = false, molhado = 0, sacudir = 0, intervaloSacudir = 0, inverno = false;
    let seguindo = false, destinoFixo = null, ultimaPosicao = null;
    const DISTANCIA_PARAR = 90;
    const DISTANCIA_RETOMAR = 116;
    function carregar(raw) { data = clean(raw); molhado = sacudir = intervaloSacudir = 0; inverno=false; reiniciarCaminho(); }
    const snapshot = () => clean(data);
    const ativo = () => data.ativo;
    const perfil = i => data.caes[i];
    const ficha = i => ({ ...perfil(i), id: i, nome: nomes[i], raca: racas[i], personalidade: personalidades[i], bonus:dogCatalog[i].bonus, nivel: 1 + Math.floor(perfil(i).xp / 50) });
    function favorito(i){if(!perfil(i)?.adotado)return false;data.favorito=data.favorito===i?null:i;return true;}
    function equipar(i,item){if(!perfil(i)?.adotado)return false;perfil(i).acessorio=item;return true;}
    function conhecer(i){if(!perfil(i)||perfil(i).conhecido)return false;perfil(i).conhecido=true;return true;}
    function evento(i,acao){const d=perfil(i),c=dogCatalog[i];if(!d?.adotado||d.recebido||c.task!==acao)return false;d.evento=Math.min(c.target,d.evento+1);if(d.evento<c.target)return false;d.recebido=true;return true;}
    function selecionar(i) {
        if (i !== null && !perfil(i)?.adotado) return false;
        data.ativo = i; reiniciarCaminho(); return true;
    }
    function amizade(i, n) { const d = perfil(i); if (d) d.amizade = clamp(d.amizade + n + (n>0&&data.favorito===i?1:0), 0); }
    function adotar(i) { const d = perfil(i); if (!d || d.adotado || d.amizade < limite) return false; d.adotado = true; return true; }
    function cuidar(i, acao) {
        const d = perfil(i); if (!d) return false;
        if (acao === 'carinho' && d.carinho <= 0) { amizade(i, i===2?13:10); d.felicidade = clamp(d.felicidade + 10); d.carinho = 30; return true; }
        if (!d.adotado) return false;
        if (acao === 'comer' && d.saciedade < 100) { d.saciedade = clamp(d.saciedade + (i===4?45:35)); d.felicidade = clamp(d.felicidade + 5); amizade(i, 3); return true; }
        if (acao === 'brincar' && d.brincar <= 0 && d.energia >= 10) { d.energia -= 10; d.felicidade = clamp(d.felicidade + 20); amizade(i, 5); d.brincar = 30; return true; }
        if (acao === 'limpar' && d.limpar <= 0 && d.higiene < 100) { d.higiene = clamp(d.higiene + 30); d.limpar = 30; return true; }
        return false;
    }
    function treino(i, xp) {
        const d = perfil(i); if (!d?.adotado) return;
        d.xp = Math.min(1e9, d.xp + xp + (i===3&&xp>0?5:0)); d.sessoes++; d.energia = clamp(d.energia - 8); amizade(i, 5);
    }
    function premiar(i, delta = {}) {
        const d = perfil(i); if (!d?.adotado) return false;
        if (Number.isFinite(delta.xp)) d.xp = Math.min(1e9, d.xp + Math.floor(delta.xp));
        if (Number.isFinite(delta.energia)) d.energia = clamp(d.energia + delta.energia);
        if (Number.isFinite(delta.saciedade)) d.saciedade = clamp(d.saciedade + delta.saciedade);
        if (Number.isFinite(delta.higiene)) d.higiene = clamp(d.higiene + delta.higiene);
        if (Number.isFinite(delta.felicidade)) d.felicidade = clamp(d.felicidade + delta.felicidade);
        if (Number.isFinite(delta.amizade)) amizade(i, delta.amizade);
        return true;
    }
    function tick(dt, jogador, chuva, sentado, abrigado, frio=false) {
        if(inverno!==frio){molhado=0;sacudir=0;intervaloSacudir=0;inverno=frio;}
        molhado = clamp(molhado + dt * (chuva > .18 && !abrigado ? chuva / (inverno?5:7) : -1 / (inverno?14:18)), 0, 1);
        sacudir = Math.max(0, sacudir - dt); intervaloSacudir = Math.max(0, intervaloSacudir - dt);
        if (molhado > .45 && intervaloSacudir === 0) { sacudir = .65; intervaloSacudir = 12; molhado *= .55; }
        data.caes.forEach((d, i) => {
            for (const k of ['carinho', 'brincar', 'limpar','truque']) d[k] = Math.max(0, d[k] - dt);
            if (!d.adotado || i !== data.ativo) return;
            d.saciedade = clamp(d.saciedade - dt * .035);
            d.energia = clamp(d.energia + dt * (sentado ? .65 : jogador.run ? -.22 : jogador.walk ? -.075 : .16));
            d.higiene = clamp(d.higiene - dt * (chuva > .3 && !abrigado && !inverno ? .12 : jogador.walk ? .022 : .005));
            d.felicidade = clamp(d.felicidade - dt * (d.saciedade < 25 ? .07 : .012));
        });
    }
    function reiniciarCaminho() {
        trilha = []; caminho = []; espera = 0; ultimoAlvo = null; passos = 0; descanso = false;
        seguindo = false; destinoFixo = null; ultimaPosicao = null;
    }
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    function pertoSeguro(jogador, livre, cao = null) {
        // Prioriza o lado de trás do jogador, com espaço para os dois sprites.
        const direcoes = [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
        const atras = [[0, -1], [-1, 0], [1, 0], [0, 1]][jogador.dir] || [0, -1];
        const candidatos = [];
        for (const r of [84, 70, 96, 55, 110]) {
            for (const [dx, dy] of direcoes) {
                const n = Math.hypot(dx, dy);
                const x = jogador.x + dx / n * r, y = jogador.y + dy / n * r;
                if (!livre(x, y)) continue;
                const lado = (dx * atras[0] + dy * atras[1]) / n;
                candidatos.push({ x, y, nota: Math.abs(r - 84) * 2 - lado * 12 + (cao ? dist(cao, { x, y }) * .35 : 0) });
            }
        }
        candidatos.sort((a, b) => a.nota - b.nota);
        return candidatos[0] || null;
    }
    function posicionar(cao, jogador, livre) { const pos = pertoSeguro(jogador, livre); if (pos) Object.assign(cao, pos); cao.walk = false; reiniciarCaminho(); return !!pos; }
    function segmento(a, b, livre) { const n = Math.max(1, Math.ceil(dist(a, b) / 8)); for (let i = 1; i <= n; i++) if (!livre(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; }
    // Busca em grade só quando o caminho direto e as pegadas do jogador falham.
    function rota(cao, alvo, livre) {
        const passo = 18, cols = 81, rows = 61, total = cols * rows;
        const ponto = id => ({ x: (id % cols) * passo, y: Math.floor(id / cols) * passo });
        const idDe = (x, y) => Math.max(0, Math.min(rows - 1, Math.round(y / passo))) * cols + Math.max(0, Math.min(cols - 1, Math.round(x / passo)));
        const prev = new Int32Array(total).fill(-2), fila = [];
        const start = idDe(cao.x, cao.y), s = ponto(start);
        for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
            const q = { x: s.x + x * passo, y: s.y + y * passo }; if (q.x < 0 || q.y < 0 || q.x >= cols * passo || q.y >= rows * passo) continue;
            const id = idDe(q.x, q.y); if (prev[id] !== -2 || !segmento(cao, q, livre)) continue;
            prev[id] = -1; fila.push(id);
        }
        for (let k = 0; k < fila.length; k++) {
            const id = fila[k], q = ponto(id);
            if (dist(q, alvo) < 38 && segmento(q, alvo, livre)) { const result = [alvo]; let j = id; while (j !== -1) { result.push(ponto(j)); j = prev[j]; } return result.reverse(); }
            const x = id % cols, y = Math.floor(id / cols);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const nx = x + dx, ny = y + dy; if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
                const ni = ny * cols + nx; if (prev[ni] !== -2) continue;
                if (!segmento(q, ponto(ni), livre)) continue;
                prev[ni] = id; fila.push(ni);
            }
        } return [];
    }
    function seguir(cao, jogador, dt, livre, sentado) {
        descanso = sentado;
        const atual = { x: jogador.x, y: jogador.y };
        const mudou = !ultimaPosicao || dist(ultimaPosicao, atual) > .5;
        ultimaPosicao = atual;
        if (!trilha.length || dist(trilha.at(-1), atual) >= 14) {
            if (livre(atual.x, atual.y)) trilha.push(atual);
            if (trilha.length > 100) trilha.shift();
        }
        cao.walk = false;
        espera = Math.max(0, espera - dt);
        const distancia = dist(cao, jogador);
        if (sacudir > 0 && distancia < 140) return;

        // Duas distâncias distintas evitam alternar entre andar e parar.
        if (distancia <= DISTANCIA_PARAR || (!seguindo && distancia < DISTANCIA_RETOMAR)) {
            seguindo = false; caminho = []; destinoFixo = null; ultimoAlvo = null;
            passos = 0;
            // Não troca a direção repetidamente: só olha para o dono ao terminar de andar.
            return;
        }
        seguindo = true;

        // Enquanto o dono está parado, mantém o mesmo destino até chegar.
        // A trilha antiga nunca é usada para mandar o cão ir e voltar nesse caso.
        const precisaRota = !destinoFixo || (mudou && ultimoAlvo && dist(ultimoAlvo, atual) > 32);
        if (precisaRota && espera <= 0) {
            const candidato = pertoSeguro(jogador, livre, cao);
            let alvo = null;
            if (mudou && jogador.walk) {
                alvo = trilha.findLast(q => dist(q, jogador) >= 76 && dist(q, jogador) <= 108 && segmento(cao, q, livre));
            }
            destinoFixo = alvo || candidato;
            ultimoAlvo = atual;
            caminho = [];
            if (destinoFixo) caminho = segmento(cao, destinoFixo, livre) ? [destinoFixo] : rota(cao, destinoFixo, livre);
            espera = .35;
            if (!caminho.length) destinoFixo = null;
        }
        while (caminho.length && dist(cao, caminho[0]) < 3) caminho.shift();
        if (!caminho.length) {
            destinoFixo = null;
            // Chegou a um ponto possível perto do jogador: permanece ali.
            if (distancia < DISTANCIA_RETOMAR) { seguindo = false; passos = 0; }
            return;
        }
        const alvo = caminho[0];
        const dx = alvo.x - cao.x, dy = alvo.y - cao.y, d = Math.hypot(dx, dy);
        if (d < .01) return;
        const velocidade = jogador.run ? 345 : 225;
        const n = Math.min(d, velocidade * dt), destino = { x: cao.x + dx / d * n, y: cao.y + dy / d * n };
        if (!segmento(cao, destino, livre)) { caminho = []; destinoFixo = null; espera = .5; return; }
        cao.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 2) : (dy > 0 ? 0 : 3);
        Object.assign(cao, destino);
        cao.walk = n > .05;
        if (cao.walk) passos += dt * 1000;
    }
    const sits = [0, 1, 2, 3, 4].map(i => { const img = new Image(); img.src = `assets/dog_rest/sit_${i}.png`; return acessoriosCaes.registrar(img,i,'restsit',0,0); });
    function pose(cao, t, sprites) {
        const sentado = descanso && !cao.walk;
        const salto = cao.happy !== undefined && t - cao.happy >= 0 && t - cao.happy < 350 ? Math.sin((t - cao.happy) / 350 * Math.PI) * 17 : 0;
        return { img: sentado && sits[cao.t].naturalWidth ? sits[cao.t] : sprites[cao.t][cao.dir][cao.walk ? Math.floor(passos / 100) % 4 : 0], altura: 80, salto, molhado:inverno?0:molhado, neve:inverno?molhado:0, sentado, sacudindo: sacudir > 0 };
    }
    return { clean, carregar, snapshot, ativo, perfil, ficha, selecionar, amizade, adotar, cuidar, treino, premiar, favorito, equipar, conhecer, evento, segmento, rota, tick, posicionar, seguir, pose, reiniciarCaminho, limite };
})();
