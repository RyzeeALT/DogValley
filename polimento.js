// Detalhes do mundo: umidade, insetos, relâmpagos e reflexos nas poças.
// Todas as posições são locais à região, sem alterar a área jogável.
const polimento = (() => {
    const locais = {
        vila: [[110,755,23,9],[350,750,29,11],[550,755,22,9],[825,754,23,10],
            [1180,753,30,11],[1355,750,21,8],[711,610,20,9],[745,883,24,10]],
        campoSul: [[705,165,24,11],[745,365,25,10],[310,510,30,12],[540,515,23,10],
            [780,520,25,10],[1100,510,24,10],[740,650,28,10],[705,850,24,10],[725,1010,35,13]]
    };
    const flores = {
        vila: [[55,190],[470,50],[310,286],[590,585],[880,585],[1150,155],[337,910],[1070,909],[1280,890]],
        campoSul: [[225,215],[450,260],[915,220],[1240,644],[540,850],[985,985],[1360,850]]
    };
    Object.assign(locais,{residencial:[[220,760,28,12],[880,760,22,9],[724,565,23,11]],bosque:[[350,755,25,11],[724,740,22,10],[720,1000,25,10]],pradaria:[[350,512,25,10],[724,300,23,10],[724,750,23,10]],casa:[]});
    Object.assign(flores,{residencial:[[260,596],[590,456],[1176,596]],bosque:[[520,520],[740,370],[1140,370]],pradaria:[[380,704],[505,812],[620,668],[1080,392]],casa:[]});
    let umidade = 0, relampago = 0, proximo = 12, trovoada = -1;
    let tempo = 0, raioSom = false;
    const clamp = n => Math.max(0, Math.min(1, n));
    function atualizar(dt, chuva) {
        tempo += dt;
        umidade = clamp(umidade + dt * (chuva > .25 ? chuva / 16 : -1 / 40));
        relampago = Math.max(0, relampago - dt);
        if (chuva > .8) {
            proximo -= dt;
            if (proximo <= 0) {
                relampago = .42;
                trovoada = .65 + Math.random() * 1.1;
                proximo = 9 + Math.random() * 14;
            }
        } else if (chuva < .15) {
            proximo = Math.max(5, proximo);
        }
        if (trovoada >= 0) {
            trovoada -= dt;
            if (trovoada < 0) raioSom = true;
        }
    }
    function consumirTrovao() {
        const valor = raioSom;
        raioSom = false;
        return valor;
    }
    function brilhoRaio() {
        // Duas pulsações breves, sem flashes de tela inteira em branco puro.
        return relampago > .29 ? .18 * (relampago - .29) / .13
            : relampago > .10 && relampago < .23 ? .10 : 0;
    }
    function poco(x, y, id) {
        if (umidade < .08) return false;
        return (locais[id]||[]).some(([px,py,w,h]) =>
            ((x-px)/(w*umidade+1))**2 + ((y-py)/(h*umidade+1))**2 < 1);
    }
    function forma(ctx, x, y, w, h, cor) {
        ctx.fillStyle = cor;
        for (let dy = -h; dy <= h; dy += 2) {
            const dx = Math.floor(w * Math.sqrt(Math.max(0, 1 - (dy/(h+1))**2))/2)*2;
            if (dx) ctx.fillRect(Math.round(x-dx), Math.round(y+dy), dx*2, 2);
        }
    }
    function pocas(ctx, id, t, chuva, noite) {
        if (umidade < .025) return;
        ctx.save();
        for (const [x,y,rx,ry] of (locais[id]||[])) {
            const k = Math.sqrt(umidade), w = Math.max(2, Math.round(rx*k)), h = Math.max(2, Math.round(ry*k));
            ctx.globalAlpha = umidade * .58;
            forma(ctx,x,y,w+3,h+2,'#906e54');
            ctx.globalAlpha = umidade * .78;
            forma(ctx,x,y,w,h,noite>.5?'#637e96':'#8fa9b4');
            ctx.globalAlpha = umidade*.40;
            ctx.fillStyle = '#d3e6dc';
            ctx.fillRect(x-w*.55,y-h*.5,Math.max(2,w*.8),2);
            const luz = Math.sin(t/900+x)*w*.25;
            ctx.fillRect(Math.round(x+luz-w*.25), y+2, Math.max(2,w*.5),2);
            if (chuva>.1 && w>6) {
                const a = (t/620+x*.013)%1;
                const r = Math.min(w*.55,2+a*w*.45);
                ctx.globalAlpha = umidade*chuva*(1-a)*.65;
                ctx.fillStyle = '#e0f6ff';
                ctx.fillRect(x-r,y-2,r*2,2);
                ctx.fillRect(x-r,y+2,r*2,2);
            }
        }
        ctx.restore();
    }

    function poeiraCasa(ctx, t, noite) {
        ctx.save();
        const alphaBase = 0.18 + noite * 0.12;
        for (let i = 0; i < 18; i++) {
            const drift = t / 900 + i * 1.7;
            const x = 310 + ((i * 53) % 820) + Math.sin(drift * 0.9) * 12;
            const y = 330 + ((i * 37) % 470) + Math.cos(drift * 0.7) * 10;
            const twinkle = 0.45 + 0.55 * Math.sin(t / 280 + i * 2.1);
            ctx.globalAlpha = alphaBase * twinkle;
            ctx.fillStyle = i % 3 === 0 ? '#fff6d8' : i % 3 === 1 ? '#f4e3bb' : '#ecd6a8';
            ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
        }
        ctx.restore();
    }

    function insetos(ctx, id, t, chuva, noite) {
        const luzDia = (1-noite)*(1-chuva), luzNoite = noite*(1-chuva*.85);
        ctx.save();
        for (let i=0;i<(flores[id]||[]).length;i++) {
            const [x,y] = flores[id][i];
            const f=t/1100+i*2.4;
            const px=Math.round((x+Math.sin(f)*25)/2)*2;
            const py=Math.round((y-24+Math.cos(f*.8)*16)/2)*2;
            if (luzDia>.12) {
                const asa=2+Math.round(Math.abs(Math.sin(t/65+i))*4);
                ctx.globalAlpha=luzDia*.95;
                ctx.fillStyle=i%2?'#f4bf69':'#f3a5c5';
                ctx.fillRect(px-asa,py-3,asa,6);ctx.fillRect(px+2,py-3,asa,6);
                ctx.fillStyle='#75513c';ctx.fillRect(px,py-2,2,6);
                ctx.fillStyle='#fff1a7';ctx.fillRect(px-asa,py-3,2,2);ctx.fillRect(px+asa,py-3,2,2);
            }
            if (luzNoite>.15) {
                const gx=px+Math.round(Math.sin(f*.55)*16), gy=py+12;
                const pulso=(.5+.5*Math.sin(t/420+i*1.7))**2;
                ctx.globalAlpha=luzNoite*pulso*.24;ctx.fillStyle='#f5e983';ctx.fillRect(gx-4,gy-4,10,10);
                ctx.globalAlpha=luzNoite*pulso;ctx.fillStyle='#fff5b1';ctx.fillRect(gx,gy,3,3);
            }
        }
        ctx.restore();
    }
    function mascaraPocas(ctx,id) {
        if(umidade<.025)return;
        for(const [x,y,w,h] of (locais[id]||[]))forma(ctx,x,y,Math.max(2,Math.round(w*Math.sqrt(umidade))),Math.max(2,Math.round(h*Math.sqrt(umidade))),'#fff');
    }
    function limpar() { umidade=0; relampago=0; proximo=12; trovoada=-1; tempo=0; raioSom=false; }
    return { limpar, atualizar, mascaraPocas, pocas, poco, insetos, poeiraCasa, brilhoRaio, consumirTrovao, umidade:()=>umidade };
})();
