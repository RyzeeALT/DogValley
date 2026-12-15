// v0.26.2: decoração feita de PNGs individuais, com geometria única.
const mundo262=(()=>{
    const img={};const load=name=>{if(!img[name]){img[name]=new Image();img[name].src=name.includes('/')?`assets/${name}.png?v=279`:`assets/world262/${name}.png?v=279`;}return img[name];};
    const objects={}, ground={};
    function prop(region,name,x,y,w,h,rect,lamp){const o={name,x,y,w,h,rect,base:y+h};(objects[region]??=[]).push(o);load(name);if(rect)regioes[region].colisoes.push(rect);if(lamp)regioes[region].ambiente.lampadas.push(lamp);}
    function plant(region,name,x,y,w,h){(ground[region]??=[]).push({name,x,y,w,h});load(name);}
    const posts={vila:[[1300,700],[1120,935]],campoSul:[[605,230],[580,900]],residencial:[[205,685],[1200,685]],bosque:[[470,340],[1120,745]],pradaria:[[580,590],[800,310],[1180,970]]};
    for(const [r,list] of Object.entries(posts))for(const [x,y] of list)prop(r,'poste_unico',x,y-108,72,108,[x+1,y-18,39,18],[x+55,y-64]);
    prop('vila','stall_new_0',190,790,160,148,[197,885,145,53]);
    prop('residencial','stall_new_2',790,530,148,138,[797,618,134,50]);
    prop('campoSul','stall_new_3',850,795,160,148,[857,890,145,53]);
    prop('pradaria','stall_new_1',950,270,160,148,[957,365,145,53]);
    const lilySpots={pradaria:[[1025,690],[1115,690],[1200,745],[1070,835],[1190,850],[1040,880],[1220,805]],campoSul:[[315,650],[410,680]],cachoeira:[[300,447],[250,540],[274,633],[137,967],[115,1030]]};
    const lilyNames=['lily_bloom','lily','lily_white','lily_duo'];
    function lilyWater(r,x,y){
        if(r==='campoSul')return ((x-370)/102)**2+((y-676)/61)**2<1;
        if(r==='cachoeira')return cachoeira.agua(x,y)&&!(x>=224&&x<=560&&y<410);
        return regioes[r].agua(x,y)&&!deckNilo.piso(x,y)&&dentroPoligono(x/4,y/4,[[235,168],[246,158],[284,158],[302,166],[316,180],[316,217],[303,231],[259,231],[239,220],[230,204],[230,180]]);
    }
    for(const [r,list] of Object.entries(lilySpots))list.forEach(([x,y],i)=>{
        const w=i%4>=2?48:40,h=i%4>=2?40:34;
        if([[-w/2,0],[w/2,0],[0,-h/2],[0,h/2+3]].every(([dx,dy])=>lilyWater(r,x+dx,y+dy)))plant(r,lilyNames[i%4],x-w/2,y-h/2,w,h);
    });
    for(const [x,y] of [[940,680],[1250,690],[1280,830],[1090,928],[930,890]])plant('pradaria','reeds',x-18,y-42,36,42);
    const patches={vila:[[190,810],[320,890],[1170,880],[1250,620]],campoSul:[[220,420],[490,580],[1200,580],[610,920],[850,920]],residencial:[[225,650],[565,800],[1150,815],[870,555]],bosque:[[500,570],[570,820],[1160,580],[780,800],[390,790]],pradaria:[[230,630],[410,820],[850,610],[1160,270],[1330,680],[1020,960]],cachoeira:[[756,704],[635,816],[944,857],[1180,771],[300,891],[1250,545]]};
    for(const [r,list] of Object.entries(patches))list.forEach(([x,y],i)=>{plant(r,['grass','flowers_white','flowers_pink'][i%3],x,y,56,40);plant(r,'grass',x+45,y+26,42,30);});
    for(const [x,y] of [[171,409],[314,441],[139,600],[357,638],[126,918]])plant("cachoeira","reeds",x,y,38,42);
    for (const [name,x,y,w,h] of [
        ['arbusto_frutos',582,381,77,55],['flores_lilas',659,361,52,43],
        ['samambaia_vale',562,495,55,55],['flores_lilas',625,503,53,43],
        ['arbusto_frutos',746,532,77,55]
    ]) plant('cachoeira','natureza/'+name,x,y,w,h);

    // v0.28.4: passe manual de vegetação — adição cuidadosa e sem colisão.
    const curated = {
        vila: [
            ['flowers_white', 176, 210, 56, 40], ['flowers_pink', 232, 246, 56, 40],
            ['natureza/flores_lilas', 1112, 192, 52, 43], ['natureza/samambaia_vale', 1190, 208, 55, 55],
            ['grass', 228, 590, 56, 40], ['flowers_white', 286, 620, 56, 40],
            ['flowers_pink', 1086, 602, 56, 40], ['grass', 1160, 628, 56, 40],
            ['natureza/arbusto_frutos', 210, 938, 77, 55], ['natureza/arbusto_frutos', 1145, 938, 77, 55],
            ['flowers_white', 632, 1004, 56, 40], ['flowers_white', 774, 1004, 56, 40],
            ['natureza/flores_lilas', 1290, 742, 52, 43], ['grass', 1260, 780, 56, 40],
            ['natureza/samambaia_vale', 90, 738, 55, 55], ['flowers_pink', 132, 690, 56, 40]
        ],
        residencial: [
            ['flowers_pink', 216, 486, 56, 40], ['flowers_white', 384, 492, 56, 40],
            ['flowers_white', 686, 426, 56, 40], ['flowers_pink', 826, 428, 56, 40],
            ['flowers_pink', 1108, 500, 56, 40], ['flowers_white', 1244, 494, 56, 40],
            ['natureza/arbusto_frutos', 174, 814, 77, 55], ['natureza/arbusto_frutos', 1276, 814, 77, 55],
            ['natureza/samambaia_vale', 608, 818, 55, 55], ['natureza/samambaia_vale', 834, 818, 55, 55],
            ['flowers_white', 626, 948, 56, 40], ['flowers_pink', 770, 948, 56, 40],
            ['grass', 972, 862, 56, 40], ['grass', 288, 862, 56, 40]
        ],
        bosque: [
            ['natureza/samambaia_vale', 142, 188, 55, 55], ['natureza/flores_lilas', 286, 214, 52, 43],
            ['natureza/arbusto_frutos', 1110, 214, 77, 55], ['grass', 1246, 210, 56, 40],
            ['flowers_white', 568, 458, 56, 40], ['flowers_pink', 884, 458, 56, 40],
            ['natureza/samambaia_vale', 1216, 568, 55, 55], ['natureza/flores_lilas', 1130, 560, 52, 43],
            ['grass', 246, 902, 56, 40], ['flowers_white', 356, 934, 56, 40],
            ['natureza/arbusto_frutos', 912, 922, 77, 55], ['natureza/samambaia_vale', 1036, 918, 55, 55],
            ['flowers_pink', 1240, 864, 56, 40], ['natureza/flores_lilas', 1310, 894, 52, 43]
        ],
        campoSul: [
            ['flowers_white', 154, 486, 56, 40], ['natureza/samambaia_vale', 268, 500, 55, 55],
            ['grass', 368, 512, 56, 40], ['flowers_pink', 1210, 468, 56, 40],
            ['natureza/arbusto_frutos', 1280, 488, 77, 55], ['grass', 1322, 532, 56, 40],
            ['natureza/flores_lilas', 140, 860, 52, 43], ['flowers_white', 214, 912, 56, 40],
            ['natureza/samambaia_vale', 318, 906, 55, 55], ['natureza/arbusto_frutos', 1052, 892, 77, 55],
            ['flowers_pink', 1146, 936, 56, 40], ['grass', 1266, 920, 56, 40],
            ['natureza/flores_lilas', 706, 190, 52, 43], ['flowers_white', 938, 248, 56, 40]
        ],
        pradaria: [
            ['natureza/samambaia_vale', 162, 354, 55, 55], ['flowers_white', 276, 394, 56, 40],
            ['natureza/arbusto_frutos', 408, 384, 77, 55], ['grass', 340, 706, 56, 40],
            ['flowers_pink', 452, 782, 56, 40], ['natureza/flores_lilas', 892, 252, 52, 43],
            ['natureza/samambaia_vale', 982, 246, 55, 55], ['flowers_white', 1246, 448, 56, 40],
            ['natureza/arbusto_frutos', 1292, 520, 77, 55], ['grass', 846, 648, 56, 40],
            ['flowers_pink', 1210, 944, 56, 40], ['natureza/samambaia_vale', 1288, 956, 55, 55],
            ['natureza/arbusto_frutos', 966, 968, 77, 55], ['flowers_white', 222, 842, 56, 40]
        ],
        cachoeira: [
            ['natureza/flores_lilas', 906, 302, 52, 43], ['flowers_white', 1048, 298, 56, 40],
            ['natureza/samambaia_vale', 1168, 314, 55, 55], ['grass', 1320, 350, 56, 40],
            ['flowers_pink', 592, 828, 56, 40], ['natureza/samambaia_vale', 710, 842, 55, 55],
            ['natureza/arbusto_frutos', 1060, 842, 77, 55], ['flowers_white', 1186, 868, 56, 40],
            ['grass', 240, 866, 56, 40], ['natureza/flores_lilas', 130, 934, 52, 43],
            ['natureza/samambaia_vale', 1264, 930, 55, 55], ['flowers_pink', 1350, 960, 56, 40]
        ]
    };
    function isRoad(region, px, py){
        return regioes[region].ambiente.estrada(px, py);
    }
    function safeGround(region, x, y, w, h){
        const probes = [
            [x + w*0.5, y + h*0.72],
            [x + 10, y + h*0.72],
            [x + w - 10, y + h*0.72],
            [x + w*0.5, y + h*0.45]
        ];
        for (const [px, py] of probes) {
            if (px < 22 || px > 1426 || py < 22 || py > 1064) return false;
            if (isRoad(region, px, py)) return false;
            if (corredorSaida(region, px, py, 64)) return false;
            if (!colisaoEstatica(region, px, py)) return false;
        }
        return true;
    }
    // Called once by game.js, after all collision and map modules are initialized.
    let curatedReady = false;
    function iniciarVegetacao() {
        if (curatedReady) return;
        for (const [region, items] of Object.entries(curated)) {
            for (const [name, x, y, w, h] of items) {
                if (safeGround(region, x, y, w, h)) plant(region, name, x, y, w, h);
            }
        }
        curatedReady = true;
    }
    const birds={}, climate={};
    function reset() {
        for(const [index,[region,list]] of Object.entries(patches).entries()){
            birds[region]=list.slice(0,4).map(([x,y],i)=>({
                x:x+20,y:y+15,type:(i+index)%5,phase:i*1.8,dir:i%2?1:-1,
                rest:2+i,height:0,hidden:false,flight:null,tree:null,perchDelay:0,order:i
            }));
            climate[region]=false;
        }
    }
    reset();
    for(let k=0;k<5;k++)for(let f=0;f<5;f++)load(`bird_new_${k}_${f}`);
    function sprite(g,name,x,y,w,h){const i=estacoes.planta(name,load(name));if(i.naturalWidth)g.drawImage(i,Math.round(x),Math.round(y),w,h);}
    function piso(g,r,t){
        for(const o of ground[r]||[])if(o.name.startsWith('lily')){
            const name=o.name==='lily'||o.name==='lily_duo'?'natureza2853/lirio_verde':'natureza2853/lirio_rosa';
            const im=estacoes.arvore(name,load(name));
            if(im.naturalWidth)g.drawImage(im,Math.round(o.x),Math.round(o.y+Math.sin(t/850+o.x)*1.4),o.w,o.h);
        }
    }
    function atores(g,r){return (objects[r]||[]).map(o=>({y:o.base,render:()=>sprite(g,o.name,o.x,o.y,o.w,o.h)}));}
    function target(r,b,p){
        const candidates=[];
        for(let i=0;i<24;i++){
            const angle=(i/24)*Math.PI*2, distance=130+(i%3)*45;
            const x=Math.round(b.x+Math.cos(angle)*distance),y=Math.round(b.y+Math.sin(angle)*distance);
            if(x<70||x>1378||y<80||y>990||Math.hypot(x-p.x,y-p.y)<140||regioes[r].ambiente.estrada(x,y)||corredorSaida(r,x,y,120)||!colisaoEstatica(r,x,y))continue;
            if((birds[r]||[]).some(o=>o!==b&&Math.hypot(x-o.x,y-o.y)<65))continue;
            candidates.push({x,y});
        }
        return candidates.length?candidates[Math.floor(Math.random()*candidates.length)]:null;
    }
    function fly(b,x,y,height,kind) {
        const distance=Math.hypot(x-b.x,y-b.y,height-b.height);
        b.flight={x:b.x,y:b.y,z:b.height,tx:x,ty:y,tz:height,elapsed:0,duration:Math.max(.8,distance/153),kind};
        if (Math.abs(x-b.x)>4) b.dir=x>=b.x?1:-1;
    }
    function shelter(region,b) {
        if(!b.tree) {
            const neighbors=birds[region];
            const trees=vegetacao.pontos(region).filter(tree=>tree.h>=138)
                .sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y));
            b.tree=trees.find(tree=>!neighbors.some(o=>o!==b&&o.tree?.x===tree.x&&o.tree?.y===tree.y)) || trees[0];
        }
        if(!b.tree)return;
        b.landing ??= {x:b.x,y:b.y};
        fly(b,b.tree.x+(b.order-1.5)*7,b.tree.y,b.tree.h*.64,"shelter");
    }
    function update(r,p,dt,chuva,noite) {
        if(!birds[r])return;
        const cover=climate[r] ? chuva>.12 || noite>.66 : chuva>.29 || noite>.77;
        if(cover!==climate[r]){
            climate[r]=cover;
            for(const b of birds[r])b.perchDelay=.08+b.order*.21;
        }
        for(const b of birds[r]) {
            b.phase+=dt;
            b.perchDelay=Math.max(0,b.perchDelay-dt);
            if(cover && !b.hidden && b.flight?.kind!=="shelter" && b.perchDelay===0)shelter(r,b);
            if(b.hidden){
                if(cover || b.perchDelay>0)continue;
                const near=b.landing;
                const q=near && colisaoEstatica(r,near.x,near.y) && Math.hypot(near.x-p.x,near.y-p.y)>78 ? near : target(r,b,p);
                if(!q){b.perchDelay=.45;continue;}
                b.hidden=false;
                fly(b,q.x,q.y,0,"return");
            }
            const f=b.flight;
            if(f){
                const a=Math.min(1,(f.elapsed+=dt)/f.duration);
                const ease=a*a*(3-2*a);
                b.x=f.x+(f.tx-f.x)*ease;b.y=f.y+(f.ty-f.y)*ease;
                b.height=f.z+(f.tz-f.z)*ease+Math.sin(a*Math.PI)*(f.kind==="hop"?48:44);
                if(a<1)continue;
                b.height=f.tz;b.flight=null;b.hidden=f.kind==="shelter";
                if(!b.hidden){b.tree=null;b.landing=null;b.rest=2.8+Math.random()*5;}
                else b.perchDelay=.20+b.order*.15;
                continue;
            }
            if(cover)continue;
            b.rest=Math.max(0,b.rest-dt);
            if(!colisaoEstatica(r,b.x,b.y))b.rest=0;
            if(Math.hypot(p.x-b.x,p.y-b.y)<105||b.rest===0){
                const q=target(r,b,p);
                if(q)fly(b,q.x,q.y,0,"hop");
                else b.rest=1;
            }
        }
    }
    function aves(g,r,t){
        return (birds[r]||[]).filter(b=>!b.hidden).map(b=>{
            const f=b.flight, a=f?f.elapsed/f.duration:0;
            const behind=f&&(f.kind==="shelter"&&a>.72||f.kind==="return"&&a<.25);
            return {y:behind?b.tree.y-1:b.y+.05,render:()=>{
                const frame=f?[2,3,4,3][Math.floor((t+b.order*29)/86)%4]:(Math.floor(b.phase/1.1)%4===3?1:0);
                if(!f)iluminacao.contatoAnimal(g,b.x,b.y+1,12);
                g.save();g.translate(Math.round(b.x),Math.round(b.y-b.height));g.scale(b.dir,1);
                sprite(g,`bird_new_${b.type}_${frame}`,-21,-37,42,37);g.restore();
            }};
        });
    }
    const enfeites=r=>[...(ground[r]||[]),...(objects[r]||[])];
    const adicionarPlanta=(r,name,x,y,w,h)=>plant(r,"natureza/"+name,x,y,w,h);
    return {piso,atores,update,aves,reset,enfeites,adicionarPlanta,iniciarVegetacao, birds:r=>birds[r]||[], objetos:r=>objects[r]||[]};
})();
