// DogValley 0.18 — estatísticas, histórico, ferramentas e detalhes de exploração.
const avancado = (() => {
    const number = v => typeof v === 'number' && Number.isFinite(v) ? Math.min(1e12, Math.max(0,v)) : 0;
    const eventos = {purchase:'Compra',delivery:'Entrega',training:'Treinamento',daily:'Diária',region:'Exploração',sign:'Placa',adoption:'Adoção',care:'Cuidado',sale:'Venda',quest:'Missão',friend:'Amizade',garden:'Jardinagem',fishing:'Pesca',festival:'Festival'};
    function clean(raw) {
        const s = raw || {};
        return { seconds:number(s.seconds),distance:number(s.distance),running:number(s.running),earned:number(s.earned),spent:number(s.spent),
            history:Array.isArray(s.history)?s.history.slice(0,60).filter(e=>e && Object.hasOwn(eventos,e.type) && typeof e.text==='string').map(e=>({type:e.type,text:e.text.slice(0,120),date:typeof e.date==='string'?e.date.slice(0,30):''})):[] };
    }
    let stats=clean(), animation=null, photo=false, debug=false, collisions=false, mapVisible=false;
    let fps=60, lastHUD=-Infinity, lastMap=-Infinity, bridge=null;
    const $a=id=>document.getElementById(id);
    const miniImages={};
    for(const [id,r] of Object.entries(regioes)) { const img=new Image();img.src=`assets/${r.imagem}.png`;miniImages[id]=img; }
    function init(api) {
        bridge=api;
        $a('mapToggle').onclick=()=>{mapVisible=!mapVisible; sync();};
        $a('photoExit').onclick=()=>setPhoto(false);
        $a('photoCapture').onclick=capture;
        $a('debugClose').onclick=()=>setDebug(false);
        $a('debugCollisions').onchange=e=>{collisions=e.target.checked;};
        document.querySelectorAll('[data-debug]').forEach(b=>b.onclick=()=>{bridge.command(b.dataset.debug);});
        sync();
    }
    function sync() {
        document.body.classList.toggle('dv-photo',photo);
        $a('miniMap').hidden=!mapVisible || photo;
        $a('mapToggle').textContent=mapVisible?'−': '+';
        $a('mapToggle').setAttribute('aria-expanded',String(mapVisible));
        $a('photoTools').hidden=!photo;
        $a('debugTools').hidden=!debug;
    }
    function setPhoto(value){photo=value;if(value)setDebug(false);sync();bridge?.clear();}
    function setDebug(value){debug=value;if(value){photo=false;}sync();bridge?.clear();}
    function key(e){
        if(e.repeat)return false;
        if(photo && e.key==='Escape'){setPhoto(false);return true;}
        if(debug && e.key==='Escape'){setDebug(false);return true;}
        if(e.key==='F2'){setDebug(!debug);return true;}
        if(e.key==='F8'){setPhoto(!photo);return true;}
        if(e.key==='F3'){mapVisible=!mapVisible;sync();return true;}
        return false;
    }
    function capture(){
        // A captura usa o canvas sem HUD, sem caixas e sem controles HTML.
        if(!photo)return;
        bridge.canvas.toBlob(blob=>{
            if(!blob)return;
            const url=URL.createObjectURL(blob), a=document.createElement('a');
            a.href=url;a.download=`DogValley-foto-${Date.now()}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
        },'image/png');
    }
    function carregar(raw){stats=clean(raw);animation=null;setPhoto(false);setDebug(false);lastHUD=lastMap=-Infinity;}
    function snapshot(){return clean(stats);}
    function tick(dt, dist, run, t, elapsed=dt){stats.seconds+=dt;stats.distance+=dist;if(run)stats.running+=dist;if(elapsed>0)fps=fps*.9+.1/elapsed;if(animation && t-animation.start>=animation.duration)animation=null;}
    function record(type,text,coins=0){
        if(!Object.hasOwn(eventos,type))return;
        if(coins>0)stats.earned+=coins;else stats.spent-=coins;
        stats.history.unshift({type,text,date:new Date().toISOString()});stats.history.length=Math.min(60,stats.history.length);
    }
    function animate(type, target, t, item){animation={type,target,start:t,duration:type==='pick'?1380:650,item};}
    function locked(){return !!animation;}
    function cancelAnimation(){animation=null;}
    function playerPose(img,p,t,draw){
        if(!animation)return false;
        const a=Math.max(0,Math.min(1,(t-animation.start)/animation.duration));
        const bend=Math.sin(a*Math.PI);
        if(animation.type==='pick'){
            const item=animation.item, target=animation.target;
            const reach=Math.max(0,Math.min(1,(a-.15)/.38));
            const ease=reach*reach*(3-2*reach);
            const handX=p.x+(p.dir===1?18:p.dir===2?-18:0);
            const handY=p.y-31;
            const x=target.x+(handX-target.x)*ease;
            const y=target.y+(handY-target.y)*ease-Math.sin(Math.PI*reach)*10;
            const puttingAway=Math.max(0,(a-.89)/.11);
            const size=Math.max(2,Math.round(32*(1-puttingAway)));
            const iy=y+puttingAway*14;
            if(item?.naturalWidth&&p.dir===3)draw(item,x,iy,size,size);
            draw(img,p.x,p.y,72,90);
            if(item?.naturalWidth&&p.dir!==3)draw(item,x,iy,size,size);
            return true;
        }
        draw(img,p.x,p.y,72,90-Math.round(bend*13));
        if(animation.item?.naturalWidth){
            const target=animation.target;
            const reach=Math.max(0,Math.min(1,(a-.22)/.64));
            const f=animation.type==='pick'?reach:1-reach;
            const x=target.x+(p.x-target.x)*f,y=target.y+(p.y-45-target.y)*f-Math.sin(a*Math.PI)*20;
            draw(animation.item,x,y,32,32);
        }
        return true;
    }
    function marker(ctx,x,y,t,kind='!'){
        const top=y-104-Math.round(Math.sin(t/220)*4);
        ctx.save();ctx.fillStyle='#422b1d';ctx.fillRect(x-12,top,24,25);ctx.fillRect(x-3,top+25,6,5);
        ctx.fillStyle=kind==='!'?'#ffdf82':'#c7dfa0';ctx.fillRect(x-9,top+3,18,19);
        ctx.font='bold 18px DogValleyPixel, monospace';ctx.textAlign='center';ctx.fillStyle='#523620';ctx.fillText(kind,x,top+18);ctx.restore();
    }
    function worldMarkers(ctx,id,t,mission,pets,spots){
        if(photo)return;
        if(animation){
            const a=Math.max(0,Math.min(1,(t-animation.start)/animation.duration));
            const x=animation.type==='deliver'?animation.target.x:bridge.player.x;
            const y=(animation.type==='deliver'?animation.target.y:bridge.player.y)-100-a*20;
            ctx.save();ctx.globalAlpha=Math.min(1,(1-a)*3);ctx.fillStyle='#673b32';
            ctx.fillRect(x-9,y,8,8);ctx.fillRect(x+1,y,8,8);ctx.fillRect(x-9,y+5,18,6);ctx.fillRect(x-6,y+11,12,4);ctx.fillRect(x-3,y+15,6,3);
            ctx.fillStyle=animation.type==='deliver'?'#ef7c82':'#ffe396';ctx.fillRect(x-7,y+2,5,5);ctx.fillRect(x+2,y+2,5,5);ctx.fillRect(x-7,y+7,14,3);ctx.fillRect(x-4,y+10,8,4);ctx.restore();
            return;
        }
        if(id==='vila'||(mission?.stage==='return'&&pets[mission.dog].home===id)){
            if(mission){if(mission.stage==='return'&&pets[mission.dog].home!==id&&companheiros.ativo()!==mission.dog)return;const o=mission.stage==='search'?spots[mission.spot]:pets[mission.dog];marker(ctx,o.x,o.y+(mission.stage==='search'?43:0),t,'!');}

        }
    }
    function hud(state,t){
        if(photo)return;
        const {id,p,dogs,objective,rects,clock,weather}=state;
        if(t-lastMap>=120 && mapVisible){
            lastMap=t;const c=$a('miniCanvas'),ctx=c.getContext('2d'),w=c.width,h=c.height;
            ctx.imageSmoothingEnabled=false;ctx.fillStyle='#729b4e';ctx.fillRect(0,0,w,h);
            const img=miniImages[id];if(img.naturalWidth)ctx.drawImage(img,0,0,w,h);
            if(id!=="casa"){ctx.save();ctx.scale(w/1448,h/1086);estacoes.mapa(ctx,id);ctx.restore();}
            if(id==='casa')casaVisual.minimapa(ctx,w,h);
            const sx=w/1448,sy=h/1086;
            const dot=(x,y,color,size)=>{ctx.fillStyle='#35291d';ctx.fillRect(Math.round(x*sx-size/2)-1,Math.round(y*sy-size/2)-1,size+2,size+2);ctx.fillStyle=color;ctx.fillRect(Math.round(x*sx-size/2),Math.round(y*sy-size/2),size,size);};
            for(const d of dogs)dot(d.x,d.y,'#ffe3af',3);
            for(const exit of regioes[id].saidas){const q=pontoSaida(exit);dot(q.x,q.y,'#91dbff',5);}
            const interest={vila:[700,380],campoSul:[1030,498],residencial:[724,455],bosque:[1164,420],pradaria:[380,700],casa:[724,470]}[id];if(interest)dot(...interest,'#91d17c',4);
            if(objective)dot(objective.x,objective.y,'#ffd14a',6);
            dot(p.x,p.y,'#b591ff',5);
            $a('miniName').textContent=regioes[id].nome;
            $a('miniGoal').textContent=state.goal;
        }
        if(debug && t-lastHUD>=250){lastHUD=t;$a('debugStats').textContent=`FPS ${Math.round(fps)} · ${regioes[id].nome}\nX ${Math.round(p.x)} / Y ${Math.round(p.y)} · ${dogs.length} cães\n${clock} · ${weather}\n${rects.length} colisões estáticas`;}
    }
    function hitboxes(ctx,rects,p,dogs,poligonos=[]){
        if(photo || !debug || !collisions)return;
        ctx.save();ctx.lineWidth=2;ctx.fillStyle='#ed535438';ctx.strokeStyle='#f16158';
        for(const [x,y,w,h] of rects){ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);}
        ctx.strokeStyle="#74d5ef";ctx.fillStyle="#6ad5e840";
        for(const forma of poligonos){
            ctx.beginPath();ctx.moveTo(forma[0][0]*4,forma[0][1]*4);
            for(const [x,y] of forma.slice(1))ctx.lineTo(x*4,y*4);
            ctx.closePath();ctx.fill();ctx.stroke();
        }
        ctx.strokeStyle='#ffc654';for(const d of dogs){const w=d.dir===1||d.dir===2?32:26;ctx.strokeRect(d.x-w,d.y-35,w*2,39);}
        ctx.strokeStyle='#a4ffcb';ctx.strokeRect(p.x-12,p.y-10,24,18);ctx.restore();
    }
    return {init,clean,carregar,snapshot,tick,record,animate,locked,cancelAnimation,playerPose,worldMarkers,hud,hitboxes,key,setPhoto,setDebug,get photo(){return photo;},get debug(){return debug;},eventos};
})();
