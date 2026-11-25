// DogValley — sombras e iluminação em resolução reduzida.
const iluminacao = (() => {
    const camada = document.createElement('canvas');
    camada.width = 362;
    camada.height = 272;
    const luz = camada.getContext('2d');
    const lanternas = [[516,630],[934,630],[609,918],[830,918],[646,493],[794,493]];

    // Sombra de contato em degraus de pixels, ancorada no chão.
    function sombra(ctx, x, y, largura, salto = 0) {
        ctx.save();
        const escala = Math.max(0.65, 1 - salto / 65);
        const w = Math.round(largura * escala / 4) * 4;
        x = Math.round(x / 4) * 4;
        y = Math.round(y / 4) * 4;
        ctx.fillStyle = '#20251a';
        ctx.globalAlpha = 0.16;
        ctx.fillRect(x - w / 2 + 4, y - 8, w, 12);
        ctx.fillRect(x - w / 2 + 12, y - 12, w - 16, 20);
        ctx.globalAlpha = 0.16 * escala;
        ctx.fillRect(x - w / 2 + 8, y - 4, w - 12, 8);
        ctx.restore();
    }

    function aplicar(ctx, tempo, largura, altura) {
        luz.clearRect(0, 0, camada.width, camada.height);
        // Luz quente do dia, com uma vinheta muito discreta.
        const ambiente = luz.createLinearGradient(0, 0, 362, 272);
        ambiente.addColorStop(0, 'rgba(255,222,142,0.065)');
        ambiente.addColorStop(1, 'rgba(34,65,73,0.055)');
        luz.fillStyle = ambiente;
        luz.fillRect(0, 0, 362, 272);
        // Halos suaves e pixelados, sem cobrir a interface.
        for (const [x, y] of lanternas) {
            const px = x / 4;
            const py = y / 4;
            const pulso = 0.21 + 0.035 * Math.sin(tempo / 520 + x);
            const halo = luz.createRadialGradient(px, py, 1, px, py, 20);
            halo.addColorStop(0, `rgba(255,225,120,${pulso})`);
            halo.addColorStop(0.4, 'rgba(255,190,65,0.10)');
            halo.addColorStop(1, 'rgba(255,190,65,0)');
            luz.fillStyle = halo;
            luz.fillRect(px - 20, py - 20, 40, 40);
        }
        // A luz atravessa os sprites e o cenário na mesma camada.
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(camada, 0, 0, largura, altura);
        ctx.restore();
    }

    return { sombra, aplicar };
})();
