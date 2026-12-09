// Objetos do mundo: recortes transparentes e colisão no piso.
const propsMundo = (() => {
    const dados = {
    "residencial": [
        {
            "kind": "poste",
            "x": 456,
            "y": 612,
            "w": 56,
            "h": 96,
            "base": 708,
            "asset": "props/residencial_poste_0",
            "rect": [
                458,
                691,
                26,
                16
            ],
            "old": [
                448,
                604,
                72,
                108
            ],
            "lamp": [
                499,
                648
            ]
        },
        {
            "kind": "poste",
            "x": 980,
            "y": 612,
            "w": 56,
            "h": 96,
            "base": 708,
            "asset": "props/residencial_poste_0",
            "rect": [
                982,
                691,
                26,
                16
            ],
            "old": [
                972,
                604,
                72,
                108
            ],
            "lamp": [
                1023,
                648
            ]
        },
        {
            "kind": "banco",
            "x": 404,
            "y": 808,
            "w": 92,
            "h": 64,
            "base": 872,
            "asset": "props/residencial_banco_2",
            "rect": [
                406,
                837,
                88,
                32
            ],
            "old": [
                396,
                812,
                108,
                64
            ],
            "lamp": null
        },
        {
            "kind": "banco",
            "x": 948,
            "y": 808,
            "w": 92,
            "h": 64,
            "base": 872,
            "asset": "props/residencial_banco_3",
            "rect": [
                950,
                837,
                88,
                32
            ],
            "old": [
                940,
                812,
                108,
                64
            ],
            "lamp": null
        },
        {
            "kind": "placa",
            "x": 536,
            "y": 500,
            "w": 84,
            "h": 72,
            "base": 572,
            "asset": "props/residencial_placa_4",
            "rect": [
                540,
                552,
                76,
                20
            ],
            "old": [
                528,
                484,
                100,
                92
            ],
            "lamp": null
        }
    ],
    "bosque": [
        {
            "kind": "poste",
            "x": 588,
            "y": 680,
            "w": 56,
            "h": 96,
            "base": 776,
            "asset": "props/residencial_poste_0",
            "rect": [
                590,
                759,
                26,
                16
            ],
            "old": [
                580,
                672,
                72,
                108
            ],
            "lamp": [
                631,
                716
            ]
        },
        {
            "kind": "banco",
            "x": 1016,
            "y": 672,
            "w": 92,
            "h": 64,
            "base": 736,
            "asset": "props/bosque_banco_1",
            "rect": [
                1018,
                701,
                88,
                32
            ],
            "old": [
                1008,
                676,
                108,
                64
            ],
            "lamp": null
        },
        {
            "kind": "placa",
            "x": 296,
            "y": 628,
            "w": 84,
            "h": 72,
            "base": 700,
            "asset": "props/bosque_placa_2",
            "rect": [
                300,
                680,
                76,
                20
            ],
            "old": [
                288,
                612,
                100,
                92
            ],
            "lamp": null
        }
    ],
    "pradaria": [
        {
            "kind": "poste",
            "x": 808,
            "y": 484,
            "w": 56,
            "h": 96,
            "base": 580,
            "asset": "props/residencial_poste_0",
            "rect": [
                810,
                563,
                26,
                16
            ],
            "old": [
                800,
                476,
                72,
                108
            ],
            "lamp": [
                851,
                520
            ]
        },
        {
            "kind": "banco",
            "x": 724,
            "y": 820,
            "w": 92,
            "h": 64,
            "base": 884,
            "asset": "props/pradaria_banco_1",
            "rect": [
                726,
                849,
                88,
                32
            ],
            "old": [
                716,
                824,
                108,
                64
            ],
            "lamp": null
        },
        {
            "kind": "placa",
            "x": 580,
            "y": 380,
            "w": 84,
            "h": 72,
            "base": 452,
            "asset": "props/pradaria_placa_2",
            "rect": [
                584,
                432,
                76,
                20
            ],
            "old": [
                572,
                364,
                100,
                92
            ],
            "lamp": null
        }
    ],
    "campoSul": [
        {
            "kind": "poste",
            "x": 540,
            "y": 643,
            "w": 68,
            "h": 117,
            "base": 760,
            "asset": "props/residencial_poste_0",
            "rect": [
                542,
                743,
                31,
                16
            ],
            "old": [
                544,
                644,
                66,
                112
            ],
            "lamp": [
                592,
                686
            ]
        },
        {
            "kind": "poste",
            "x": 832,
            "y": 643,
            "w": 64,
            "h": 117,
            "base": 760,
            "asset": "props/residencial_poste_0",
            "rect": [
                834,
                743,
                29,
                16
            ],
            "old": [
                834,
                644,
                66,
                112
            ],
            "lamp": [
                881,
                686
            ]
        },
        {
            "kind": "banco",
            "x": 496,
            "y": 303,
            "w": 112,
            "h": 77,
            "base": 380,
            "asset": "props/campoSul_banco_2",
            "rect": [
                498,
                345,
                108,
                32
            ],
            "old": [
                500,
                306,
                110,
                70
            ],
            "lamp": null
        },
        {
            "kind": "banco",
            "x": 908,
            "y": 627,
            "w": 112,
            "h": 77,
            "base": 704,
            "asset": "props/campoSul_banco_3",
            "rect": [
                910,
                669,
                108,
                32
            ],
            "old": [
                910,
                628,
                110,
                70
            ],
            "lamp": null
        },
        {
            "kind": "placa",
            "x": 1156,
            "y": 580,
            "w": 84,
            "h": 72,
            "base": 652,
            "asset": "props/campoSul_placa_4",
            "rect": [
                1160,
                632,
                76,
                20
            ],
            "old": [
                876,
                468,
                80,
                74
            ],
            "lamp": null
        }
    ]
};
    // Placa física do treinamento, fora da estrada e da entrada do cercado.
    dados.campoSul.push({kind:'placa',x:790,y:355,w:84,h:72,base:427,
        asset:'props/campoSul_placa_4',rect:[794,407,76,20],old:null,lamp:null});
    // Bancos situados abaixo da estrada olham para o norte. O banco do lago fica na margem superior.
    for(const o of dados.residencial.filter(o=>o.kind==='banco'))o.asset='world262/bench_north';
    dados.campoSul.find(o=>o.asset==='props/campoSul_banco_3').asset='world262/bench_north';
    dados.bosque.find(o=>o.kind==='banco').asset='world262/bench_north';
    const lago=dados.pradaria.find(o=>o.kind==='banco');Object.assign(lago,{x:1220,y:553,w:92,h:64,base:617,rect:[1222,582,88,32]});
    dados.vila=[{kind:'banco',x:394,y:825,w:120,h:76,base:901,asset:'world262/bench_north',rect:[400,860,108,32],old:[397,862,113,28],lamp:null},{kind:'banco',x:926,y:825,w:120,h:76,base:901,asset:'world262/bench_north',rect:[932,860,108,32],old:[929,862,113,28],lamp:null}];
    for (const [id, objetos] of Object.entries(dados)) {
        const reg = regioes[id];
        for (const o of objetos) {
            const idx = o.old ? reg.colisoes.findIndex(r => r.every((v,i) => v === o.old[i])) : -1;
            if (idx >= 0) reg.colisoes[idx] = o.rect;
            else reg.colisoes.push(o.rect);
            o.img = new Image();
            o.img.src = 'assets/' + o.asset + '.png';
        }
        if(id!=='vila')reg.ambiente.lampadas = objetos.filter(o=>o.lamp).map(o=>o.lamp);
    }
    function atores(ctx,id) {
        return (dados[id] || []).filter(o=>o.img.naturalWidth).map(o=>({
            y:o.base, render:()=>ctx.drawImage(o.img,o.x,o.y,o.w,o.h)
        }));
    }
    return {atores};
})();
