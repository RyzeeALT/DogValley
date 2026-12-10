// Coordenadas da arte e da colisão, em células de quatro pixels.
const desenhoCachoeira = {
    rio:[[78,-4],[119,-4],[119,27],[115,43],[132,62],[139,77],[130,93],[112,104],[88,111],[79,126],[83,141],[99,153],[110,170],[112,192],[103,205],[83,216],[65,228],[62,244],[52,258],[43,276],[4,276],[13,258],[19,236],[30,218],[47,205],[57,192],[55,176],[45,160],[34,147],[30,130],[34,113],[43,100],[56,86],[61,74],[60,58],[68,40],[73,22]],
    margem:[[73,-4],[124,-4],[127,33],[147,67],[146,88],[129,104],[95,117],[86,128],[91,142],[106,151],[117,168],[120,191],[111,209],[68,232],[69,246],[57,262],[49,276],[0,276],[6,258],[13,233],[24,215],[49,195],[48,175],[28,150],[23,129],[28,110],[51,81],[53,54],[64,28]],
    pedreiras:[
        [[0,-4],[76,-4],[76,17],[70,31],[67,46],[58,60],[47,63],[38,57],[28,66],[16,63],[0,70]],
        [[119,-4],[174,-4],[182,14],[176,27],[160,32],[151,43],[135,48],[120,46],[116,35]]
    ],
    trilha:[[0,175],[39,177],[71,177],[113,178],[137,179],[170,181],[196,171],[223,171],[247,175],[286,176],[323,176],[363,175],[363,195],[310,195],[282,194],[249,193],[221,191],[201,191],[175,199],[146,200],[116,196],[70,196],[42,196],[0,193]],
    mirante:[[221,178],[223,159],[235,140],[267,134],[289,139],[299,150],[303,174],[295,188],[260,195],[231,192]],
    queda:{x:66,y:25,w:60,h:60},
    ponte:{x:44,y:170,w:79,h:34,travessia:[48,178,119,194]}
};

const cachoeira = (() => {
    const {rio,pedreiras,trilha,mirante,queda,ponte}=desenhoCachoeira;
    const cachoeiraArte = new Image();
    cachoeiraArte.src='assets/natureza/queda_vale.png';
    const ponteArte = new Image();
    ponteArte.src='assets/natureza/ponte_riacho.png';
    const ponto={x:1138,y:674};
    const fonte={x:384,y:304};
    const naAgua=(x,y)=>dentroPoligono(x/4,y/4,rio);
    const rocha=(x,y)=>pedreiras.some(p=>dentroPoligono(x/4,y/4,p));
    const [esq,cima,dir,baixo]=ponte.travessia.map(v=>v*4);
    const tabuleiro=(x,y)=>x>=esq&&x<=dir&&y>=cima&&y<=baixo;
    const agua=(x,y)=>!tabuleiro(x,y)&&naAgua(x,y);
    function bloqueia(x,y) {
        if(rocha(x,y))return true;
        return [[0,0],[-10,0],[10,0],[0,-6],[0,6]].some(([dx,dy])=>agua(x+dx,y+dy)||rocha(x+dx,y+dy));
    }
    const estrada=(x,y)=>dentroPoligono(x/4,y/4,trilha)||dentroPoligono(x/4,y/4,mirante);
    function desenharQueda(g,t,noite) {
        g.save();
        g.scale(4,4);
        if(cachoeiraArte.naturalWidth)g.drawImage(cachoeiraArte,queda.x,queda.y);
        g.globalAlpha=.65-noite*.21;
        for(let i=0;i<20;i++){
            const y=37+Math.floor((t*.057+i*13)%32),x=78+(i*11)%37;
            g.fillStyle=i%3===0?'#ecffff':'#81cefa';
            g.fillRect(x,y,1+i%4/4,Math.min(4+i%7,71-y));
        }
        for(let i=0;i<27;i++){
            const k=(t*.0011+i*.207)%1;
            const x=95+Math.cos(i*2.4)*(9+k*19),y=75+Math.sin(i*2.1)*k*4+k*9;
            g.globalAlpha=(1-k)*.84;g.fillStyle=i%3?'#a9e6ff':'#f0ffff';
            g.fillRect(Math.round(x),Math.round(y),1+i%3,1);
        }
        for(let i=0;i<32;i++){
            const y=85+Math.floor((i*19+t*.011)%185),x=17+(i*29)%111;
            if(!dentroPoligono(x,y,rio)||!dentroPoligono(x+5,y,rio))continue;
            g.globalAlpha=.30;g.fillStyle=i%3?'#a1deff':'#f0fcff';
            g.fillRect(x,y,2+i%4,1);
        }
        g.restore();
    }
    function desenharPonte(g) {
        if(ponteArte.naturalWidth)g.drawImage(ponteArte,ponte.x*4,ponte.y*4,ponte.w*4,ponte.h*4);
    }
    return {agua,rocha,bloqueia,estrada,tabuleiro,ponto,fonte,desenharQueda,desenharPonte,formas:[rio,...pedreiras]};
})();
