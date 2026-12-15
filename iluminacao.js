// DogValley — sombras e iluminação em resolução reduzida.
const iluminacao = (() => {
    const camada = document.createElement('canvas');
    camada.width = 362;
    camada.height = 272;
    const luz = camada.getContext('2d');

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

    // Sombra projetada pela posição do sol, além da sombra de contato.
    function projetada(ctx, x, y, largura, altura, sol, noite, chuva) {
        const opacidade = (1-noite)*(1-chuva*.75)*.16;
        if (opacidade < .01 || sol.altura <= 0) return;
        const tamanho = Math.min(altura*.50, altura*(.06+(1-sol.altura)*.44));
        const dx = -sol.x*tamanho, dy = tamanho*.32;
        // Sombra contínua no chão: segmentos pixelados, não um trapézio solto.
        ctx.save();ctx.fillStyle='#283b29';ctx.globalAlpha=opacidade*.65;
        const snap=v=>Math.round(v/4)*4;
        ctx.beginPath();
        for(let i=0;i<=10;i++){const f=i/10,cx=snap(x+dx*f),cy=snap(y+dy*f),w=Math.max(8,snap(largura*(.28+.24*Math.sin(Math.PI*f))*(1-f*.6)));ctx.rect(cx-w/2,cy-6,w,12);}
        ctx.fill();ctx.restore();
    }

    function aplicar(ctx, tempo, largura, altura, lanternas = [], noite = 0, chuva = 0, interior = null, raio = 0, janelas = []) {
        luz.clearRect(0, 0, camada.width, camada.height);
        // Luz quente do dia, com uma vinheta muito discreta.
        const ambiente = luz.createLinearGradient(0, 0, 362, 272);
        ambiente.addColorStop(0, 'rgba(255,222,142,0.065)');
        ambiente.addColorStop(1, 'rgba(34,65,73,0.055)');
        luz.fillStyle = ambiente;
        luz.fillRect(0, 0, 362, 272);
        // Sombra azul ao entardecer; o interior permanece acolhedor.
        luz.fillStyle = `rgba(21,36,76,${noite * .48 + chuva * .10})`;
        luz.fillRect(0, 0, 362, 272);
        // Iluminação da loja em coordenadas fixas do cenário. Entrar ou sair
        // não muda instantaneamente a iluminação do resto da vila.
        if (interior) {
            luz.save();
            luz.beginPath();
            // Contorno interno abaixo do toldo, até a frente do piso.
            luz.moveTo(401 / 4, 185 / 4);
            luz.lineTo(605 / 4, 185 / 4);
            luz.lineTo(605 / 4, 164 / 4);
            luz.lineTo(789 / 4, 164 / 4);
            luz.lineTo(789 / 4, 185 / 4);
            luz.lineTo(1046 / 4, 185 / 4);
            luz.lineTo(1046 / 4, 494 / 4);
            luz.lineTo(774 / 4, 494 / 4);
            luz.lineTo(774 / 4, 539 / 4);
            luz.lineTo(675 / 4, 539 / 4);
            luz.lineTo(675 / 4, 494 / 4);
            luz.lineTo(401 / 4, 494 / 4);
            luz.closePath();
            luz.clip();
            luz.clearRect(0, 0, camada.width, camada.height);
            luz.fillStyle = `rgba(77,43,30,${.035 + noite * .14 + chuva * .035})`;
            luz.fillRect(0, 0, camada.width, camada.height);
            for (const [x, y] of interior) {
                const px = x / 4, py = y / 4;
                const raio = 51;
                const brilho = .055 + noite * .20 + Math.sin(tempo / 520 + x) * .010;
                const halo = luz.createRadialGradient(px, py, 0, px, py, raio);
                halo.addColorStop(0, `rgba(255,224,140,${brilho})`);
                halo.addColorStop(.55, `rgba(255,184,80,${.025+noite*.08})`);
                halo.addColorStop(1, 'rgba(255,184,80,0)');
                luz.fillStyle = halo;
                luz.fillRect(px - raio, py - raio, raio * 2, raio * 2);
            }
            luz.restore();
        }
        // Halos suaves e pixelados, sem cobrir a interface.
        for (const [x, y] of lanternas) {
            const px = x / 4;
            const py = y / 4;
            const pulso = 0.18 + noite * .42 + 0.035 * Math.sin(tempo / 520 + x);
            const halo = luz.createRadialGradient(px, py, 1, px, py, 20);
            halo.addColorStop(0, `rgba(255,225,120,${pulso})`);
            halo.addColorStop(0.4, `rgba(255,190,65,${.10 + noite * .18})`);
            halo.addColorStop(1, 'rgba(255,190,65,0)');
            luz.fillStyle = halo;
            luz.fillRect(px - 20, py - 20, 40, 40);
        }
        // Luz quente que escapa das janelas da fachada.
        for (const [x,y] of janelas) {
            const px=x/4,py=y/4;
            const halo=luz.createRadialGradient(px,py,1,px,py,14);
            halo.addColorStop(0,`rgba(255,205,112,${noite*.32})`);
            halo.addColorStop(1,'rgba(255,205,112,0)');
            luz.fillStyle=halo;luz.fillRect(px-14,py-14,28,28);
        }
        if (raio > 0) {
            luz.fillStyle=`rgba(208,225,255,${raio})`;
            luz.fillRect(0,0,362,272);
        }
        // A luz atravessa os sprites e o cenário na mesma camada.
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(camada, 0, 0, largura, altura);
        ctx.restore();
    }

    function contatoAnimal(ctx,x,y,jump=0) {
        const width = jump > 8 ? 20 : 28;
        x = Math.round(x/2)*2;
        y = Math.round(y/2)*2;
        ctx.save();
        ctx.fillStyle = "#292717";
        ctx.globalAlpha = jump > 8 ? .09 : .14;
        ctx.beginPath();
        ctx.rect(x-width/2+4,y-4,width-8,8);
        ctx.rect(x-width/2,y-2,width,4);
        ctx.fill();
        ctx.restore();
    }
    return { sombra, contatoAnimal, projetada, aplicar };
})();
