// Grupos de mata nas bordas, com folga para trilhas, copas e objetos.
const florestamento = (() => {
    const zones = {
        vila:[[42,180,350,412],[1100,100,1428,283],[1095,560,1377,920],[58,818,400,946]],
        residencial:[[210,520,527,728],[952,522,1248,723],[262,792,583,895],[926,790,1241,908]],
        bosque:[[294,115,610,370],[700,205,1170,388],[520,730,894,963],[1110,563,1330,852]],
        campoSul:[[65,332,515,472],[82,570,566,882],[926,591,1300,754],[765,850,1138,979]],
        pradaria:[[102,302,529,453],[292,596,607,843],[782,197,1050,330],[1186,389,1412,566]],
        cachoeira:[[842,365,1284,563],[440,821,1000,949],[1150,823,1382,965],[47,816,248,913]]
    };
    const small = [
        ['arbusto_frutos',78,57],['samambaia_vale',58,58],['flores_lilas',48,38]
    ];
    const selections={};
    function semSobrepor(a,b,gap=8){
        return a.x+a.w+gap<=b.x||b.x+b.w+gap<=a.x||a.y+a.h+gap<=b.y||b.y+b.h+gap<=a.y;
    }
    function iniciar() {
        for(const [index,[region,areas]] of Object.entries(zones).entries()){
            const world=regioes[region];
            const ocupados=[
                ...vegetacao.pontos(region).map(t=>({x:t.x-t.w/2,y:t.y-t.h+12,w:t.w,h:t.h-12})),
                ...mundo262.enfeites(region),
                ...propsMundo.areas(region)
            ];
            const reserves = [
                ...world.saidas.map(pontoSaida),world.spawn,
                ...npcVila.visible(region),...(region==='vila'?[{x:724,y:760},{x:700,y:592},...toySpots]:[]),
                moradia.point(region), ...feira.targets(region),
                ...Object.values(feira.stalls).filter(o=>o.region===region).flatMap(o=>[
                    {x:o.favor.x,y:o.favor.y},{x:o.counter[0],y:o.counter[1]},
                ]),
                ...historia.steps.filter(step=>step.region===region),
                ...achados.visible(region), ...(region==='cachoeira'?[cachoeira.ponto]:[]),
                ...propsMundo.bancos(region).map(b=>b.acesso)
            ].filter(Boolean);
            const indexar = (x,y,w,h)=>({x:x-w/2,y:y-h,w,h});
            function livre(x,y,w,h,tree) {
                const box=indexar(x,y,w,h);
                if(box.x<22||box.x+w>1426||box.y<22||y>1005||corredorSaida(region,x,y,148))return false;
                if(!ocupados.every(o=>semSobrepor(box,o,tree?12:5)))return false;
                if(reserves.some(q=>Math.hypot(q.x-x,q.y-y)<(tree?133:55)))return false;
                return [[0,0],[-.45,-.15],[.45,-.15],[0,-.65],[-.34,-.77],[.34,-.77]].every(([dx,dy])=>{
                    const px=x+dx*w,py=y+dy*h;
                    return !world.ambiente.estrada(px,py)&&colisaoEstatica(region,px,py);
                });
            }
            const added=[];
            for(const [zone,[l,t,r,b]] of areas.entries()) {
                for(const tree of region==="cachoeira"?[false]:[true,false]) {
                    let placed=0;
                    for(let i=0;i<84 && placed<(tree?1:4);i++) {
                        const x=l+((i*73+zone*37+index*71)%(r-l));
                        const y=t+((i*97+zone*83+index*29)%(b-t));
                        const variant=(zone+index)%3===0?"ipe_jovem":"vegetacao/bosque_verde_"+((zone+index)%3);
                        const [name,w,h]=tree?[variant,100,112]:small[(i+zone+index)%small.length];
                        if(!livre(x,y,w,h,tree))continue;
                        const box=indexar(x,y,w,h);
                        ocupados.push(box);added.push({x,y,w,h,tree,name});
                        if(tree)vegetacao.adicionar(region,name,box.x,box.y,w,h);
                        else mundo262.adicionarPlanta(region,name,box.x,box.y,w,h);
                        placed++;
                    }
                }
            }
            selections[region]=added;
        }
    }
    return {iniciar,plantios:region=>selections[region]||[]};
})();
