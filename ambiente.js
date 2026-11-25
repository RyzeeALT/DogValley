// DogValley 0.4 — efeitos ambientais independentes da lógica do jogo.
const ambiente = (() => {
    const folhas = [];
    const poeira = [];
    const arvores = [[96,75],[340,35],[210,160],[100,305],[1005,20],[1265,85],[1370,160],[1110,300],[1100,555],[65,880],[1380,900]];
    const rosas = [[210,160],[1380,900]];
    const lampadas = [[517,627],[940,627],[605,916],[858,916],[650,489],[795,489]];
    const mato = [[325,710],[400,650],[1180,670],[115,810],[280,870],[1210,820],[1240,580],[40,350],[460,575],[995,615]];
    let proximaFolha = 0;
    let proximoPasso = 0;
    const aleatorio = (a,b) => a + Math.random() * (b-a);
    function pixel(ctx,x,y,w,h,cor) {
        ctx.fillStyle = cor;
        ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function criarFolha(t) {
        const rosa = Math.random() < .28;
        const fontes = rosa ? rosas : arvores;
        const [x,y] = fontes[Math.floor(Math.random()*fontes.length)];
        folhas.push({x:x+aleatorio(-35,35),y:y+aleatorio(-20,35),inicio:t,
            vida:aleatorio(2300,4500),fase:aleatorio(0,6.28),rosa});
    }
    function fundo(ctx,t,dt,jogador) {
        const vento = Math.sin(t/1800);
        if (t >= proximaFolha) {
            criarFolha(t);
            proximaFolha = t + aleatorio(170,380);
        }
        // Pequenos reflexos que percorrem a superfície da água, fora da ponte.
        for (let i=0;i<16;i++) {
            const x = i<8 ? 345+i*38 : 835+(i-8)*36;
            const y = 1046+(i%3)*12;
            ctx.globalAlpha = .12+.16*(1+Math.sin(t/550+i))/2;
            pixel(ctx,x+Math.round(Math.sin(t/850+i)*10),y,12+(i%3)*5,3,'#b6f4ff');
        }
        // Brilho discreto das lanternas, sem modificar a arte original.
        for (const [x,y] of lampadas) {
            ctx.globalAlpha = .12+.09*Math.sin(t/430+x);
            pixel(ctx,x-8,y-8,16,16,'#fff5a0');
        }
        ctx.globalAlpha=1;
        // Pontas de capim que oscilam em passos de pixel.
        for (const [x,y] of mato) {
            const sway=Math.round(Math.sin(t/350+x)*2);
            pixel(ctx,x,y,3,6,'#398c39');
            pixel(ctx,x+sway-2,y-4,3,5,'#56a944');
            pixel(ctx,x+sway+3,y-2,3,4,'#83c94b');
        }
        if (jogador.walk && t>=proximoPasso && jogador.y>550 && (Math.abs(jogador.x-724)<65 || Math.abs(jogador.y-760)<40)) {
            poeira.push({x:jogador.x+aleatorio(-9,9),y:jogador.y,inicio:t});
            proximoPasso=t+145;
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
            f.x+=(34+15*Math.sin(t/1200+f.fase))*dt;
            f.y+=(15+8*Math.sin(t/450+f.fase))*dt;
            const largura=3+Math.round(Math.abs(Math.sin(t/180+f.fase))*4);
            ctx.globalAlpha=Math.min(1,a*8,(1-a)*5)*.85;
            pixel(ctx,f.x,f.y,largura,4,f.rosa?'#f49bb6':'#4c9636');
            pixel(ctx,f.x+1,f.y-2,Math.max(2,largura-2),3,f.rosa?'#ffd0df':'#a2d45a');
        }
        ctx.globalAlpha=1;
    }
    return {fundo,frente};
})();
