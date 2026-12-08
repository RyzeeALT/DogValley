// Câmera do DogValley: coordenadas do mundo independentes da tela.
const camera = (() => {
    const zoom = 1.55;
    let x = 0;
    let y = 0;

    function acompanhar(jogador, largura, altura, dt, imediato = false) {
        const visivelX = largura / zoom;
        const visivelY = altura / zoom;
        const alvoX = Math.max(0, Math.min(largura - visivelX, jogador.x - visivelX / 2));
        const alvoY = Math.max(0, Math.min(altura - visivelY, jogador.y - visivelY / 2 - 30));
        const fator = imediato ? 1 : 1 - Math.exp(-9 * dt);
        x += (alvoX - x) * fator;
        y += (alvoY - y) * fator;
    }

    function iniciar(ctx) {
        ctx.save();
        ctx.scale(zoom, zoom);
        ctx.translate(-Math.round(x), -Math.round(y));
    }

    function tela(px, py) {
        return { x: (px - Math.round(x)) * zoom, y: (py - Math.round(y)) * zoom };
    }

    return { acompanhar, iniciar, tela, zoom };
})();
