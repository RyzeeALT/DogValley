// Água animada em pixel art. A máscara impede reflexos sobre a ponte e as margens.
const aguaAnimada = (() => {
    const camada = document.createElement('canvas');
    camada.width = 362;
    camada.height = 272;
    const ctx = camada.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const mascaras = {};
    for (const id of ['vila', 'campoSul','pradaria']) {
        const imagem = new Image();
        imagem.src = `assets/water/${id}.png`;
        mascaras[id] = imagem;
    }
    const zonas = {
        vila: [[65, 249, 233, 23, false]],
        campoSul: [[65, 0, 233, 26, false], [62, 149, 63, 41, true]], pradaria:[[226,154,94,81,true]]
    };
    function onda(x, y, largura, brilho) {
        ctx.fillStyle = `rgba(154,235,255,${brilho})`;
        ctx.fillRect(Math.round(x), Math.round(y), largura, 1);
        ctx.fillRect(Math.round(x + 2), Math.round(y - 1), Math.max(1, largura - 4), 1);
        ctx.fillStyle = 'rgba(14,87,169,.16)';
        ctx.fillRect(Math.round(x + 1), Math.round(y + 1), largura, 1);
    }
    function desenhar(destino, t, id, largura, altura, noite = 0, chuva = 0, raio = 0) {
        const mascara = mascaras[id];
        if (!mascara?.complete || !mascara.naturalWidth) return;
        ctx.clearRect(0, 0, 362, 272);
        for (const [x, y, w, h, lago] of zonas[id]) {
            for (let i = 0; i < (lago ? 23 : 38); i++) {
                const fase = i * 2.399;
                const px = x + ((i * 37 + t * (lago ? 0.003 : 0.007)) % w);
                const py = y + ((i * 13) % h) + Math.sin(t / 1050 + fase) * (1.1+chuva*.6);
                const brilho = (.08 + .17 * (1 + Math.sin(t / 650 + fase)) / 2) * (1 - chuva*.4);
                onda(px, py, 3 + i % 5, brilho);
            }
            if (lago) {
                // Ondulações concêntricas, em degraus de pixels.
                const fase = (t % 2800) / 2800;
                const r = 2 + Math.floor(fase * 8);
                ctx.fillStyle = `rgba(183,242,255,${(1 - fase) * .32})`;
                const cx = x + 28, cy = y + 20;
                ctx.fillRect(cx-r, cy-Math.ceil(r/2), r*2, 1);
                ctx.fillRect(cx-r, cy+Math.ceil(r/2), r*2, 1);
                ctx.fillRect(cx-r-1, cy-Math.ceil(r/2)+1, 1, Math.max(1,r-1));
                ctx.fillRect(cx+r, cy-Math.ceil(r/2)+1, 1, Math.max(1,r-1));
            }
        }
        // Reflexos fragmentados do céu, deslocados pela correnteza.
        for (const [x,y,w,h,lago] of zonas[id]) {
            const centro = x+w*(noite>.5?.62:.32);
            for(let i=0;i<Math.min(h,22);i+=2) {
                const oscilacao=Math.sin(t/390+i*.8)*3;
                const larguraReflexo=3+((i*7)%9);
                ctx.fillStyle=noite>.5?'rgba(187,213,255,.20)':'rgba(255,236,179,.20)';
                ctx.fillRect(Math.round(centro+oscilacao-larguraReflexo/2),y+i,larguraReflexo,1);
            }
        }
        if (raio>0) { ctx.fillStyle=`rgba(219,239,255,${raio*.85})`;ctx.fillRect(0,0,362,272); }
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(mascara, 0, 0, 362, 272);
        ctx.globalCompositeOperation = 'source-over';
        destino.save();
        destino.imageSmoothingEnabled = false;
        destino.drawImage(camada, 0, 0, largura, altura);
        destino.restore();
    }
    return { desenhar };
})();
