// v0.26.2: decoração feita de PNGs individuais, com geometria única.
const mundo262=(()=>{
    const img={};const load=name=>{if(!img[name]){img[name]=new Image();img[name].src=name.includes('/')?`assets/${name}.png`:`assets/world262/${name}.png`;}return img[name];};
    const objects={}, ground={};
    function prop(region,name,x,y,w,h,rect,lamp){const o={name,x,y,w,h,rect,base:y+h};(objects[region]??=[]).push(o);load(name);if(rect)regioes[region].colisoes.push(rect);if(lamp)regioes[region].ambiente.lampadas.push(lamp);}
    function plant(region,name,x,y,w,h){(ground[region]??=[]).push({name,x,y,w,h});load(name);}
    const posts={vila:[[210,605],[1200,825]],campoSul:[[625,200],[805,850]],residencial:[[205,685],[1200,685]],bosque:[[470,340],[1120,745]],pradaria:[[620,545],[800,310],[1180,970]]};
    for(const [r,list] of Object.entries(posts))for(const [x,y] of list)prop(r,'props/residencial_poste_0',x,y-96,56,96,[x+2,y-17,26,16],[x+43,y-60]);
    prop('vila','stall_0',175,320,150,126,[180,403,140,39]);
    prop('residencial','stall_2',1140,45,136,114,[1148,119,120,39]);
    prop('campoSul','stall_1',810,780,136,114,[818,854,120,39]);
    prop('pradaria','stall_1',1040,325,150,126,[1050,409,130,39]);
    const lilySpots={pradaria:[[1010,690],[1115,675],[1200,725],[1070,835],[1190,850],[1000,880],[1220,805]],campoSul:[[315,650],[410,680]]};
    for(const [r,list] of Object.entries(lilySpots))list.forEach(([x,y],i)=>plant(r,i%2?'lily':'lily_bloom',x-20,y-16,40,32));
    for(const [x,y] of [[940,680],[1250,690],[1280,830],[1090,928],[930,890]])plant('pradaria','reeds',x-18,y-42,36,42);
    const patches={vila:[[190,810],[320,890],[1170,880],[1250,620]],campoSul:[[220,420],[490,580],[1200,580],[610,920],[850,920]],residencial:[[225,650],[565,800],[1150,815],[870,555]],bosque:[[500,570],[570,820],[1160,580],[780,800],[390,790]],pradaria:[[230,630],[410,820],[850,610],[1160,270],[1330,680],[1020,960]]};
    for(const [r,list] of Object.entries(patches))list.forEach(([x,y],i)=>{plant(r,['grass','flowers_white','flowers_pink'][i%3],x,y,56,40);plant(r,'grass',x+45,y+26,42,30);});
    const birds={};
    for(const [r,list] of Object.entries(patches))birds[r]=list.slice(0,4).map(([x,y],i)=>({x:x+20,y:y+15,ox:x+20,oy:y+15,type:i,phase:i*1.8,flight:0,dir:i%2?1:-1}));
    for(let k=0;k<4;k++)for(let f=0;f<4;f++)load(`bird_${k}_${f}`);
    function sprite(g,name,x,y,w,h){const i=load(name);if(i.naturalWidth)g.drawImage(i,Math.round(x),Math.round(y),w,h);}
    function piso(g,r,t){for(const o of ground[r]||[]){const dy=o.name.startsWith('lily')?Math.round(Math.sin(t/850+o.x)*1.4):0;sprite(g,o.name,o.x,o.y+dy,o.w,o.h);}}
    function atores(g,r){return (objects[r]||[]).map(o=>({y:o.base,render:()=>sprite(g,o.name,o.x,o.y,o.w,o.h)}));}
    function update(r,p,dt,chuva,noite){for(const b of birds[r]||[]){if(b.flight<=0){if(Math.hypot(p.x-b.x,p.y-b.y)<115||chuva>.45){b.flight=2.5;b.dir=p.x>b.x?-1:1;}else{b.phase+=dt;b.x=b.ox+Math.sin(b.phase*.65)*12;b.y=b.oy+Math.sin(b.phase*.8)*4;}}else{b.flight-=dt;b.x+=b.dir*72*dt;b.y-=30*dt;if(b.flight<=0){b.x=b.ox;b.y=b.oy;}}}}
    function passaros(g,r,t,chuva,noite){if(noite>.7||chuva>.65)return;for(const b of birds[r]||[]){const fly=b.flight>0;const f=fly?2+Math.floor(t/115)%2:Math.floor(t/600+b.type)%2;const height=fly?Math.min(52,Math.sin(Math.PI*(2.5-b.flight)/2.5)*65):0;g.save();g.translate(Math.round(b.x),Math.round(b.y-height));g.scale(b.dir,1);sprite(g,`bird_${b.type}_${f}`,-24,-40,48,42);g.restore();}}
    return {piso,atores,update,passaros};
})();
