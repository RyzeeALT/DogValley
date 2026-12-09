// Reflexos de entidades recortados pela máscara da água e das poças.
const reflexos = (()=>{
    const layer=document.createElement('canvas'), mask=document.createElement('canvas');
    for(const c of [layer,mask]){c.width=362;c.height=272;}
    const ctx=layer.getContext('2d'),m=mask.getContext('2d');
    const masks={};for(const id of ['vila','campoSul','pradaria']){const i=new Image();i.src=`assets/water/${id}.png`;masks[id]=i;}
    function desenhar(g,id,t,entities,wet,quality){
        if(quality==='low')return;
        ctx.clearRect(0,0,362,272);m.clearRect(0,0,362,272);
        if(masks[id]?.naturalWidth)m.drawImage(masks[id],0,0,362,272);
        m.save();m.scale(.25,.25);polimento.mascaraPocas(m,id);m.restore();
        ctx.save();ctx.scale(.25,.25);ctx.imageSmoothingEnabled=false;
        for(const e of entities){
            if(!e.img?.naturalWidth)continue;
            const nearWater=id==='vila'?e.y+e.h*.65>995:id==='campoSul'?(e.y<105 || (e.x>160&&e.x<580&&e.y<775&&e.y+e.h*.65>585)):id==='pradaria'&&e.x>850&&e.y>540;
            if(!nearWater && wet<.025)continue;
            // Espelhamento vertical, com compressão e oscilação pela água.
            ctx.save();ctx.globalAlpha=e.alpha??.25;
            ctx.translate(Math.round(e.x+Math.sin(t/380+e.x)*3),Math.round(e.y));ctx.scale(1,-.65);
            ctx.drawImage(e.img,-e.w/2,-e.h,e.w,e.h);ctx.restore();
        }
        ctx.restore();ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0);ctx.globalCompositeOperation='source-over';
        g.save();g.imageSmoothingEnabled=false;g.drawImage(layer,0,0,1448,1086);g.restore();
    }
    function nuvens(ctx,t,night,rain,quality){
        if(quality==='low'||night>.8||rain>.65)return;
        ctx.save();ctx.fillStyle='#304e43';ctx.globalAlpha=.075*(1-night)*(1-rain);
        for(let i=0;i<3;i++){
            const x=((t*.026+i*620)%2048)-300,y=160+i*325;
            // Contorno escalonado suave, mantendo a estética do cenário.
            ctx.beginPath();
            for(const [dx,dy,w,h] of [[0,32,230,64],[24,12,174,100],[62,0,105,124],[210,48,45,32]])ctx.rect(Math.round((x+dx)/8)*8,y+dy,w,h);
            ctx.fill();
        }
        ctx.restore();
    }
    return {desenhar,nuvens};
})();
