// Objetos do mundo: recortes transparentes e colisão no piso.
const propsMundo = (() => {
    const dados = {
    "residencial": [
        {
            "kind": "poste",
            "x": 456,
            "y": 600,
            "w": 72,
            "h": 108,
            "base": 708,
            "asset": "world262/poste_unico",
            "rect": [
                457,
                690,
                39,
                18
            ],
            "old": [
                448,
                604,
                72,
                108
            ],
            "lamp": [
                511,
                644
            ]
        },
        {
            "kind": "poste",
            "x": 980,
            "y": 600,
            "w": 72,
            "h": 108,
            "base": 708,
            "asset": "world262/poste_unico",
            "rect": [
                981,
                690,
                39,
                18
            ],
            "old": [
                972,
                604,
                72,
                108
            ],
            "lamp": [
                1035,
                644
            ]
        },
        {
            "kind": "banco",
            "x": 394,
            "y": 776,
            "w": 112,
            "h": 77,
            "base": 853,
            "asset": "world262/bench_south_new",
            "rect": [
                399,
                807,
                102,
                37
            ],
            "old": [
                396,
                812,
                108,
                64
            ],
            "lamp": null,
            "dir": 0
        },
        {
            "kind": "banco",
            "x": 938,
            "y": 776,
            "w": 112,
            "h": 77,
            "base": 853,
            "asset": "world262/bench_south_new",
            "rect": [
                943,
                807,
                102,
                37
            ],
            "old": [
                940,
                812,
                108,
                64
            ],
            "lamp": null,
            "dir": 0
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
            "y": 668,
            "w": 72,
            "h": 108,
            "base": 776,
            "asset": "world262/poste_unico",
            "rect": [
                589,
                758,
                39,
                18
            ],
            "old": [
                580,
                672,
                72,
                108
            ],
            "lamp": [
                643,
                712
            ]
        },
        {
            "kind": "banco",
            "x": 1048,
            "y": 759,
            "w": 112,
            "h": 77,
            "base": 836,
            "asset": "world262/bench_south_new",
            "rect": [
                1053,
                790,
                102,
                37
            ],
            "old": [
                1008,
                676,
                108,
                64
            ],
            "lamp": null,
            "dir": 0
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
            "y": 472,
            "w": 72,
            "h": 108,
            "base": 580,
            "asset": "world262/poste_unico",
            "rect": [
                809,
                562,
                39,
                18
            ],
            "old": [
                800,
                476,
                72,
                108
            ],
            "lamp": [
                863,
                516
            ]
        },
        {
            "kind": "banco",
            "x": 1150,
            "y": 548,
            "w": 112,
            "h": 77,
            "base": 625,
            "asset": "world262/bench_south_new",
            "rect": [
                1155,
                579,
                102,
                37
            ],
            "old": [
                716,
                824,
                108,
                64
            ],
            "lamp": null,
            "dir": 0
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
            "y": 652,
            "w": 72,
            "h": 108,
            "base": 760,
            "asset": "world262/poste_unico",
            "rect": [
                541,
                742,
                39,
                18
            ],
            "old": [
                544,
                644,
                66,
                112
            ],
            "lamp": [
                595,
                696
            ]
        },
        {
            "kind": "poste",
            "x": 832,
            "y": 652,
            "w": 72,
            "h": 108,
            "base": 760,
            "asset": "world262/poste_unico",
            "rect": [
                833,
                742,
                39,
                18
            ],
            "old": [
                834,
                644,
                66,
                112
            ],
            "lamp": [
                887,
                696
            ]
        },
        {
            "kind": "banco",
            "x": 496,
            "y": 303,
            "w": 112,
            "h": 77,
            "base": 380,
            "asset": "world262/bench_south_new",
            "rect": [
                501,
                334,
                102,
                37
            ],
            "old": [
                500,
                306,
                110,
                70
            ],
            "lamp": null,
            "dir": 0
        },
        {
            "kind": "banco",
            "x": 908,
            "y": 627,
            "w": 112,
            "h": 77,
            "base": 704,
            "asset": "world262/bench_south_new",
            "rect": [
                913,
                658,
                102,
                37
            ],
            "old": [
                910,
                628,
                110,
                70
            ],
            "lamp": null,
            "dir": 0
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
    ],
    "vila": [
        {
            "kind": "poste",
            "x": 465,
            "y": 599,
            "w": 72,
            "h": 108,
            "base": 707,
            "asset": "world262/poste_unico",
            "rect": [
                466,
                689,
                39,
                18
            ],
            "old": [
                467,
                686,
                36,
                21
            ],
            "lamp": [
                520,
                643
            ]
        },
        {
            "kind": "poste",
            "x": 942,
            "y": 599,
            "w": 72,
            "h": 108,
            "base": 707,
            "asset": "world262/poste_unico",
            "rect": [
                943,
                689,
                39,
                18
            ],
            "old": [
                951,
                686,
                35,
                21
            ],
            "lamp": [
                997,
                643
            ]
        },
        {
            "kind": "poste",
            "x": 552,
            "y": 882,
            "w": 72,
            "h": 108,
            "base": 990,
            "asset": "world262/poste_unico",
            "rect": [
                553,
                972,
                39,
                18
            ],
            "old": [
                559,
                970,
                35,
                20
            ],
            "lamp": [
                607,
                926
            ]
        },
        {
            "kind": "poste",
            "x": 842,
            "y": 882,
            "w": 72,
            "h": 108,
            "base": 990,
            "asset": "world262/poste_unico",
            "rect": [
                843,
                972,
                39,
                18
            ],
            "old": [
                847,
                970,
                33,
                20
            ],
            "lamp": [
                897,
                926
            ]
        },
        {
            "kind": "banco",
            "x": 394,
            "y": 825,
            "w": 120,
            "h": 76,
            "base": 901,
            "asset": "world262/bench_south_new",
            "rect": [
                399,
                858,
                110,
                35
            ],
            "old": [
                397,
                862,
                113,
                28
            ],
            "lamp": null,
            "dir": 0
        },
        {
            "kind": "banco",
            "x": 926,
            "y": 825,
            "w": 120,
            "h": 76,
            "base": 901,
            "asset": "world262/bench_south_new",
            "rect": [
                931,
                858,
                110,
                35
            ],
            "old": [
                929,
                862,
                113,
                28
            ],
            "lamp": null,
            "dir": 0
        }
    ]
};
    dados.cachoeira = [
        {kind:"banco",x:933,y:674,w:104,h:65,base:739,asset:"world262/bench_south_new",rect:[938,705,94,25],dir:0},
        {kind:"poste",x:1228,y:613,w:66,h:104,base:717,asset:"world262/poste_unico",rect:[1229,700,34,15],lamp:[1278,655]},
        {kind:"placa",x:1305,y:655,w:84,h:70,base:725,asset:"props/campoSul_placa_4",rect:[1309,707,75,16]}
    ];
    // Placa física do treinamento, fora da estrada e da entrada do cercado.
    dados.campoSul.push({kind:'placa',x:790,y:355,w:84,h:72,base:427,
        asset:'props/campoSul_placa_4',rect:[794,407,76,20],old:null,lamp:null});
    for (const [id, objetos] of Object.entries(dados)) {
        const reg = regioes[id];
        for (const o of objetos) {
            const idx = o.old ? reg.colisoes.findIndex(r => r.every((v,i) => v === o.old[i])) : -1;
            if (idx >= 0) reg.colisoes[idx] = o.rect;
            else reg.colisoes.push(o.rect);
            o.img = new Image();
            o.img.src = 'assets/' + o.asset + '.png';
        }
        reg.ambiente.lampadas = [...(id==='vila'?[[650,489],[795,489]]:[]),...objetos.filter(o=>o.lamp).map(o=>o.lamp)];
    }
    function atores(ctx,id) {
        return (dados[id] || []).filter(o=>o.img.naturalWidth).map(o=>({
            y:o.base, render:()=>ctx.drawImage(o.img,o.x,o.y,o.w,o.h)
        }));
    }
    function bancos(id) {
        return (dados[id]||[]).filter(o=>o.kind==="banco").map(o=>({
            x:o.x+o.w/2,y:o.y+o.h*.76,dir:0,base:o.base,
            acesso:{x:o.x+o.w/2,y:o.y+o.h+23},obj:o
        }));
    }
    const areas=id=>dados[id]||[];
    return {atores,bancos,areas};
})();
