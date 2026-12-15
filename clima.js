// Relógio do mundo, chuva, poças visuais e pegadas. Sem dependência da hora real.
const clima = (() => {
    let minutos = 8 * 60, dia = 1, acumuloNeve = 0;
    let tempo = 0, chuva = false, intensidade = 0, proximaMudanca = 70;
    let ultimaPegada = 0, lado = 1;
    const pegadas = [];
    // Partículas em coordenadas do mundo: cada gota possui um ponto de impacto.
    const gotas = [];
    const impactos = [];
    let acumulador = 0;
    const MAX_GOTAS = 180;
    const MAX_IMPACTOS = 100;
    const limitar = (n, min, max) => Math.max(min, Math.min(max, n));
    function sol() {
        const fase = (minutos / 60 - 6) / 12 * Math.PI;
        return { x: -Math.cos(fase), altura: Math.max(0, Math.sin(fase)) };
    }
    function noite() {
        const hora = minutos / 60;
        return limitar((Math.abs(hora - 12) - 4.5) / 4, 0, 1);
    }
    function atualizar(dt) {
        tempo += dt;
        passarMinutos(dt * 1.2); // 20 minutos reais = 1 dia de jogo.
        if (tempo >= proximaMudanca) {
            chuva = !chuva;
            proximaMudanca = tempo + (chuva ? 25 + Math.random() * 20 : 65 + Math.random() * 40);
        }
        intensidade += ((chuva ? 1 : 0) - intensidade) * (1 - Math.exp(-1.6 * dt));
        acumuloNeve = nevando() ? limitar(acumuloNeve + dt * (neveIntensidade() > .08 ? neveIntensidade()/32 : -1/180),0,1) : 0;

    }
    function alternarChuva() { chuva = !chuva; proximaMudanca = tempo + (chuva ? 35 : 80); return chuva; }
    const nomes=['primavera','verao','outono','inverno'];
    const nomesExibicao=['Primavera','Verão','Outono','Inverno'];
    function passarMinutos(delta){const total=minutos+delta;dia+=Math.floor(total/1440);minutos=total%1440;}
    function estacao(){return nomes[Math.floor((dia-1)/28)%4];}
    function calendario(){return {dia,ano:1+Math.floor((dia-1)/112),diaEstacao:(dia-1)%28+1,estacao:estacao(),nome:nomesExibicao[Math.floor((dia-1)/28)%4]};}
    function dormir(){dia++;minutos=480;}
    function avancar() { passarMinutos(360); }
    function proximaEstacao(){dia+=28-(dia-1)%28;minutos=480;acumuloNeve=0;limpar();}
    function nevando(){return estacao()==='inverno';}
    function neveIntensidade(){return nevando()?intensidade:0;}
    function hora() { return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(Math.floor(minutos % 60)).padStart(2, '0')}`; }
    function rastros(ctx, p, estrada, t, id) {
        if (p.walk && ((nevando() && id!=='casa' && !regioes[id].agua(p.x,p.y)) || estrada(p.x, p.y) || polimento.poco(p.x,p.y,id)) && t - ultimaPegada > (p.run ? 95 : 165)) {
            lado *= -1;
            const lateral = p.dir === 0 || p.dir === 3;
            pegadas.push({ x: p.x + (lateral ? lado * 9 : 0), y: p.y + (lateral ? 0 : lado * 6), dir: p.dir, t, wet:polimento.poco(p.x,p.y,id) });
            ultimaPegada = t;
        }
        while (pegadas.length && (t - pegadas[0].t > 3800 || pegadas.length > 36)) pegadas.shift();
        ctx.save();
        for (const f of pegadas) {
            ctx.fillStyle=nevando()&&id!=='casa'?'#829eaf':f.wet?'#9db9c0':'#976541';
            ctx.globalAlpha = .37 * Math.max(0, 1 - (t - f.t) / 3800) * (1 - intensidade * .65);
            const x = Math.round(f.x / 3) * 3, y = Math.round(f.y / 3) * 3;
            const vertical = f.dir === 0 || f.dir === 3;
            ctx.fillRect(x - 3, y - 3, vertical ? 6 : 9, vertical ? 9 : 6);
            ctx.fillRect(x - 2, y - 5, vertical ? 4 : 6, 3);
        }
        ctx.restore();
    }
    function atualizarChuva(dt, w, h, regiao, abrigado) {
        if(nevando()){gotas.length=0;impactos.length=0;acumulador=0;return;}
        acumulador += dt * intensidade * 170;
        while (acumulador >= 1) {
            acumulador -= 1;
            if (gotas.length >= MAX_GOTAS) continue;
            const x = Math.random() * w;
            const y = Math.random() * h;
            if (abrigado(x, y)) continue;
            gotas.push({ x, y, altura: 120 + Math.random() * 220,
                velocidade: 520 + Math.random() * 180 });
        }
        for (let i = gotas.length - 1; i >= 0; i--) {
            const d = gotas[i];
            d.altura -= d.velocidade * dt;
            if (d.altura > 0) continue;
            gotas.splice(i, 1);
            if (impactos.length >= MAX_IMPACTOS || abrigado(d.x, d.y)) continue;
            const naAgua = regiao === 'vila'
                ? d.y > 1033 && d.x > 280 && d.x < 1180 && (d.x < 638 || d.x > 810)
                : regiao === 'pradaria' ? regioes.pradaria.agua(d.x,d.y) : regiao === 'campoSul' && ((d.y < 43 && d.x > 280 && d.x < 1170 && (d.x < 638 || d.x > 810))
                    || ((d.x - 370) / 112) ** 2 + ((d.y - 678) / 68) ** 2 < .82);
            impactos.push({ x: d.x, y: d.y, idade: 0, agua: naAgua || polimento.poco(d.x, d.y, regiao) });
        }
        for (let i = impactos.length - 1; i >= 0; i--) {
            impactos[i].idade += dt;
            if (impactos[i].idade > (impactos[i].agua ? .48 : .30)) impactos.splice(i, 1);
        }
    }
    function desenharImpactos(ctx) {
        ctx.save();
        for (const f of impactos) {
            const a = f.idade / (f.agua ? .48 : .30);
            const x = Math.round(f.x / 2) * 2, y = Math.round(f.y / 2) * 2;
            const r = 2 + Math.floor(a * 5) * 2;
            ctx.globalAlpha = intensidade * (1 - a) * .65;
            ctx.fillStyle = f.agua ? '#c6f6ff' : '#d1e4de';
            // Ondulação de contato, achatada pela perspectiva.
            ctx.fillRect(x - r, y - 2, r * 2, 2);
            ctx.fillRect(x - r, y + 2, r * 2, 2);
            if(f.agua){ctx.fillRect(x-r-2,y,2,2);ctx.fillRect(x+r,y,2,2);}
            if (!f.agua) {
                const arco = Math.round(Math.sin(a * Math.PI) * 8);
                ctx.fillRect(x - r, y - arco - 3, 2, 3);
                ctx.fillRect(x + r, y - arco - 2, 2, 2);
            }
        }
        ctx.restore();
    }
    function desenharChuva(ctx, abrigado) {
        if (intensidade < .01) return;
        ctx.save();
        ctx.fillStyle = '#cce5f1';
        ctx.globalAlpha = intensidade * .53;
        for (const d of gotas) {
            const x = Math.round((d.x - d.altura * .16) / 2) * 2;
            const y = Math.round((d.y - d.altura) / 2) * 2;
            // Evita atravessar a fachada, mesmo quando a gota cai à frente da loja.
            if (abrigado(x, y) || abrigado(x - 2, y - 10)) continue;
            ctx.fillRect(x, y, 2, 8);
            ctx.fillRect(x - 2, y - 9, 2, 10);
            ctx.fillRect(x - 4, y - 14, 2, 6);
        }
        ctx.restore();
    }
    function hud(ctx, w, h, somAtivo) {
        const x = w - 154, y = 57;
        ctx.save(); ctx.fillStyle = '#24352add'; ctx.fillRect(x, y, 142, 42);
        ctx.strokeStyle = '#d3c186'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 142, 42);
        ctx.fillStyle = '#fff1c7'; ctx.font = 'bold 15px DogValleyPixel, monospace'; ctx.textAlign = 'center';
        ctx.fillText(`${hora()} ${chuva ? 'CHUVA' : noite() > .65 ? 'NOITE' : 'DIA'}`, x + 71, y + 18);
        ctx.font = '12px DogValleyPixel, monospace'; ctx.fillText(`N: som ${somAtivo ? 'ON' : 'OFF'}`, x + 71, y + 34); ctx.restore();
    }
    function limpar() { pegadas.length = 0; gotas.length = 0; impactos.length = 0; acumulador = 0; ultimaPegada = 0; }
    function dados() { return { minutos, dia, chuva, intensidade, acumuloNeve }; }
    function carregar(dados = {}) {
        minutos = Number.isFinite(dados?.minutos) ? ((dados.minutos % 1440) + 1440) % 1440 : 480;
        dia = Number.isSafeInteger(dados?.dia) ? limitar(dados.dia,1,1000000000) : 1;
        chuva = dados?.chuva === true;
        intensidade = Number.isFinite(dados?.intensidade) ? limitar(dados.intensidade,0,1) : 0;
        acumuloNeve=nevando()?limitar(Number(dados?.acumuloNeve)||0,0,1):0;
        tempo=0; proximaMudanca=chuva?35:70; limpar();
    }
    return { dados, carregar, dormir, atualizar, estacao, calendario, proximaEstacao, nevando, neveIntensidade, acumuloNeve:()=>acumuloNeve, noite, sol, intensidade: () => intensidade, alternarChuva, avancar, hora, rastros, atualizarChuva, desenharImpactos, desenharChuva, hud, limpar };
})();
