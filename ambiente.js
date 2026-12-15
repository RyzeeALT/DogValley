// DogValley 0.4 — efeitos ambientais independentes da lógica do jogo.
const ambiente = (() => {
    const folhas = [];
    const poeira = [];
    let proximaFolha = 0;
    let proximoPasso = 0;
    const aleatorio = (a,b) => a + Math.random() * (b-a);
    function pixel(ctx,x,y,w,h,cor) {
        ctx.fillStyle = cor;
        ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function criarFolha(t, regiao) {
        const { rosas, arvores } = regiao;
        if (!arvores.length) return;
        const rosa = rosas.length > 0 && Math.random() < .28;
        const fontes = rosa ? rosas : arvores;
        const [x,y] = fontes[Math.floor(Math.random()*fontes.length)];
        folhas.push({x:x+aleatorio(-35,35),y:y+aleatorio(-20,35),inicio:t,
            vida:aleatorio(2300,4500),fase:aleatorio(0,6.28),rosa});
    }
    function fundo(ctx,t,dt,jogador,regiao) {
        const { lampadas, mato, estrada } = regiao;
        if (!clima.nevando() && t >= proximaFolha) {
            criarFolha(t, regiao);
            proximaFolha = t + aleatorio(170,380);
        }
        // Brilho discreto das lanternas, sem modificar a arte original.
        for (const [x,y] of lampadas) {
            ctx.globalAlpha = .12+.09*Math.sin(t/430+x);
            pixel(ctx,x-8,y-8,16,16,'#fff5a0');
        }
        ctx.globalAlpha=1;
        // Pontas de capim que oscilam em passos de pixel.
        for (const [x,y] of []) {
            const distancia = Math.hypot(jogador.x-x,jogador.y-y);
            const contato = jogador.walk ? Math.max(0,1-distancia/64) : 0;
            const sway=Math.round(Math.sin(t/750+x)*2 + Math.sign(x-jogador.x)*contato*8);
            pixel(ctx,x,y,3,6,clima.estacao()==='outono'?'#91642e':'#398c39');
            pixel(ctx,x+sway-2,y-4,3,5,clima.estacao()==='outono'?'#b88b40':'#56a944');
            pixel(ctx,x+sway+3,y-2,3,4,clima.estacao()==='outono'?'#d9a65b':'#83c94b');
        }
        if (!clima.nevando() && jogador.walk && t>=proximoPasso && estrada(jogador.x, jogador.y)) {
            poeira.push({x:jogador.x+aleatorio(-9,9),y:jogador.y,inicio:t});
            if (jogador.run) {
                poeira.push({x:jogador.x+aleatorio(-15,15),y:jogador.y+3,inicio:t});
            }
            proximoPasso=t+(jogador.run ? 75 : 145);
        }
        for(let i=poeira.length-1;i>=0;i--) {
            const f=poeira[i], a=(t-f.inicio)/380;
            if(a>=1){poeira.splice(i,1);continue;}
            ctx.globalAlpha=(1-a)*.55;
            pixel(ctx,f.x+a*8,f.y-a*10,5,4,'#e6b379');
            pixel(ctx,f.x-5-a*6,f.y-a*6,3,3,'#ffe0a7');
        }
        ctx.globalAlpha=1;
    }
    function frente(ctx,t,dt) {
        // Folhas e pétalas carregadas pelo vento, acima dos personagens.
        for(let i=folhas.length-1;i>=0;i--) {
            const f=folhas[i], a=(t-f.inicio)/f.vida;
            if(a>=1){folhas.splice(i,1);continue;}
            f.x+=(30+12*Math.sin(t/1600+f.fase))*dt;
            f.y+=(12+5*Math.sin(t/800+f.fase))*dt;
            const largura=3+Math.round(Math.abs(Math.sin(t/180+f.fase))*4);
            ctx.globalAlpha=Math.min(1,a*8,(1-a)*5)*.85;
            pixel(ctx,f.x,f.y,largura,4,f.rosa?'#f49bb6':'#4c9636');
            pixel(ctx,f.x+1,f.y-2,Math.max(2,largura-2),3,f.rosa?'#ffd0df':'#a2d45a');
        }
        ctx.globalAlpha=1;
    }
    function limpar() {
        folhas.length = 0;
        poeira.length = 0;
        proximaFolha = 0;
        proximoPasso = 0;
    }
    return { fundo, frente, limpar };
})();
