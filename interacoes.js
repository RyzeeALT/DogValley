// Objetos interativos do cenário. Coordenadas em pixels do mundo, não da câmera.
const interacoes = (() => {
    const objetos = {
        vila: {
            bancos: [
                { x: 455, y: 886, acesso: { x: 455, y: 923 } },
                { x: 985, y: 886, acesso: { x: 985, y: 923 } }
            ],
            placas: [
                { x: 130, y: 692, titulo: 'Vila Central', linhas: ['Norte: Pet Shop e praça central.', 'Sul: ponte para o Campo do Sul.'] },
                { x: 1065, y: 698, titulo: 'Caminhos da vila', linhas: ['Oeste: praça e Pet Shop.', 'Sul: Campo do Sul, pela ponte.'] }
            ]
        },
        campoSul: {
            bancos: [
                { x: 552, y: 374, acesso: { x: 552, y: 402 } },
                { x: 964, y: 698, acesso: { x: 964, y: 728 } }
            ],
            placas: [
                { x: 832, y: 427, titulo: 'Treinamento do Max', linhas: ['Área de agilidade a leste.', 'Siga até a entrada do cercado.', 'Pressione E no ponto de treino.'] },
                { x: 1198, y: 652, titulo: 'Campo do Sul', linhas: ['Norte: ponte para a Vila Central.', 'Nordeste: treinamento de agilidade do Max.', 'Sudoeste: lago e área de descanso.'] }
            ]
        }
    };
    Object.assign(objetos,{"residencial":{"bancos":[{"x":450,"y":868,"acesso":{"x":450,"y":887}},{"x":994,"y":868,"acesso":{"x":994,"y":887}}],"placas":[{"x":576,"y":568,"titulo":"Bairro das Patas","linhas":["Norte: sua casa.","Oeste: Vila Central.","Leste: Bosque dos Achados."]}]},"bosque":{"bancos":[{"x":1060,"y":732,"acesso":{"x":1060,"y":776}}],"placas":[{"x":336,"y":696,"titulo":"Bosque dos Achados","linhas":["Oeste: Bairro das Patas.","Sul: Pradaria do Lago.","Nordeste: clareira da madeira."]}]},"pradaria":{"bancos":[{"x":768,"y":880,"acesso":{"x":768,"y":924}}],"placas":[{"x":620,"y":448,"titulo":"Pradaria do Lago","linhas":["Norte: Bosque dos Achados.","Oeste: Campo do Sul.","Leste: lago e píer."]}]},"casa":{"bancos":[],"placas":[]}});
    objetos.vila.placas[1].linhas=["Oeste: praça e Pet Shop.","Sul: Campo do Sul, pela ponte.","Leste: Bairro das Patas."];
    objetos.campoSul.placas[1].linhas.push("Leste: Pradaria do Lago.");
    objetos.vila.bancos=[{x:454,y:875,dir:3,acesso:{x:454,y:833}},{x:986,y:875,dir:3,acesso:{x:986,y:833}}];
    objetos.residencial.bancos=[{x:450,y:854,dir:3,acesso:{x:450,y:807}},{x:994,y:854,dir:3,acesso:{x:994,y:807}}];
    objetos.campoSul.bancos[1]={x:964,y:685,dir:3,acesso:{x:964,y:631}};
    objetos.bosque.bancos=[{x:1062,y:720,dir:3,acesso:{x:1062,y:671}}];
    objetos.pradaria.bancos=[{x:1266,y:600,dir:0,acesso:{x:1266,y:642}}];
    let descanso = null;
    let leitura = null;
    const sprite = new Image();
    sprite.src = 'assets/sit/sit_down.png';
    const costas=new Image();costas.src="assets/world262/sit_up.png";
    const distancia = (p, o) => Math.hypot(p.x-o.x, p.y-o.y);
    function bloqueado() { return descanso !== null || leitura !== null; }
    function acao(p, id) {
        if (leitura) return { type: 'closeSign', label: 'Fechar placa', anchor: leitura };
        if (descanso) return descanso.fase === 'sentado' ? { type: 'stand', label: 'Levantar', anchor: descanso.banco } : null;
        const { bancos, placas } = objetos[id] || {bancos:[],placas:[]};
        const candidatos = [
            ...bancos.filter(b => distancia(p,b.acesso) <= 48).map(b => ({ type: 'sit', label: 'Sentar', anchor: b, d: distancia(p,b.acesso) })),
            ...placas.filter(o => distancia(p,o) <= 85).map(o => ({ type: 'sign', label: 'Ler placa', anchor: o, d: distancia(p,o) }))
        ];
        return candidatos.sort((a,b) => a.d-b.d)[0] || null;
    }
    function executar(acao, p, t, valid) {
        if (acao.type === 'sign') {
            leitura = acao.anchor;
            return leitura.titulo;
        }
        if (acao.type === 'closeSign') { leitura = null; return 'Continue explorando!'; }
        if (acao.type === 'sit') {
            const banco = acao.anchor;
            if (!valid(banco.acesso.x,banco.acesso.y)) return 'Este banco está bloqueado.';
            descanso = { banco, origem: {x:p.x,y:p.y}, retorno: {...banco.acesso}, inicio:t, fase:'sentando' };
            p.dir = banco.dir??0;
            return 'Descansando no banco...';
        }
        if (acao.type === 'stand' && descanso?.fase === 'sentado') {
            const destino = valid(descanso.retorno.x, descanso.retorno.y) ? descanso.retorno : descanso.origem;
            if (!valid(destino.x,destino.y)) return 'Não há espaço para levantar.';
            descanso.destino = destino;
            descanso.inicio = t;
            descanso.fase = 'levantando';
            return 'Levantando...';
        }
        return '';
    }
    function atualizar(p,t) {
        if (!descanso || descanso.fase === 'sentado') return;
        const a = Math.max(0,Math.min(1,(t-descanso.inicio)/230));
        const f = a*a*(3-2*a);
        const entrando = descanso.fase === 'sentando';
        const de = entrando ? descanso.origem : descanso.banco;
        const para = entrando ? descanso.banco : descanso.destino;
        p.x = de.x + (para.x-de.x)*f;
        p.y = de.y + (para.y-de.y)*f;
        if (a===1) {
            if (entrando) descanso.fase = 'sentado';
            else descanso = null;
        }
    }
    function pose(t) {
        if (!descanso) return null;
        const a = Math.max(0,Math.min(1,(t-descanso.inicio)/230));
        const f = descanso.fase === 'sentado' ? 1 : descanso.fase === 'sentando' ? a : 1-a;
        return { sprite:descanso.banco.dir===3&&costas.naturalWidth?costas:sprite, altura: 90-12*f, sentado: f>=.5 };
    }
    function fechar(p,t,valid) {
        if (leitura) { leitura=null; return true; }
        if (descanso?.fase === 'sentado') { executar({type:'stand'},p,t,valid); return true; }
        return Boolean(descanso);
    }
    function limpar(p,valid) {
        if (descanso) {
            const q=valid(descanso.retorno.x,descanso.retorno.y)?descanso.retorno:descanso.origem;
            p.x=q.x; p.y=q.y;
        }
        descanso=null; leitura=null;
    }
    // Caixa de diálogo no canvas, sem alterar os menus HTML compartilhados.
    function desenharPlaca(ctx,W,H) {
        if (!leitura) return;
        const w = Math.min(650, W - 28);
        const margem = 20;
        ctx.save();
        ctx.font = '16px DogValleyPixel, monospace';
        const linhas = [];
        for (const texto of leitura.linhas) {
            let linha = '';
            for (const palavra of texto.split(' ')) {
                const teste = linha ? linha + ' ' + palavra : palavra;
                if (linha && ctx.measureText(teste).width > w - margem * 2) {
                    linhas.push(linha);
                    linha = palavra;
                } else linha = teste;
            }
            linhas.push(linha);
        }
        const h = 88 + linhas.length * 23;
        const x = (W - w) / 2, y = Math.max(8, (H - h) / 2);
        ctx.fillStyle = '#302018'; ctx.fillRect(x+5,y+5,w,h);
        ctx.fillStyle = '#302018'; ctx.fillRect(x,y,w,h);
        ctx.fillStyle = '#b87540'; ctx.fillRect(x+3,y+3,w-6,h-6);
        ctx.fillStyle = '#e4a75e'; ctx.fillRect(x+5,y+5,w-10,h-10);
        ctx.fillStyle = '#81502f'; ctx.fillRect(x+8,y+8,w-16,h-16);
        ctx.fillStyle = '#f9e6b4'; ctx.fillRect(x+11,y+11,w-22,h-22);
        ctx.fillStyle = '#563723'; ctx.font = 'bold 20px DogValleyPixel, monospace';
        ctx.fillText(leitura.titulo,x+margem,y+32,w-margem*2);
        ctx.font = '16px DogValleyPixel, monospace';
        linhas.forEach((linha,i)=>ctx.fillText(linha,x+margem,y+58+i*23));
        ctx.font = 'bold 13px DogValleyPixel, monospace'; ctx.textAlign = 'right';
        ctx.fillText(`${tecnicos.hint('e')} / ESC · Fechar`,x+w-margem,y+h-16);
        ctx.restore();
    }
    // Ao salvar sentado, restaura o jogador em pé na frente do banco.
    function posicaoSegura(p, valid) {
        if (!descanso) return { x:p.x, y:p.y };
        return valid(descanso.retorno.x, descanso.retorno.y) ? {...descanso.retorno} : {...descanso.origem};
    }
    return { acao, executar, atualizar, pose, bloqueado, fechar, limpar, desenharPlaca, posicaoSegura };
})();
