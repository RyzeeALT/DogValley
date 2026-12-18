// v0.26.1 — uma única geometria para desenho, profundidade e colisões.
const casaVisual = (() => {
    const objetos = [
    {
        "id": "window",
        "x": 312,
        "y": 140,
        "w": 152,
        "h": 112,
        "layer": "wall"
    },
    {
        "id": "window",
        "x": 964,
        "y": 140,
        "w": 152,
        "h": 112,
        "layer": "wall"
    },
    {
        "id": "picture",
        "x": 664,
        "y": 140,
        "w": 120,
        "h": 112,
        "layer": "wall"
    },
    {
        "id": "rug",
        "x": 548,
        "y": 575,
        "w": 352,
        "h": 184,
        "layer": "floor",
        "upgrade": "tapete"
    },
    {
        "id": "bed",
        "x": 290,
        "y": 302,
        "w": 156,
        "h": 232,
        "layer": "solid",
        "rect": [
            296,
            357,
            144,
            173
        ]
    },
    {
        "id": "nightstand",
        "x": 464,
        "y": 348,
        "w": 84,
        "h": 128,
        "layer": "solid",
        "rect": [
            468,
            403,
            76,
            70
        ]
    },
    {
        "id": "desk",
        "x": 610,
        "y": 300,
        "w": 228,
        "h": 148,
        "layer": "solid",
        "rect": [
            615,
            365,
            218,
            80
        ]
    },
    {
        "id": "wardrobe",
        "x": 1020,
        "y": 282,
        "w": 152,
        "h": 220,
        "layer": "solid",
        "rect": [
            1026,
            417,
            140,
            82
        ]
    },
    {
        "id": "bookshelf",
        "x": 856,
        "y": 285,
        "w": 136,
        "h": 184,
        "layer": "solid",
        "rect": [
            861,
            397,
            126,
            69
        ],
        "upgrade": "estante"
    },
    {
        "id": "dresser",
        "x": 1014,
        "y": 533,
        "w": 166,
        "h": 154,
        "layer": "solid",
        "rect": [
            1019,
            613,
            156,
            70
        ]
    },
    {
        "id": "coffee",
        "x": 298,
        "y": 577,
        "w": 184,
        "h": 128,
        "layer": "solid",
        "rect": [
            303,
            627,
            174,
            75
        ]
    },
    {
        "id": "couch",
        "x": 277,
        "y": 740,
        "w": 224,
        "h": 148,
        "layer": "solid",
        "rect": [
            283,
            806,
            212,
            79
        ]
    },
    {
        "id": "petbed",
        "x": 972,
        "y": 738,
        "w": 148,
        "h": 104,
        "layer": "solid",
        "rect": [
            976,
            770,
            140,
            69
        ],
        "upgrade": "cama"
    },
    {
        "id": "toybasket",
        "x": 1125,
        "y": 749,
        "w": 72,
        "h": 80,
        "layer": "solid",
        "rect": [
            1129,
            784,
            64,
            42
        ]
    },
    {
        "id": "feeding",
        "x": 1030,
        "y": 858,
        "w": 132,
        "h": 76,
        "layer": "solid",
        "rect": [
            1034,
            893,
            124,
            38
        ]
    }
];
    const imagens = {};
    for (const o of objetos) {
        if (imagens[o.id]) continue;
        const img = new Image();
        img.src = `assets/casa_v261/${o.id}.png`;
        imagens[o.id] = img;
    }
    const plantImage=new Image();plantImage.src="assets/casa_v261/plant.png";
    const paredes = [[0,0,1448,276],[0,276,232,810],[1216,276,232,810],[232,936,984,150]];
    const livro = {x:724,y:470};
    const cama = {x:368,y:550};
    const guardaRoupa = {x:1096,y:548};
    const porta = {x:724,y:878};
    const ativos = () => {
        const upgrades = moradia.snapshot().upgrades;
        const f=gameplay.snapshot().furniture;
        return objetos.filter(o => !o.upgrade || upgrades.includes(o.upgrade)).map(o=>o.id==='rug'?{...o,...[{x:548,y:575},{x:520,y:755},{x:600,y:480}][f.rug]}:o);
    };
    function sprite(g,o) {
        const img=imagens[o.id];
        if(img?.naturalWidth) g.drawImage(img,o.x,o.y,o.w,o.h);
    }
    function fundo(g) { for(const o of ativos()) if(o.layer!=='solid')sprite(g,o); }
    function sombras(g) {
        for(const o of ativos()) if(o.rect) {
            const [x,y,w,h]=o.rect;
            iluminacao.sombra(g,x+w/2,y+h,w*.85);
        }
    }
    function atores(g) {const a=ativos().filter(o=>o.layer==='solid').map(o=>({y:o.y+o.h,render:()=>sprite(g,o)}));const f=gameplay.snapshot().furniture;if(f.plant){const [x,y]=[[488,350],[795,305],[1070,535]][f.position];a.push({y:y+130,render:()=>{if(plantImage.naturalWidth)g.drawImage(plantImage,x,y,48,58);}});}return a;}
    function colisoes(){return [...paredes,...ativos().filter(o=>o.rect).map(o=>o.rect)];}
    function minimapa(g,w,h) {g.save();g.scale(w/1448,h/1086);fundo(g);for(const a of atores(g).sort((a,b)=>a.y-b.y))a.render();g.restore();}
    return {fundo,sombras,atores,colisoes,minimapa,livro,cama,porta,guardaRoupa};
})();
