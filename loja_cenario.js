// NPC e iluminação do Pet Shop. O lojista é decorativo, sem diálogo ou compras próprias.
const lojaCenario = (() => {
    const carregar = nome => {
        const imagem = new Image();
        imagem.src = `assets/loja/${nome}.png`;
        return imagem;
    };
    const sprites = Array.from({length:4}, (_,r)=>Array.from({length:4},(_,c)=>carregar(`lojista_${r}_${c}`)));
    const piscar = carregar('lojista_blink');
    const lampiao = carregar('lampiao');
    const lampadas = [[645,267],[779,267]];
    const janelas = [[510,544],[938,544]];
    const npc = { x: 535, y: 364, largura: 72, altura: 90 };
    function atualizar(t) {
        // Percurso curto atrás do balcão: atendimento, arrumação e retorno.
        const s=(t/1000)%20;
        let dir=0, frame=0, trabalho=false;
        if (s>=7 && s<8.5) { npc.x=535-25*(s-7);dir=2;frame=Math.floor(t/145)%4; }
        else if (s>=8.5 && s<12) { npc.x=497.5;dir=3;trabalho=true; }
        else if (s>=12 && s<13.5) { npc.x=497.5+25*(s-12);dir=1;frame=Math.floor(t/145)%4; }
        else { npc.x=535;dir=s>15 && s<17?1:0; }
        return {dir,frame,trabalho,blink:dir===0 && (t%4200)>4050};
    }
    function desenhar(ctx, mapa, t, noite=0) {
        if (lampiao.naturalWidth) {
            for (const [x,y] of lampadas) {
                ctx.drawImage(lampiao,x-15,y-20,30,40);
                ctx.save();ctx.globalAlpha=.20+Math.sin(t/410+x)*.04;ctx.fillStyle='#fff0a2';ctx.fillRect(x-4,y-4,8,8);ctx.restore();
            }
        }
        const e=atualizar(t);
        const sprite=e.blink && piscar.naturalWidth?piscar:sprites[e.dir][e.frame];
        if (sprite.naturalWidth && mapa.naturalWidth) {
            const altura=npc.altura+(e.trabalho?Math.sin(t/210)*1.5:Math.sin(t/750)*.6);
            ctx.drawImage(sprite,Math.round(npc.x-npc.largura/2),Math.round(npc.y-altura),npc.largura,altura);
            // Produto manipulado na bancada durante a rotina de arrumação.
            if (e.trabalho) {
                const y=331+Math.round(Math.sin(t/280)*3);
                ctx.fillStyle='#593d28';ctx.fillRect(npc.x+16,y,14,17);
                ctx.fillStyle='#dbad65';ctx.fillRect(npc.x+18,y+2,10,12);
                ctx.fillStyle='#f8e2aa';ctx.fillRect(npc.x+20,y+3,6,4);
            }
            ctx.drawImage(mapa,435,359,195,62,435,359,195,62);
        }
        if(noite>.05) {
            ctx.save();ctx.globalAlpha=noite*.7;ctx.fillStyle='#ffe395';
            for(const [x,y] of janelas) {
                // Só ilumina o vidro entre os caixilhos existentes.
                for(const dx of [-11,3]) for(const dy of [-10,3]) ctx.fillRect(x+dx,y+dy,8,8);
            }
            ctx.restore();
        }
    }
    function abrigado(x,y) { return x>=350 && x<=1080 && y>=35 && y<=550; }
    function colide(x,y) { return Math.abs(x-npc.x)<29 && y>npc.y-20 && y<npc.y+8; }
    return {desenhar,lampadas,janelas,abrigado,colide,atualizar};
})();
