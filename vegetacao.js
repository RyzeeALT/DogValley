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
    Object.assign(dados,{"residencial":[{"asset":"vegetacao/vila_0","x":37,"y":502,"w":150,"h":166,"base":668,"cx":112,"old":[37,502]},{"asset":"vegetacao/vila_2","x":1265,"y":518,"w":158,"h":174,"base":692,"cx":1344,"old":[1265,518]},{"asset":"vegetacao/vila_0","x":9,"y":134,"w":150,"h":166,"base":300,"cx":84,"old":[9,134]},{"asset":"vegetacao/vila_0","x":1285,"y":122,"w":150,"h":166,"base":288,"cx":1360,"old":[1285,122]},{"asset":"vegetacao/vila_0","x":369,"y":2,"w":150,"h":166,"base":168,"cx":444,"old":[369,2]},{"asset":"vegetacao/vila_2","x":33,"y":894,"w":158,"h":174,"base":1068,"cx":112,"old":[33,894]},{"asset":"vegetacao/vila_0","x":297,"y":882,"w":150,"h":166,"base":1048,"cx":372,"old":[297,882]},{"asset":"vegetacao/vila_0","x":585,"y":902,"w":150,"h":166,"base":1068,"cx":660,"old":[585,902]},{"asset":"vegetacao/vila_0","x":917,"y":902,"w":150,"h":166,"base":1068,"cx":992,"old":[917,902]},{"asset":"vegetacao/vila_0","x":1273,"y":882,"w":150,"h":166,"base":1048,"cx":1348,"old":[1273,882]}],"bosque":[{"asset":"vegetacao/bosque_verde_0","x":17,"y":34,"w":150,"h":166,"base":200,"cx":92,"old":[17,34]},{"asset":"vegetacao/bosque_verde_1","x":197,"y":18,"w":150,"h":166,"base":184,"cx":272,"old":[197,18]},{"asset":"vegetacao/bosque_verde_2","x":357,"y":46,"w":150,"h":166,"base":212,"cx":432,"old":[357,46]},{"asset":"vegetacao/bosque_verde_0","x":753,"y":2,"w":150,"h":166,"base":168,"cx":828,"old":[753,2]},{"asset":"vegetacao/bosque_verde_1","x":993,"y":6,"w":150,"h":166,"base":172,"cx":1068,"old":[993,6]},{"asset":"vegetacao/bosque_verde_2","x":1261,"y":14,"w":150,"h":166,"base":180,"cx":1336,"old":[1261,14]},{"asset":"vegetacao/bosque_verde_0","x":21,"y":274,"w":150,"h":166,"base":440,"cx":96,"old":[21,274]},{"asset":"vegetacao/vila_2","x":189,"y":266,"w":158,"h":174,"base":440,"cx":268,"old":[189,266]},{"asset":"vegetacao/bosque_verde_2","x":329,"y":266,"w":150,"h":166,"base":432,"cx":404,"old":[329,266]},{"asset":"vegetacao/bosque_verde_0","x":613,"y":314,"w":150,"h":166,"base":480,"cx":688,"old":[613,314]},{"asset":"vegetacao/bosque_verde_1","x":809,"y":314,"w":150,"h":166,"base":480,"cx":884,"old":[809,314]},{"asset":"vegetacao/bosque_verde_2","x":953,"y":306,"w":150,"h":166,"base":472,"cx":1028,"old":[953,306]},{"asset":"vegetacao/bosque_verde_0","x":1245,"y":334,"w":150,"h":166,"base":500,"cx":1320,"old":[1245,334]},{"asset":"vegetacao/bosque_verde_1","x":65,"y":482,"w":150,"h":166,"base":648,"cx":140,"old":[65,482]},{"asset":"vegetacao/bosque_verde_2","x":193,"y":466,"w":150,"h":166,"base":632,"cx":268,"old":[193,466]},{"asset":"vegetacao/bosque_verde_0","x":341,"y":414,"w":150,"h":166,"base":580,"cx":416,"old":[341,414]},{"asset":"vegetacao/vila_2","x":801,"y":426,"w":158,"h":174,"base":600,"cx":880,"old":[801,426]},{"asset":"vegetacao/bosque_verde_2","x":1277,"y":546,"w":150,"h":166,"base":712,"cx":1352,"old":[1277,546]},{"asset":"vegetacao/bosque_verde_0","x":5,"y":878,"w":150,"h":166,"base":1044,"cx":80,"old":[5,878]},{"asset":"vegetacao/bosque_verde_1","x":205,"y":878,"w":150,"h":166,"base":1044,"cx":280,"old":[205,878]},{"asset":"vegetacao/bosque_verde_2","x":429,"y":894,"w":150,"h":166,"base":1060,"cx":504,"old":[429,894]},{"asset":"vegetacao/bosque_verde_0","x":853,"y":894,"w":150,"h":166,"base":1060,"cx":928,"old":[853,894]},{"asset":"vegetacao/bosque_verde_1","x":1085,"y":890,"w":150,"h":166,"base":1056,"cx":1160,"old":[1085,890]},{"asset":"vegetacao/bosque_verde_2","x":1293,"y":890,"w":150,"h":166,"base":1056,"cx":1368,"old":[1293,890]},{"asset":"vegetacao/vila_2","x":177,"y":754,"w":158,"h":174,"base":928,"cx":256,"old":[177,754]},{"asset":"vegetacao/bosque_verde_1","x":893,"y":694,"w":150,"h":166,"base":860,"cx":968,"old":[893,694]}],"pradaria":[{"asset":"vegetacao/vila_0","x":25,"y":54,"w":150,"h":166,"base":220,"cx":100,"old":[25,54]},{"asset":"vegetacao/vila_2","x":245,"y":106,"w":158,"h":174,"base":280,"cx":324,"old":[245,106]},{"asset":"vegetacao/vila_0","x":465,"y":74,"w":150,"h":166,"base":240,"cx":540,"old":[465,74]},{"asset":"vegetacao/vila_0","x":873,"y":50,"w":150,"h":166,"base":216,"cx":948,"old":[873,50]},{"asset":"vegetacao/vila_2","x":1121,"y":94,"w":158,"h":174,"base":268,"cx":1200,"old":[1121,94]},{"asset":"vegetacao/vila_0","x":1285,"y":362,"w":150,"h":166,"base":528,"cx":1360,"old":[1285,362]},{"asset":"vegetacao/vila_0","x":37,"y":854,"w":150,"h":166,"base":1020,"cx":112,"old":[37,854]},{"asset":"vegetacao/vila_0","x":265,"y":898,"w":150,"h":166,"base":1064,"cx":340,"old":[265,898]},{"asset":"vegetacao/vila_2","x":525,"y":882,"w":158,"h":174,"base":1056,"cx":604,"old":[525,882]},{"asset":"vegetacao/vila_0","x":733,"y":898,"w":150,"h":166,"base":1064,"cx":808,"old":[733,898]},{"asset":"vegetacao/vila_0","x":1281,"y":886,"w":150,"h":166,"base":1052,"cx":1356,"old":[1281,886]}],"casa":[]});
    dados.campoSul.push(
        {asset:"vegetacao/campoSul_0",x:1104,y:822,w:138,h:148,base:963,cx:1173,old:[1104,822]},
        {asset:"vegetacao/campoSul_2",x:1174,y:910,w:148,h:162,base:1068,cx:1248,old:[1174,910]}
    );
    const carregar = nome => { const img = new Image(); img.src = `assets/${nome}.png?v=2855`; return img; };
    const fundos = {};
    dados.cachoeira = [
        [563,14,1],[734,28,0],[904,29,2],
        [1066,23,1],[1228,47,0],[1357,34,2],[1320,261,1],
        [4,421,0],[289,820,1],[454,887,2],[613,903,0],[786,904,1],
        [960,903,2],[1170,898,0],[1312,888,1]
    ].map(([x,y,type])=>({asset:"vegetacao/bosque_verde_"+type,x,y,w:150,h:166,base:y+166,cx:x+75,old:[x,y]}));
    regioes.cachoeira.colisoes.push(...dados.cachoeira.map(o=>[o.x,o.y,o.w,o.h]));
    const ancoras={"vegetacao/campoSul_7": [73, 150], "vegetacao/campoSul_3": [75, 150], "vegetacao/campoSul_6": [75, 150], "vegetacao/vila_9": [60, 155], "vegetacao/vila_10": [80, 153], "vegetacao/vila_0": [73, 154], "vegetacao/vila_7": [81, 142], "vegetacao/campoSul_2": [77, 157], "vegetacao/vila_4": [66, 84], "vegetacao/bosque_verde_0": [73, 154], "vegetacao/vila_8": [62, 128], "vegetacao/vila_2": [79, 158], "vegetacao/bosque_verde_1": [73, 154], "vegetacao/vila_1": [76, 111], "vegetacao/vila_5": [78, 156], "vegetacao/vila_3": [75, 148], "vegetacao/campoSul_0": [73, 148], "vegetacao/vila_6": [74, 151], "vegetacao/bosque_verde_2": [73, 154], "vegetacao/campoSul_5": [73, 148], "vegetacao/campoSul_4": [75, 150], "vegetacao/campoSul_1": [71, 150]};
    for (const [id, arvores] of Object.entries(dados)) {
        // A casa tem seu próprio piso e móveis; nunca sobrepor o mapa com fundo antigo.
        if (id !== 'casa') fundos[id] = carregar(`vegetacao/${id}_fundo`);
        for (const a of arvores) { a.img = carregar(a.asset);const q=ancoras[a.asset];if(q && !(id==="campoSul" && a.x>=1104 && a.y>=822)){a.cx=a.x+q[0];a.base=a.y+q[1];} }
    }
    // Art replacement anchored at the existing trunk: no change to the old collision rect.
    const novos = new Map();
    const arteNova = nome => {if(!novos.has(nome))novos.set(nome,carregar('natureza2853/'+nome));return novos.get(nome);};
    const modelos={vila:['carvalho','cerejeira','carvalho_redondo','carvalho_oco'],campoSul:['carvalho_redondo','carvalho','cerejeira','carvalho_oco'],residencial:['carvalho','cerejeira','carvalho_redondo'],bosque:['pinheiro','carvalho_oco','carvalho_redondo','carvalho'],pradaria:['carvalho','cerejeira','pinheiro'],cachoeira:['carvalho_oco','carvalho_redondo','pinheiro','carvalho']};
    for(const [id,list] of Object.entries(dados))for(const [i,a] of list.entries()){
        if(!modelos[id])continue;
        const nome=modelos[id][i%modelos[id].length];a.novo={nome,img:arteNova(nome)};
    }
    function imagemArvore(a){return a.novo?estacoes.arvore('natureza2853/'+a.novo.nome,a.novo.img):estacoes.arvore(a.asset,a.img);}
    const cacheColisoes = new WeakMap();
    function adicionar(id,name,x,y,w,h) {
        const original=regioes[id].colisoes;
        const asset=name.includes("/")?name:"natureza/"+name;
        const novoAsset=asset.startsWith("natureza2853/")?asset:'natureza2853/'+(asset.includes('ipe')?'arvore_jovem':['carvalho','carvalho_redondo','pinheiro'][Number(asset.slice(-1))%3||0]);
        dados[id].push({asset:novoAsset,img:carregar(novoAsset),x,y,w,h,cx:x+w/2,base:y+h-6,old:[x,y]});
        original.push([x,y,w,h]);
        cacheColisoes.delete(original);
    }
    function pronta(id) { return fundos[id]?.naturalWidth && dados[id].every(a => (a.novo?.img||a.img).naturalWidth); }
    function fundo(ctx, id) { if (fundos[id]?.naturalWidth && pronta(id)) ctx.drawImage(fundos[id], 0, 0); }
    function pontos(id) { return (dados[id]||[]).map(a => ({ x:a.cx, y:a.base, w:a.w, h:a.h })); }
    function atores(ctx, id, t, vento) {
        if (!pronta(id)) return [];
        return (dados[id]||[]).map(a => ({ y: a.base, render: () => {
            // Uma transformação contínua, ancorada no pé do tronco.
            // Não recortamos a copa em faixas: evita degraus e rasgos entre pixels.
            const fase = a.x * 0.017 + a.y * 0.011;
            const brisa = Math.sin(t / 2200 + fase) * 0.008;
            const rajada = Math.sin(t / 1450 + fase * 0.7) * (0.003 + vento * 0.013);
            const inclinacao = brisa + rajada;
            ctx.save();
            ctx.translate(a.cx, a.base);
            ctx.transform(1, 0, inclinacao, 1, 0, 0);
            const im=imagemArvore(a);
            if(!im.naturalWidth){ctx.restore();return;}
            if(a.novo){const scale=Math.min(a.w/im.naturalWidth,(a.base-a.y+3)/im.naturalHeight);const w=im.naturalWidth*scale,h=im.naturalHeight*scale;ctx.drawImage(im,-w/2,-h+3,w,h);}
            else ctx.drawImage(im,a.x-a.cx,a.y-a.base,a.w,a.h);
            ctx.restore();
        }}));
    }
    function colisoes(id, originais) {
        if (cacheColisoes.has(originais)) return cacheColisoes.get(originais);
        const novas = originais.map(r => {
            const a = dados[id].find(a => a.old[0] === r[0] && a.old[1] === r[1]);
            // Só o pé do tronco bloqueia passagem; a copa oclui o jogador.
            return a ? [a.cx - 18, a.base - 35, 36, 29] : r;
        });
        cacheColisoes.set(originais, novas);
        return novas;
    }
    return { fundo, atores, adicionar, colisoes, pontos, inventario:id=>(dados[id]||[]).map(a=>({asset:a.novo?"natureza2853/"+a.novo.nome:a.asset,x:a.x,y:a.y,w:a.w,h:a.h})), novosRecursos:()=>[...Object.values(fundos),...novos.values(),...Object.values(dados).flat().filter(a=>a.asset.startsWith("natureza2853/")).map(a=>a.img)], reflexos: id=>(dados[id]||[]).map(a=>({img:imagemArvore(a),x:a.cx,y:a.base,w:a.w,h:a.h,alpha:.19})) };
})();
