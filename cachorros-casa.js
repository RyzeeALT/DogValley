// Cães adotados que não estão acompanhando o jogador moram na casa.
// Rotas livres no interior, sem raio artificial em torno do local de adoção.
const caesCasa=(()=>{
    const states=new Map();
    const bed={x:1046,y:812};const access={x:944,y:806};
    const floor=[{x:610,y:550},{x:800,y:550},{x:900,y:660},{x:650,y:770},{x:800,y:790},{x:550,y:700},{x:915,y:505},{x:580,y:875},{x:865,y:880}];
    const sprite=Array.from({length:5},(_,i)=>{const img=new Image();img.src=`assets/dog_rest/sleep_${i}.png`;return acessoriosCaes.registrar(img,i,'rest',0,0);});
    const upgraded=()=>moradia.snapshot().upgrades.includes('cama');
    function reset(){states.clear();}
    function send(d,all,staticFree){
        const others=all.filter(o=>o!==d&&o.home==='casa'&&companheiros.ativo()!==o.id);
        const onBed=upgraded()&&!others.some(o=>states.get(o.id)?.bed);
        const open=floor.filter(q=>staticFree(q.x,q.y)&&others.every(o=>Math.hypot(q.x-o.x,q.y-o.y)>60));
        const q=onBed?bed:open[d.id%Math.max(1,open.length)]||floor[d.id%floor.length];
        Object.assign(d,{home:'casa',x:q.x,y:q.y,walk:false,dir:0});
        states.set(d.id,{mode:'sleep',bed:onBed,until:null,route:[],stride:0});
    }
    function release(d){states.delete(d.id);}
    function update(d,all,player,t,dt,staticFree){
        let s=states.get(d.id);if(!s){send(d,all,staticFree);s=states.get(d.id);}
        const others=all.filter(o=>o!==d);
        // No extra arbitrary walk radius. Static furniture and other dogs are respected.
        const free=(x,y)=>staticFree(x,y)&&others.every(o=>Math.hypot(o.x-x,o.y-y)>38)&&Math.hypot(player.x-x,player.y-y)>32;
        d.walk=false;if(s.until===null)s.until=t+8500+d.id*650;
        if(s.mode==='sleep'&&s.bed&&!upgraded()){s.bed=false;Object.assign(d,access);s.until=t+1000;}
        if(t>=s.until&&s.mode!=='walk'){
            if(s.bed){Object.assign(d,access);s.bed=false;}
            // Rest on the bed if free, otherwise choose any reachable floor tile.
            const rest=t%27000<9000||companheiros.perfil(d.id).energia<45;
            const wantsBed=rest&&upgraded()&&!others.some(o=>states.get(o.id)?.bed||states.get(o.id)?.wantsBed);
            const candidates=[];if(wantsBed)candidates.push(access);
            for(let i=0;i<22;i++)candidates.push({x:280+Math.random()*880,y:310+Math.random()*580});
            candidates.push(...floor);
            let route=[];let target=null;
            for(const q of candidates){if(!free(q.x,q.y)||Math.hypot(q.x-d.x,q.y-d.y)<55)continue;route=companheiros.segmento(d,q,free)?[q]:companheiros.rota(d,q,free);if(route.length){target=q;break;}}
            if(route.length){s.mode='walk';s.route=route;s.wantsBed=target===access&&wantsBed;s.rest=rest;s.until=t+18000;}
            else{s.mode='sleep';s.until=t+2200;}
        }
        if(s.mode==='walk'){
            if(t>=s.until){s.mode='sleep';s.until=t+3000;s.wantsBed=false;return;}
            while(s.route.length&&Math.hypot(s.route[0].x-d.x,s.route[0].y-d.y)<3)s.route.shift();
            if(!s.route.length){if(s.wantsBed&&upgraded()&&!others.some(o=>states.get(o.id)?.bed)){Object.assign(d,bed);s.bed=true;}s.wantsBed=false;s.mode=s.rest?'sleep':'idle';s.until=t+(s.rest?11000:2800)+d.id*90;return;}
            const q=s.route[0],dx=q.x-d.x,dy=q.y-d.y,len=Math.hypot(dx,dy),step=Math.min(len,52*dt);const x=d.x+dx/len*step,y=d.y+dy/len*step;
            if(!staticFree(x,y)||others.some(o=>Math.hypot(o.x-x,o.y-y)<30)||Math.hypot(player.x-x,player.y-y)<28){s.mode='idle';s.until=t+900;s.wantsBed=false;return;}
            d.dir=Math.abs(dx)>Math.abs(dy)?dx>0?1:2:dy>0?0:3;Object.assign(d,{x,y,walk:step>.001});s.stride+=step;
        }
        if(s.mode==='sleep')companheiros.premiar(d.id,{energia:dt*(s.bed?.50:.20)});
    }
    function pose(d,t,dogs){const s=states.get(d.id);const sleeping=s?.mode==='sleep';return {img:sleeping&&sprite[d.t].naturalWidth?sprite[d.t]:dogs[d.t][d.dir][d.walk?Math.floor((s?.stride||0)/10)%4:0],altura:80,salto:0,modo:sleeping?'sleep':'idle',dormindo:sleeping,sentado:false,molhado:0};}
    const onBed=d=>states.get(d.id)?.bed===true;
    return {reset,send,release,update,pose,onBed};
})();
