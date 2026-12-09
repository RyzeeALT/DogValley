// Câmera: tamanho do mundo independente da resolução da janela.
const camera = (() => {
    const zoomBase = 1.55;
    let zoom = zoomBase;
    let x = 0;
    let y = 0;
    let leadX=0,leadY=0;
    let telaW = 1448;
    let telaH = 1086;

    function configurar(w, h, mundoW, mundoH) {
        telaW = w;
        telaH = h;
        // Mantém a escala vertical e cobre até telas ultrawide, sem distorção.
        zoom = Math.max(zoomBase * h / mundoH, w / mundoW, h / mundoH);
    }

    function acompanhar(jogador, largura, altura, dt, imediato = false) {
        const visivelX = telaW / zoom;
        const visivelY = telaH / zoom;
        const limiteX = Math.max(0, largura - visivelX);
        const limiteY = Math.max(0, altura - visivelY);
        const dirs=[[0,1],[1,0],[-1,0],[0,-1]],dir=dirs[jogador.dir]||dirs[0];
        const lead=jogador.run?34:jogador.walk?12:0, k=imediato?1:1-Math.exp(-4*dt);
        leadX+=(dir[0]*lead-leadX)*k;leadY+=(dir[1]*lead-leadY)*k;
        const alvoX = Math.max(0, Math.min(limiteX, jogador.x - visivelX / 2 + leadX));
        const alvoY = Math.max(0, Math.min(limiteY, jogador.y - visivelY / 2 - 30 + leadY));
        const fator = imediato ? 1 : 1 - Math.exp(-7 * dt);
        x = Math.max(0, Math.min(limiteX, x + (alvoX - x) * fator));
        y = Math.max(0, Math.min(limiteY, y + (alvoY - y) * fator));
    }

    function origem() {
        // Arredonda em pixels da tela (não do mundo), evitando saltos grandes.
        return { x: Math.round(x * zoom), y: Math.round(y * zoom) };
    }

    function iniciar(ctx) {
        const o = origem();
        ctx.save();
        ctx.translate(-o.x, -o.y);
        ctx.scale(zoom, zoom);
    }

    function tela(px, py) {
        const o = origem();
        return { x: px * zoom - o.x, y: py * zoom - o.y };
    }

    return { configurar, acompanhar, iniciar, tela, get zoom() { return zoom; } };
})();
