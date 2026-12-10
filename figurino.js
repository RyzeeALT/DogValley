// Camadas de pixel art sobre os quadros existentes. A pose e as âncoras vêm do quadro original.
const figurino = (() => {
    const catalogo = {
        cabelo: {
            castanho: { nome:'Castanho' },
            cobre: { nome:'Franja cobre', sombra:[90,30,23], luz:[235,137,68] },
            tranca: { nome:'Trança azul-noite', sombra:[34,30,52], luz:[103,127,158] }
        },
        roupa: {
            violeta: { nome:'Camisa violeta' },
            musgo: { nome:'Jaqueta musgo', sombra:[36,58,43], luz:[148,175,99] },
            vinho: { nome:'Suéter vinho', sombra:[81,34,57], luz:[215,126,136] },
            indigo: { nome:'Jardineira índigo', sombra:[33,53,85], luz:[119,169,186] }
        },
        calcado: {
            couro: { nome:'Sapato de couro' },
            botas: { nome:'Botas de trilha', sombra:[31,40,32], luz:[148,156,98] },
            tenis: { nome:'Tênis do lago', sombra:[28,70,88], luz:[116,191,192] }
        }
    };
    const padrao = { cabelo:'castanho', roupa:'violeta', calcado:'couro' };
    const atlas = globalThis.location?.protocol==='file:' ? new Image() : null;
    if(atlas) atlas.src=atlasFigurino.imagem;
    let cache = new WeakMap();
    function limpar(raw) {
        return Object.fromEntries(Object.keys(padrao).map(tipo => {
            const id = raw?.[tipo];
            return [tipo, typeof id==='string' && Object.hasOwn(catalogo[tipo],id) ? id : padrao[tipo]];
        }));
    }
    const tono = (r,g,b) => (r*2+g*5+b)/8;
    const limitar = v=>Math.max(0,Math.min(1,v));
    function mistura(d,i,op,f) {
        for(let c=0;c<3;c++) d[i+c]=op.sombra[c]+(op.luz[c]-op.sombra[c])*limitar(f);
    }
    function pintar(d,w,h,estilo,dir) {
        const hair = catalogo.cabelo[estilo.cabelo], top = catalogo.roupa[estilo.roupa];
        const shoe = catalogo.calcado[estilo.calcado];
        const hairMask=new Uint8Array(w*h), cloth=new Uint8Array(w*h), shoes=new Uint8Array(w*h);
        let lowest=0, hairTop=h, hairLeft=w, hairRight=0, hairBottom=0, torsoTop=h, torsoBottom=0;
        for(let y=0;y<h;y++) for(let x=0;x<w;x++){
            const p=y*w+x,i=p*4;
            if(d[i+3]<128)continue;
            lowest=Math.max(lowest,y);
            const [r,g,b]=[d[i],d[i+1],d[i+2]];
            const reflexo = y<h*.4 && r<230 && r-g>27 && b<g*.72;
            if(y<h*.66 && r>46 && r-g>16 && g-b>4 && ((r<208 && g<119)||reflexo)) {
                hairMask[p]=1;
                hairTop=Math.min(hairTop,y);hairBottom=Math.max(hairBottom,y);
                hairLeft=Math.min(hairLeft,x);hairRight=Math.max(hairRight,x);
                if(hair.sombra)mistura(d,i,hair,(tono(r,g,b)-35)/106);
            }
            if(y>h*.43 && b>=r*.91 && b-g>16 && r-g>11 && r>34) {
                cloth[p]=1;
                torsoTop=Math.min(torsoTop,y);torsoBottom=Math.max(torsoBottom,y);
                if(top.sombra)mistura(d,i,top,(tono(r,g,b)-26)/91);
            }
        }
        if(shoe.sombra) for(let y=Math.max(torsoBottom+1,lowest-9);y<=lowest;y++)for(let x=0;x<w;x++){
            const p=y*w+x,i=p*4;
            if(d[i+3]<128)continue;
            const [r,g,b]=[d[i],d[i+1],d[i+2]];
            if(r<42 || r>204 || r-g<8 || g-b<2)continue;
            shoes[p]=1;
            mistura(d,i,shoe,(tono(r,g,b)-30)/109);
        }
        const plot=(x,y,c)=>{
            if(x<0||y<0||x>=w||y>=h)return;
            d.set(c,(y*w+x)*4);
        };
        const mid=Math.floor((hairLeft+hairRight)/2);
        if(top.sombra && torsoBottom>torsoTop && dir!==3) {
            const paisagem=dir===0?mid:mid+(dir===1?4:-4);
            for(let y=torsoTop+1;y<torsoBottom;y++) {
                for(let x=paisagem-4;x<=paisagem+4;x++){
                    if(!cloth[y*w+x])continue;
                    if(estilo.roupa==='musgo' && x===paisagem)plot(x,y,y===torsoTop+2?[221,178,100,255]:[50,75,54,255]);
                    if(estilo.roupa==='vinho' && y%4===torsoTop%4 && (x+y)%2===0)plot(x,y,[217,129,128,255]);
                    if(estilo.roupa==='indigo' && Math.abs(x-paisagem)===3 && y<torsoTop+5)plot(x,y,[216,169,88,255]);
                }
            }
        }
        if(estilo.calcado==='tenis') for(let y=lowest-7;y<lowest;y++)for(let x=1;x<w-1;x++){
            if(y>=0 && shoes[y*w+x] && !shoes[(y+1)*w+x])plot(x,y,[208,215,182,255]);
        }
        if(estilo.cabelo==='cobre' && hairTop<h) {
            for(let y=hairTop+2;y<hairTop+8;y++){
                const x=mid+Math.floor((y-hairTop)/2)*(dir===2?-1:1)-1;
                for(let dx=0;dx<3;dx++)if(hairMask[y*w+x+dx])plot(x+dx,y,[226,127,70,255]);
            }
        }
        if(estilo.cabelo==='tranca' && hairBottom>0) {
            const side=dir===1?-1:1;
            const base=dir===3?mid:(side===1?hairRight-3:hairLeft+3);
            const edge=[29,24,38,255], braid=[58,69,106,255], stitch=[106,127,157,255], ribbon=[222,169,88,255];
            for(let row=0;row<10;row++){
                const x=base+side*Math.floor(row/4), y=hairBottom-4+row;
                const width=row>=8?3:5;
                for(let k=0;k<width;k++)plot(x+k-2,y,k===0||k===width-1?edge:row===7?ribbon:(k+row)%3===0?stitch:braid);
            }
        }
        return d;
    }
    function quadro(image, estilo, dir=0) {
        if(!image?.naturalWidth)return image;
        const key=Object.values(estilo).join('/')+'/'+dir;
        if(Object.keys(padrao).every(tipo=>estilo[tipo]===padrao[tipo]))return image;
        let estilos=cache.get(image);
        if(!estilos){estilos=new Map();cache.set(image,estilos);}
        if(estilos.has(key))return estilos.get(key);
        const canvas=document.createElement('canvas');
        canvas.width=40; canvas.height=50;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        ctx.imageSmoothingEnabled=false;
        if(atlas) {
            if(!atlas.naturalWidth)return image;
            const path=new URL(image.src,location.href).pathname.split('/assets/').at(-1);
            const frame=atlasFigurino.quadros.indexOf(path);
            if(frame<0)return image;
            ctx.drawImage(atlas,frame%10*40,Math.floor(frame/10)*50,40,50,0,0,40,50);
        } else {
            ctx.drawImage(image,0,0,40,50);
        }
        const pixels=ctx.getImageData(0,0,40,50);
        pintar(pixels.data,40,50,estilo,dir);
        ctx.putImageData(pixels,0,0);
        Object.defineProperties(canvas,{complete:{value:true},naturalWidth:{value:40},naturalHeight:{value:50}});
        if(estilos.size>=12)estilos.delete(estilos.keys().next().value);
        estilos.set(key,canvas);
        return canvas;
    }
    function amostra(canvas, estilo, image, dir=0) {
        const current = {};
        canvas.previewRequest = current;
        const pending = !image.naturalWidth ? image : atlas && !atlas.naturalWidth ? atlas : null;
        if(pending){
            pending.addEventListener('load',()=>{
                if(canvas.isConnected && canvas.previewRequest===current)amostra(canvas,estilo,image,dir);
            },{once:true});
            return;
        }
        const ctx=canvas.getContext('2d');
        ctx.imageSmoothingEnabled=false;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(quadro(image,estilo,dir),0,0,canvas.width,canvas.height);
    }
    function reset() { cache=new WeakMap(); }
    return {catalogo,limpar,pintar,quadro,amostra,reset};
})();
