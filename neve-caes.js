// Neve visível no pelo, aderida aos pixels de cada pose. Cache em três níveis.
const neveCaes=(()=>{
    const flakes=Array.from({length:3},(_,i)=>{const im=new Image();im.src=`assets/estacoes/efeitos/pelo_neve_${i}.png?v=274`;return im;});
    const cache=new WeakMap();
    function compor(img,amount){
        if(!img?.naturalWidth||amount<.12||!flakes.every(i=>i.naturalWidth))return img;
        const stage=Math.min(3,Math.max(1,Math.ceil(amount*3)));
        let levels=cache.get(img);if(!levels){levels=new Map();cache.set(img,levels);}if(levels.has(stage))return levels.get(stage);
        const c=document.createElement('canvas');c.width=40;c.height=42;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(img,0,0,40,42);
        const data=ctx.getImageData(0,0,40,42).data;
        const layer=document.createElement('canvas');layer.width=40;layer.height=42;const lg=layer.getContext('2d');lg.imageSmoothingEnabled=false;
        const columns=[19,11,28,7,32,23];
        for(let i=0;i<stage*2;i++){
            const x=columns[i];let y=-1;
            for(let j=1;j<35;j++){if(data[(j*40+x)*4+3]>200&&data[((j+1)*40+x)*4+3]>200){y=j+1;break;}}
            if(y>=0)lg.drawImage(flakes[i%3],x-2,y,5,3);
        }
        lg.globalCompositeOperation='destination-in';lg.drawImage(c,0,0);ctx.drawImage(layer,0,0);
        Object.defineProperties(c,{complete:{value:true},naturalWidth:{value:40},naturalHeight:{value:42}});levels.set(stage,c);return c;
    }
    function vestir(pose){const img=compor(pose.img,pose.neve||0);return img===pose.img?pose:{...pose,img};}
    function particulas(ctx,cao,pose,t){
        const f=(t%650)/650;ctx.save();ctx.globalAlpha=.85*(1-f);
        for(let i=0;i<10;i++){const im=flakes[i%3];if(!im.naturalWidth)continue;const a=i*Math.PI*2/10,r=15+f*38;ctx.drawImage(im,Math.round(cao.x+Math.cos(a)*r),Math.round(cao.y-48+Math.sin(a)*r*.6+f*9),7,5);}
        ctx.restore();
    }
    return {vestir,compor,particulas};
})();
