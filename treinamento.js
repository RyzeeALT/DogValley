// Treinamento de agilidade — Campo do Sul, sem dependência dos menus.
const treinamento = (() => {
    const estacao = { x: 1030, y: 498 };
    const cao = { x: 1030, y: 397, t: 1, dir: 3, walk: false, salto: 0 };
    const duracao = 2200;
    const janelaInicio = 1050;
    const janelaFim = 1660;
    const total = 3;
    let xp = 0;
    let sessoes = 0;
    let maxXp = 0, maxSessoes = 0;
    let sessao = null;
    let aviso = '';
    let perfil = null;
    let candidato = null;
    function escolher(dog) { candidato=dog; }
    const nome = () => perfil?.nome || candidato?.nome || 'Max';

    function carregar(dados = {}) {
        xp = Math.max(0, Math.floor(Number(dados?.xp) || 0));
        sessoes = Math.max(0, Math.floor(Number(dados?.sessoes) || 0));
        maxXp = Math.max(0, Math.min(xp, Math.floor(Number(dados?.maxXp ?? xp) || 0)));
        maxSessoes = Math.max(0, Math.min(sessoes, Math.floor(Number(dados?.maxSessoes ?? sessoes) || 0)));
        cancelar();
    }

    // Totais preservam conquistas antigas; Max e cada cão têm XP independente.
    function dados() { return { xp, sessoes, maxXp, maxSessoes }; }
    function nivel() { return 1 + Math.floor(maxXp / 50); }
    function perto(p) { return Math.hypot(p.x - estacao.x, p.y - estacao.y) < 82; }
    function ativo() { return sessao !== null; }
    function cancelar() {
        sessao = null; perfil=null; candidato=null;
        Object.assign(cao, { x: 1030, y: 397, t:1, dir: 3, walk: false, salto: 0 });
        aviso = '';
    }

    function acao(p) {
        if (!perto(p)) return null;
        return { type: 'training', label: ativo() ? 'Comandar salto' : 'Treinar '+nome() };
    }

    function iniciarRodada(t) {
        sessao.inicio = t;
        sessao.origem = cao.y;
        sessao.destino = cao.y > 330 ? 287 : 397;
        sessao.resposta = null;
        sessao.fase = 'comando';
        cao.dir = sessao.destino < cao.y ? 3 : 0;
        cao.walk = false;
        cao.salto = 0;
        aviso = `Pressione ${tecnicos.hint('e')} quando o marcador entrar na faixa verde!`;
    }

    function comando(t, p) {
        if (!perto(p)) return '';
        if (!sessao) {
            perfil=candidato ? {...candidato} : null;
            if(perfil)cao.t=perfil.tipo;
            sessao = { rodada: 1, acertos: 0 };
            iniciarRodada(t);
            return `Treino de ${nome()}: acerte os três saltos com ${tecnicos.hint('e')}.`;
        }
        if (sessao.fase !== 'comando' || sessao.resposta !== null) return '';
        const tempo = t - sessao.inicio;
        sessao.resposta = tempo >= janelaInicio && tempo <= janelaFim;
        if (sessao.resposta) {
            sessao.acertos++;
            aviso = `Ótimo comando! ${nome()} está saltando.`;
        } else {
            aviso = tempo < janelaInicio ? 'Cedo demais! Aguarde o verde.' : 'Tarde demais!';
        }
        sessao.fase = 'salto';
        sessao.inicio = t;
        return aviso;
    }

    // Atualiza somente a região ativa. Recompensa é entregue uma única vez.
    function atualizar(t, p) {
        if (!sessao) return null;
        if (!perto(p)) {
            cancelar();
            return { mensagem: 'Treino cancelado. Volte ao cercado para tentar novamente.' };
        }
        if (sessao.fase === 'comando') {
            if (t - sessao.inicio >= duracao) {
                sessao.resposta = false;
                sessao.fase = 'salto';
                sessao.inicio = t;
                aviso = 'Tempo esgotado!';
            }
            return null;
        }
        const progresso = Math.min(1, (t - sessao.inicio) / 850);
        if (sessao.resposta) {
            cao.y = sessao.origem + (sessao.destino - sessao.origem) * progresso;
            cao.salto = Math.sin(progresso * Math.PI) * 42;
            cao.walk = progresso < 1;
        }
        if (progresso < 1) return null;
        cao.walk = false;
        cao.salto = 0;
        if (sessao.rodada < total) {
            sessao.rodada++;
            iniciarRodada(t);
            return null;
        }
        const acertos = sessao.acertos;
        const anterior = perfil ? 1+Math.floor(perfil.xp/50) : nivel();
        const id = perfil?.id ?? null; const nomeTreino=nome();
        const novoNivel = perfil ? 1+Math.floor((perfil.xp+acertos*10)/50) : 1+Math.floor((maxXp+acertos*10)/50);
        xp += acertos * 10;
        sessoes++;
        if(id===null){maxXp+=acertos*10;maxSessoes++;}
        sessao = null;
        aviso = '';
        perfil=null; cao.t=1;
        return { dog:id, xp:acertos*10, moedas: acertos * 3, mensagem: `Treino: ${acertos}/3 acertos · +${acertos * 10} XP · +${acertos * 3} moedas${novoNivel > anterior ? ' · '+nomeTreino+' subiu de nível!' : ''}` };
    }

    function renderizar(ctx, t) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 18px DogValleyPixel, monospace';
        const x = 1030;
        const y = 210;
        ctx.fillStyle = '#302018';
        ctx.fillRect(x - 112, y - 22, 224, ativo() ? 84 : 32);
        ctx.fillStyle = '#b87540';
        ctx.fillRect(x - 109, y - 19, 218, ativo() ? 78 : 26);
        ctx.fillStyle = '#f9e6b4';
        ctx.fillRect(x - 105, y - 15, 210, ativo() ? 70 : 18);
        ctx.fillStyle = '#4d3223';
        const f=perfil||candidato; const exp=f?f.xp:maxXp;
        ctx.fillText(`${nome().toUpperCase()} · NV ${1+Math.floor(exp/50)} · ${exp%50}/50 XP`, x, y - 6);
        if (sessao) {
            ctx.font = 'bold 16px DogValleyPixel, monospace';
            ctx.fillText(`SALTO ${sessao.rodada}/${total} · ${sessao.acertos} OK`, x, y + 14);
            if (sessao.fase === 'comando') {
                const w = 192;
                const left = x - w / 2;
                ctx.fillStyle = '#805b37';
                ctx.fillRect(left, y + 28, w, 14);
                ctx.fillStyle = '#72a44d';
                ctx.fillRect(left + w * janelaInicio / duracao, y + 28, w * (janelaFim - janelaInicio) / duracao, 14);
                ctx.fillStyle = '#fff5d4';
                const m = left + Math.min(1, Math.max(0, (t - sessao.inicio) / duracao)) * (w - 4);
                ctx.fillRect(Math.round(m), y + 24, 4, 22);
            } else {
                ctx.fillStyle = sessao.resposta ? '#365d32' : '#9b4635';
                ctx.fillText(sessao.resposta ? 'ACERTOU!' : 'TENTE DE NOVO', x, y + 39);
            }
        }
        ctx.restore();
    }

    return { estacao, cao, carregar, dados, perto, ativo, cancelar, acao, comando, atualizar, renderizar, escolher, participante:()=>perfil?.id ?? null };
})();
