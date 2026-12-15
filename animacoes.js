// Atlas de animações e controlador de estados. O movimento é medido em pixels reais.
const animacoes = (() => {
    const counts={idle:4,run:4,sit:3,sleep:3,sniff:4,dig:4,paw:4,shake:4,eat:4,happy:4,roll:4,blink:4,yawn:4};
    const atlas=new Map(), frames=new Map(), players=new Map();
    let states=new WeakMap(), actions=new WeakMap();
    const seq=[0,1,2,3];
    function preloader(){
        for(let type=0;type<5;type++)for(const action of Object.keys(counts)){
            const key=type+'_'+action,img=new Image();img.src=`assets/anim24/d${key}.png`;atlas.set(key,img);
        }
        for(let dir=0;dir<4;dir++)for(const action of ['idle','pet','throw','eat','pick'])for(let f=0;f<4;f++){
            const key=`${dir}_${action}_${f}`,img=new Image();img.src=`assets/anim24/p${key}.png`;players.set(key,img);
        }
    }
    function frame(type,dir,action,index,fallback){
        const key=type+'_'+action,src=atlas.get(key);if(!src?.naturalWidth)return fallback;
        const n=counts[action],i=Math.min(n-1,Math.max(0,index)),id=`${key}_${dir}_${i}`;
        if(!frames.has(id)){
            const c=document.createElement('canvas');c.width=40;c.height=42;
            const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src,i*40,dir*42,40,42,0,0,40,42);
            // Mantém o contrato de imagem dos demais renderizadores.
            Object.defineProperties(c,{complete:{value:true},naturalWidth:{value:40},naturalHeight:{value:42}});frames.set(id,acessoriosCaes.registrar(c,type,action,dir,i));
        }return frames.get(id);
    }
    function command(entity,action,t,duration=900){actions.set(entity,{action,start:t,duration});}
    function actionOf(entity,t){const a=actions.get(entity);if(!a)return null;if(t-a.start>=a.duration){actions.delete(entity);return null;}return a;}
    function respiracao(entity,t,sleeping=false) {
        const phase = (t + (entity.id ?? 0)*379) / (sleeping ? 620 : 440);
        return 80 + Math.round(1 - Math.cos(phase));
    }
    function dog(entity,base,t,sprites,mode,dt,forced){
        let s=states.get(entity);if(!s){s={x:entity.x,y:entity.y,mode:'idle',since:t,step:0};states.set(entity,s);}
        const moved=Math.hypot(entity.x-s.x,entity.y-s.y);s.x=entity.x;s.y=entity.y;
        const speed=dt>0?moved/dt:0;const walking=moved>.045&&moved<60&&entity.walk;
        let a=actionOf(entity,t);let next=forced|| (a?.action) || (base.sacudindo?'shake':walking?((speed>265||mode==='play')?'run':'walk'):base.dormindo?'sleep':mode==='sit'||base.sentado?'sit':mode==='sniff'?'sniff':mode==='play'?'happy':mode==='eat'?'eat':'idle');
        if(next==='idle'&&entity.dir===0){const phase=(t+entity.x*13)%6500;if(phase<380)next='blink';else if(phase>5700&&phase<6350&&base.modo==='idle')next='yawn';}
        if(next!==s.mode){s.mode=next;s.since=t;if(!['walk','run'].includes(next))s.step=0;}
        if(walking)s.step+=moved;
        const elapsed=t-s.since;
        let index=next==='walk'||next==='run'?Math.floor(s.step/(next==='run'?19:15))%4:next==='sit'?Math.min(2,Math.floor(elapsed/110)):next==='sleep'?1:next==='idle'?0:Math.floor(elapsed/(next==='shake'?85:150))%4;
        if(a&&next===a.action)index=Math.min(counts[next]-1,Math.floor((t-a.start)/a.duration*counts[next]));
        let img=next==='walk'?sprites[entity.t][entity.dir][seq[index]]:frame(entity.t,entity.dir,next,index,base.img);
        return {...base,img,altura:['idle','sleep','sit'].includes(next)?respiracao(entity,t,next==='sleep'):80,salto:base.salto||0,anim:next,frame:index,dormindo:next==='sleep'};
    }
    function player(p,t,walk,run){
        const a=actionOf(p,t), state=a?.action||(!p.walk?'idle':null);
        if(state){const idx=a?Math.min(3,Math.floor((t-a.start)/a.duration*4)):Math.floor(t/510)%4;const img=players.get(`${p.dir}_${state}_${idx}`);if(img?.naturalWidth)return img;}
        const i=p.walk?Math.floor((p.stride||0)/21)%4:0;
        return p.run&&run[p.dir][i].naturalWidth?run[p.dir][i]:walk[p.dir][i];
    }
    function reset(){states=new WeakMap();actions=new WeakMap();}
    preloader();return {dog,respiracao,player,command,actionOf,reset,frame};
})();
