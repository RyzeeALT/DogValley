// Comportamento dos cães: ciclos independentes de passeio, descanso e brincadeira.
const vida = (() => {
    const estados = new WeakMap();
    const imagens = [0, 1, 2, 3, 4].map(tipo => Object.fromEntries(['sit', 'sleep'].map(pose => {
        const img = new Image();
        img.src = `assets/dog_rest/${pose}_${tipo}.png`;
        return [pose, acessoriosCaes.registrar(img,tipo,pose==='sleep'?'rest':'restsit',0,0)];
    })));
    const sorteio = (a, b) => a + Math.random() * (b - a);
    function estado(cao, t) {
        if (!estados.has(cao)) estados.set(cao, {
            casa: { x: cao.x, y: cao.y }, modo: 'idle', fim: t + sorteio(800, 4000),
            inicio: t, alvo: null, passo: 0, reagiu: -Infinity, umidade: 0, sacudirAte: 0, proximaSacudida: t + sorteio(4000, 9000)
        });
        return estados.get(cao);
    }
    function trocar(e, modo, t, duracao) {
        e.modo = modo;
        e.inicio = t;
        e.fim = t + duracao;
        e.alvo = null;
    }
    function atualizar(caes, jogador, t, dt, podeAndar, maxEmTreino, chuva = 0, hora = 12, abrigado = ()=>false, inverno = false) {
        for (const cao of caes) {
            const e = estado(cao, t);
            // Max mantém sua posição no cercado; o minigame controla seus movimentos.
            if (cao === maxEmTreino) {
                trocar(e, 'idle', t, 1000);
                continue;
            }
            if(e.inverno!==inverno){e.umidade=0;e.sacudirAte=0;e.inverno=inverno;}
            const precipitacao=abrigado(cao.x,cao.y)?0:chuva;
            e.umidade = Math.max(0, Math.min(1,e.umidade+dt*(precipitacao>.18?precipitacao/(inverno?5:7):-1/(inverno?14:18))));
            if (e.umidade>.4 && t>e.proximaSacudida) {
                e.sacudirAte=t+650;e.proximaSacudida=t+sorteio(8000,16000);e.umidade*=.55;
                trocar(e,'idle',t,900);
            }
            if (t<e.sacudirAte) { cao.walk=false;continue; }
            const distancia = Math.hypot(cao.x - jogador.x, cao.y - jogador.y);
            const perto = distancia < (cao.id===1||cao.id===6?145:cao.id===8?80:105);
            const max = cao.name === undefined;
            cao.walk = false;
            if (perto) {
                if (e.modo !== 'alert') {
                    trocar(e, 'alert', t, 800);
                    e.reagiu = t;
                }
                // Não muda a caixa de colisão de um cão quando o jogador está encostado.
                if (distancia > 55 && (t-e.inicio<100 || t-e.ultimoOlhar>450 || !e.ultimoOlhar)) {
                    e.ultimoOlhar=t;
                    const dx = jogador.x - cao.x, dy = jogador.y - cao.y;
                    cao.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 2) : (dy > 0 ? 0 : 3);
                }
                continue;
            }
            if (e.modo === 'alert' || t >= e.fim) {
                const r = Math.random();
                const animado = cao.id===0||cao.id===6, tranquilo=cao.id===8||cao.id===4, farejador=cao.id===7||cao.id===1;
                const noite=hora>=21||hora<6, almoco=hora>=11&&hora<14, jantar=hora>=17&&hora<19;
                let modo=noite?(r<.78?'sleep':'sit'):chuva>.6?(r<.65?'sit':'walk'):almoco?(r<.55?'sit':'sleep'):jantar?(r<.45?'eat':'walk'):r<(tranquilo?.32:.10)?'sit':r<(farejador?.65:.35)?'sniff':r<(animado?.76:.48)?'play':'walk';
                if(max&&['walk','play'].includes(modo))modo='idle';
                trocar(e, modo, t, modo==='walk'?6500:noite?sorteio(6000,11000):sorteio(2600,6200));
                if(modo==='walk'||modo==='play'){
                    const candidatos=Array.from({length:12},()=>{const a=sorteio(0,Math.PI*2),r=sorteio(38,animado?120:95);return {x:e.casa.x+Math.cos(a)*r,y:e.casa.y+Math.sin(a)*r};});
                    e.alvo=candidatos.find(q=>podeAndar(cao,q.x,q.y,caes)&&Array.from({length:6},(_,i)=>i+1).every(i=>podeAndar(cao,cao.x+(q.x-cao.x)*i/6,cao.y+(q.y-cao.y)*i/6,caes)))||null;
                    if(!e.alvo&&modo==='walk')trocar(e,'idle',t,1800);
                }
            }
            if (!['walk','play'].includes(e.modo) || !e.alvo) continue;
            const dx = e.alvo.x - cao.x, dy = e.alvo.y - cao.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 3) { if(e.modo==='play'){e.alvo=null;cao.happy=t;}else trocar(e,'idle',t,1300); continue; }
            const passo = Math.min(dist, (e.modo==='play'?145:cao.id===3||cao.id===6?55:44) * dt);
            const nx = cao.x + dx / dist * passo, ny = cao.y + dy / dist * passo;
            if (!podeAndar(cao, nx, ny, caes)) { trocar(e, 'sit', t, 1800); continue; }
            cao.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 2) : (dy > 0 ? 0 : 3);
            cao.x = nx; cao.y = ny; cao.walk = true; e.passo += dt * 1000;
        }
    }
    const invernoDoCao=e=>e.inverno===true;
    function pose(cao, t, sprites, emTreino = false) {
        if (emTreino) return { img: sprites[cao.t][cao.dir][cao.walk ? Math.floor(t / 100) % 4 : 0], altura: 80, salto: cao.salto || 0 };
        const e = estado(cao, t);
        const carinho = cao.happy !== undefined && t - cao.happy >= 0 && t - cao.happy < 350;
        const salto = carinho ? Math.sin((t - cao.happy) / 350 * Math.PI) * 17
            : e.modo === 'play' ? Math.max(0, Math.sin((t - e.inicio) / 280)) * 9 : 0;
        const repouso = !carinho && (e.modo === 'sit' || e.modo === 'sleep');
        const img = repouso ? imagens[cao.t][e.modo] : null;
        return { img: img?.naturalWidth ? img : sprites[cao.t][cao.dir][cao.walk ? Math.floor(e.passo / 125) % 4 : 0],
            altura: 80, salto, modo:e.modo, sentado:repouso && e.modo==='sit',
            molhado: invernoDoCao(e)?0:e.umidade, neve:invernoDoCao(e)?e.umidade:0, sacudindo: t<e.sacudirAte, dormindo: repouso && e.modo === 'sleep', alerta: t - e.reagiu < 1100 };
    }
    function simbolo(ctx, cao, pose, t) {
        ctx.save();
        if (pose.sacudindo) {
            const f=(t%650)/650;
            if(clima.nevando()){neveCaes.particulas(ctx,cao,pose,t);ctx.restore();return;}
            ctx.fillStyle='#bce8f5';ctx.globalAlpha=.8*(1-f);
            for(let i=0;i<8;i++) {
                const a=i*Math.PI/4, r=18+f*38;
                ctx.fillRect(Math.round(cao.x+Math.cos(a)*r),Math.round(cao.y-42+Math.sin(a)*r*.6),3,4);
            }
        } else if (pose.dormindo) {
            const f = (t % 1600) / 1600;
            ctx.globalAlpha = 1 - f;
            ctx.font = 'bold 18px DogValleyPixel, monospace';
            ctx.fillStyle = '#fff3cf'; ctx.strokeStyle = '#344537'; ctx.lineWidth = 4;
            ctx.strokeText('zZ', cao.x + 16, cao.y - 55 - f * 24);
            ctx.fillText('zZ', cao.x + 16, cao.y - 55 - f * 24);
        } else if (pose.alerta) {
            // Pequeno coração de pixels ao notar o jogador.
            const x = Math.round(cao.x - 8), y = Math.round(cao.y - 98);
            ctx.fillStyle = '#6c2932'; ctx.fillRect(x, y + 3, 18, 9); ctx.fillRect(x + 3, y, 5, 5); ctx.fillRect(x + 10, y, 5, 5); ctx.fillRect(x + 5, y + 12, 8, 3);
            ctx.fillStyle = '#ee7778'; ctx.fillRect(x + 2, y + 4, 14, 6); ctx.fillRect(x + 4, y + 2, 3, 3); ctx.fillRect(x + 11, y + 2, 3, 3); ctx.fillRect(x + 7, y + 10, 4, 3);
        }
        ctx.restore();
    }
    function limpar(caes) { caes.forEach(cao => estados.delete(cao)); }
    return { limpar, atualizar, pose, simbolo };
})();
