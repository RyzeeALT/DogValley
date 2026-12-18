// Fishing takes place inside the world, using its simulation clock. No second RAF loop.
const pescaAnimada=(()=>{
    const CAST=840, REEL=850, RESULT=1250, SCALE=1.8;
    const names=['violeta','musgo','vinho','indigo'];
    const load=path=>{const img=new Image();img.src='assets/'+path+'.png';return img;};
    const arms=Object.fromEntries(names.map(name=>[name,pescaPoses.map((_,i)=>load('pesca287/arm_'+name+'_'+String(i).padStart(2,'0')))]));
    const full=pescaPoses.map((_,i)=>load('pesca287/player_fish_'+String(i).padStart(2,'0')));
    const fishArt=Object.fromEntries(['trout','perch','goldfish'].map(id=>[id,load('expansao/'+id)]));
    let session=null, lastHud='', held=false;
    const $=id=>document.getElementById(id);
    const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
    function syncHUD(t){
        const box=$('fishingHud');if(!box)return;
        box.hidden=!session;
        if(!session){lastHud='';document.body.classList.remove('fishing-active');return;}
        document.body.classList.add('fishing-active');
        const {phase,c,result}=session;
        const label=phase==='cast'?'Lançando a linha…':phase==='wait'?'Aguardando a fisgada…':phase==='bite'?'Fisgou! Mantenha o peixe na faixa verde.':phase==='reel'?'Recolhendo a linha…':result.message;
        const signature=phase+':'+label;
        if(lastHud!==signature){
            $('fishingLabel').textContent=label;
            $('fishWorldBar').hidden=phase!=='bite';
            $('fishWorldReel').hidden=phase!=='bite';
            $('fishWorldCancel').hidden=phase==='reel'||phase==='result';
            $('fishWorldHint').textContent=phase==='bite'?'Segure Espaço para subir; solte para descer.':phase==='result'?'':phase==='reel'?'':'Esc para cancelar';
            $('fishWorldZone').style.height=(c.width+8)+'%';
            box.dataset.phase=phase;lastHud=signature;
        }
        if(phase==='bite'){
            $('fishWorldZone').style.bottom=(session.bar-(c.width+8)/2)+'%';
            $('fishWorldNeedle').style.bottom=session.fish+'%';
            $('fishWorldNeedle').style.backgroundImage='url(assets/expansao/'+c.fish+'.png)';
            $('fishWorldTimer').style.width=(100*session.progress)+'%';
            $('fishWorldTimer').parentElement?.setAttribute('aria-label','Captura '+Math.round(session.progress*100)+'%');
        }
    }
    function start(t){
        if(session||regiaoAtual!=='pradaria'||!deckNilo.piso(p.x,p.y))return false;
        // Find actual water, not the deck or decorative blocked margin.
        let target=null;
        const plants=[...mundo262.enfeites('pradaria').filter(o=>o.name.startsWith('lily')),...natureza2853.elementos('pradaria').filter(o=>o.water)];
        const openWater=(x,y)=>[[-12,0],[12,0],[0,-12],[0,12],[0,0]].every(([dx,dy])=>regioes.pradaria.agua(x+dx,y+dy)&&!deckNilo.margem(x+dx,y+dy)&&!deckNilo.piso(x+dx,y+dy))&&!plants.some(o=>x>=o.x-13&&x<=o.x+o.w+13&&y>=o.y-13&&y<=o.y+o.h+13);
        for(const dy of [112,100,124,88,136,72,148])for(const dx of [80,60,100,40,120,20,140,0,-20,-40,-60]){
            const x=Math.round(p.x+dx),y=Math.round(p.y-dy);
            if(!target&&openWater(x,y))target={x,y};
        }
        if(!target)return false;
        const c=gameplay.castLine(t,CAST+1800+Math.random()*2600);
        if(!c)return false;
        session={phase:'cast',c,start:t,phaseStart:t,origin:{x:p.x,y:p.y},target,result:null};
        held=false;keys.clear();p.dir=3;p.walk=false;p.run=false;
        sons.efeito('throw');syncHUD(t);return true;
    }
    function cancel(){if(!session)return false;held=false;gameplay.cancelCast();session=null;syncHUD(0);return true;}
    function hold(value){held=!!value && session?.phase==='bite';}
    function reel(t){return false;}
    function finish(t,success){
        const s=session;held=false;
        s.result=success?gameplay.resolveCast(t,true):{ok:false,message:'O peixe escapou!'};
        if(!success)gameplay.cancelCast();
        s.phase='reel';s.phaseStart=t;sons.efeito('throw');syncHUD(t);
    }
    function update(t){
        if(!session)return;
        if(regiaoAtual!=='pradaria'||Math.hypot(p.x-session.origin.x,p.y-session.origin.y)>3){cancel();return;}
        const s=session;
        if(s.phase==='cast'&&t-s.start>=CAST){s.phase='wait';s.phaseStart=s.start+CAST;sons.efeito('splash');}
        if(s.phase==='wait'&&t>=s.c.start+s.c.wait){s.phase='bite';s.phaseStart=s.c.start+s.c.wait;s.bar=50;s.fish=50;s.velocity=0;s.progress=.30;s.last=t;held=false;sons.efeito('bite');}
        if(s.phase==='bite'){
            const dt=clamp((t-s.last)/1000,0,.1);s.last=t;
            const elapsed=(t-s.phaseStart)/1000, difficulty=s.c.fish==='goldfish'?1.22:s.c.fish==='perch'?1.12:.85;
            s.fish=clamp(50+26*Math.sin(elapsed*1.5*difficulty)+15*Math.sin(elapsed*3.1*difficulty+.4)+7*Math.sin(elapsed*.63),7,93);
            const half=(s.c.width+8)/2;
            s.velocity=clamp(s.velocity+(held?245:-225)*dt,-90,90);
            s.bar=clamp(s.bar+s.velocity*dt,half,100-half);
            if(s.bar===half||s.bar===100-half)s.velocity=0;
            const inside=Math.abs(s.fish-s.bar)<=half;
            s.progress=clamp(s.progress+dt*(inside?.15:-.10*difficulty));
            if(s.progress>=1)finish(t,true);else if(s.progress<=0||elapsed>=45)finish(t,false);
        }
        if(s.phase==='reel'&&t-s.phaseStart>=REEL){s.phase='result';s.phaseStart+=REEL;sons.efeito(s.result.ok?'complete':'menu');$('status').textContent=s.result.message;}
        if(s.phase==='result'&&t-s.phaseStart>=RESULT){session=null;syncHUD(t);return;}
        syncHUD(t);
    }
    function spriteIndex(s,t){
        if(s.phase==='cast')return Math.min(11,Math.floor(clamp((t-s.start)/CAST)*12));
        if(s.phase==='wait')return Math.floor((t-s.phaseStart)/500)%2?11:12;
        if(s.phase==='bite')return Math.floor((t-s.phaseStart)/115)%2?13:14;
        if(s.phase==='reel')return [14,15,14,16,15,16,12][Math.min(6,Math.floor(clamp((t-s.phaseStart)/REEL)*7))];
        return 16;
    }
    function tip(s,i){const [x,y]=pescaPoses[i].tip;return {x:s.origin.x+(x-40)*SCALE,y:s.origin.y+(y-76)*SCALE};}
    function bobber(s,t,i){
        const a=tip(s,i);
        if(s.phase==='cast'){
            const f=clamp((t-s.start-CAST*.38)/(CAST*.62));
            return {x:a.x+(s.target.x-a.x)*f,y:a.y+(s.target.y-a.y)*f-Math.sin(f*Math.PI)*75,water:f===1};
        }
        if(s.phase==='reel'){
            const f=clamp((t-s.phaseStart)/REEL),hand={x:s.origin.x+22,y:s.origin.y-27};
            return {x:s.target.x+(hand.x-s.target.x)*f,y:s.target.y+(hand.y-s.target.y)*f-Math.sin(f*Math.PI)*48,water:f<.1};
        }
        if(s.phase==='result')return {x:s.origin.x+22,y:s.origin.y-27,water:false};
        const bob=s.phase==='bite'?Math.sin(t/70)*4:Math.sin(t/260)*1.6;
        return {x:s.target.x,y:s.target.y+bob,water:true};
    }
    function line(ctx,t){
        if(!session)return;
        const s=session,i=spriteIndex(s,t),a=tip(s,i),b=bobber(s,t,i);
        if(s.phase==='cast'&&t-s.start<CAST*.38||s.phase==='result')return;
        ctx.save();ctx.lineWidth=1.6;ctx.strokeStyle='#e8ede1';ctx.beginPath();ctx.moveTo(Math.round(a.x),Math.round(a.y));ctx.quadraticCurveTo((a.x+b.x)/2+3,(a.y+b.y)/2+(s.phase==='wait'?12:3),Math.round(b.x),Math.round(b.y));ctx.stroke();
        if(b.water){
            const ripple=(t/440)%1;ctx.globalAlpha=(1-ripple)*.7;ctx.strokeStyle='#d5eff0';ctx.beginPath();ctx.ellipse(b.x,b.y,5+ripple*15,2+ripple*6,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
        }
        ctx.fillStyle='#472d2a';ctx.fillRect(Math.round(b.x-3),Math.round(b.y-5),6,10);ctx.fillStyle='#f6ece0';ctx.fillRect(Math.round(b.x-2),Math.round(b.y-4),4,4);ctx.fillStyle='#d6574b';ctx.fillRect(Math.round(b.x-2),Math.round(b.y),4,4);
        if(s.phase==='reel'&&s.result.ok&&fishArt[s.result.fish]?.naturalWidth){ctx.drawImage(fishArt[s.result.fish],Math.round(b.x-11),Math.round(b.y-10),22,22);}
        ctx.restore();
    }
    function playerPose(ctx,t){
        if(!session)return false;
        const s=session,i=spriteIndex(s,t),x=Math.round(s.origin.x-40*SCALE),y=Math.round(s.origin.y-76*SCALE),w=80*SCALE;
        const layer=arms[appearance.roupa]?.[i],body=figurino.quadro(player[3][0],appearance,3);
        if(!layer?.naturalWidth||!body?.naturalWidth){if(full[i]?.naturalWidth)ctx.drawImage(full[i],x,y,w,w);else return false;}
        else {
            // Render body except moving right forearm. Preserve the player's chosen wardrobe.
            const bw=body.naturalWidth,bh=body.naturalHeight, drawPart=(sx,sy,sw,sh)=>ctx.drawImage(body,sx*bw/40,sy*bh/50,sw*bw/40,sh*bh/50,x+(20+sx)*SCALE,y+(26+sy)*SCALE,sw*SCALE,sh*SCALE);
            drawPart(0,0,40,36);drawPart(0,36,26,6);drawPart(35,36,5,6);drawPart(0,42,40,8);
            ctx.drawImage(layer,x,y,w,w);
        }
        if(s.phase==='result'&&s.result.ok&&fishArt[s.result.fish]?.naturalWidth){ctx.drawImage(fishArt[s.result.fish],s.origin.x+13,s.origin.y-115,38,38);}
        return true;
    }
    return {start,update,reel,hold,cancel,active:()=>!!session,state:()=>session?{...session}:null,playerPose,line,resources:()=>[...Object.values(arms).flat(),...full,...Object.values(fishArt)]};
})();
