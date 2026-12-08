// Árvores extraídas do mapa original: camadas independentes e ordenação por profundidade.
const vegetacao = (() => {
    const dados = {
    "vila": [
        {
            "asset": "vegetacao/vila_0",
            "x": 24,
            "y": 0,
            "w": 150,
            "h": 166,
            "base": 161,
            "cx": 99,
            "old": [
                22,
                0
            ]
        },
        {
            "asset": "vegetacao/vila_1",
            "x": 262,
            "y": 0,
            "w": 148,
            "h": 120,
            "base": 115,
            "cx": 336,
            "old": [
                260,
                0
            ]
        },
        {
            "asset": "vegetacao/vila_2",
            "x": 132,
            "y": 96,
            "w": 158,
            "h": 174,
            "base": 265,
            "cx": 211,
            "old": [
                132,
                105
            ]
        },
        {
            "asset": "vegetacao/vila_3",
            "x": 44,
            "y": 250,
            "w": 154,
            "h": 170,
            "base": 407,
            "cx": 121,
            "old": [
                22,
                250
            ]
        },
        {
            "asset": "vegetacao/vila_4",
            "x": 940,
            "y": 0,
            "w": 140,
            "h": 94,
            "base": 89,
            "cx": 1010,
            "old": [
                935,
                0
            ]
        },
        {
            "asset": "vegetacao/vila_5",
            "x": 1192,
            "y": 16,
            "w": 158,
            "h": 166,
            "base": 177,
            "cx": 1271,
            "old": [
                1170,
                10
            ]
        },
        {
            "asset": "vegetacao/vila_6",
            "x": 1300,
            "y": 96,
            "w": 148,
            "h": 156,
            "base": 247,
            "cx": 1374,
            "old": [
                1300,
                95
            ]
        },
        {
            "asset": "vegetacao/vila_7",
            "x": 1064,
            "y": 250,
            "w": 140,
            "h": 164,
            "base": 404,
            "cx": 1134,
            "old": [
                1030,
                250
            ]
        },
        {
            "asset": "vegetacao/vila_8",
            "x": 1048,
            "y": 488,
            "w": 124,
            "h": 150,
            "base": 626,
            "cx": 1110,
            "old": [
                1020,
                495
            ]
        },
        {
            "asset": "vegetacao/vila_9",
            "x": 0,
            "y": 814,
            "w": 138,
            "h": 166,
            "base": 975,
            "cx": 69,
            "old": [
                0,
                825
            ]
        },
        {
            "asset": "vegetacao/vila_10",
            "x": 1296,
            "y": 814,
            "w": 152,
            "h": 168,
            "base": 977,
            "cx": 1372,
            "old": [
                1265,
                810
            ]
        }
    ],
    "campoSul": [
        {
            "asset": "vegetacao/campoSul_0",
            "x": 76,
            "y": 162,
            "w": 146,
            "h": 158,
            "base": 315,
            "cx": 149,
            "old": [
                78,
                166
            ]
        },
        {
            "asset": "vegetacao/campoSul_1",
            "x": 266,
            "y": 242,
            "w": 148,
            "h": 160,
            "base": 397,
            "cx": 340,
            "old": [
                266,
                248
            ]
        },
        {
            "asset": "vegetacao/campoSul_2",
            "x": 396,
            "y": 128,
            "w": 156,
            "h": 168,
            "base": 291,
            "cx": 474,
            "old": [
                400,
                134
            ]
        },
        {
            "asset": "vegetacao/campoSul_3",
            "x": 80,
            "y": 684,
            "w": 152,
            "h": 156,
            "base": 835,
            "cx": 156,
            "old": [
                84,
                690
            ]
        },
        {
            "asset": "vegetacao/campoSul_4",
            "x": 326,
            "y": 794,
            "w": 148,
            "h": 166,
            "base": 952,
            "cx": 400,
            "old": [
                330,
                800
            ]
        },
        {
            "asset": "vegetacao/campoSul_5",
            "x": 1200,
            "y": 142,
            "w": 146,
            "h": 160,
            "base": 297,
            "cx": 1273,
            "old": [
                1202,
                146
            ]
        },
        {
            "asset": "vegetacao/campoSul_6",
            "x": 1270,
            "y": 658,
            "w": 150,
            "h": 164,
            "base": 816,
            "cx": 1345,
            "old": [
                1274,
                664
            ]
        },
        {
            "asset": "vegetacao/campoSul_7",
            "x": 74,
            "y": 920,
            "w": 148,
            "h": 164,
            "base": 1078,
            "cx": 148,
            "old": [
                76,
                926
            ]
        }
    ]
};
    const carregar = nome => { const img = new Image(); img.src = `assets/${nome}.png`; return img; };
    const fundos = {};
    for (const [id, arvores] of Object.entries(dados)) {
        fundos[id] = carregar(`vegetacao/${id}_fundo`);
        for (const a of arvores) a.img = carregar(a.asset);
    }
    const cacheColisoes = new WeakMap();
    function pronta(id) { return fundos[id].naturalWidth && dados[id].every(a => a.img.naturalWidth); }
    function fundo(ctx, id) { if (pronta(id)) ctx.drawImage(fundos[id], 0, 0); }
    function pontos(id) { return dados[id].map(a => ({ x:a.cx, y:a.base, w:a.w, h:a.h })); }
    function atores(ctx, id, t, vento) {
        if (!pronta(id)) return [];
        return dados[id].map(a => ({ y: a.base, render: () => {
            // Uma transformação contínua, ancorada no pé do tronco.
            // Não recortamos a copa em faixas: evita degraus e rasgos entre pixels.
            const fase = a.x * 0.017 + a.y * 0.011;
            const brisa = Math.sin(t / 1550 + fase) * 0.009;
            const rajada = Math.sin(t / 870 + fase * 0.7) * (0.004 + vento * 0.011);
            const inclinacao = brisa + rajada;
            ctx.save();
            ctx.translate(a.cx, a.base);
            ctx.transform(1, 0, inclinacao, 1, 0, 0);
            ctx.drawImage(a.img, a.x - a.cx, a.y - a.base);
            ctx.restore();
        }}));
    }
    function colisoes(id, originais) {
        if (!pronta(id)) return originais;
        if (cacheColisoes.has(originais)) return cacheColisoes.get(originais);
        const novas = originais.map(r => {
            const a = dados[id].find(a => a.old[0] === r[0] && a.old[1] === r[1]);
            // Só o pé do tronco bloqueia passagem; a copa oclui o jogador.
            return a ? [a.cx - 18, a.base - 35, 36, 29] : r;
        });
        cacheColisoes.set(originais, novas);
        return novas;
    }
    return { fundo, atores, colisoes, pontos, reflexos: id=>dados[id].map(a=>({img:a.img,x:a.cx,y:a.base,w:a.w,h:a.h,alpha:.19})) };
})();
