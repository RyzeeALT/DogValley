const vidaCanina = (()=>{
    let acao=null, bolsa={};
    const sprites=Array.from({length:5},(_,i)=>{const img=new Image();img.src=`assets/dog_rest/sit_${i}.png`;return img;});
    const clean = raw=>Object.fromEntries(dogAccessories.map(a=>[a.id,raw?.[a.id]===true]));
    function carregar(raw){bolsa=clean(raw);acao=null;}
    function snapshot(){return clean(bolsa);}
    function comprar(id){if(!dogAccessories.some(a=>a.id===id)||bolsa[id])return false;bolsa[id]=true;return true;}
    function tem(id){return bolsa[id]===true;}
    function iniciar(i,tipo,t){if(acao)return false;acao={i,tipo,inicio:t,duracao:tipo==='sentar'?2800:tipo==='pata'?1600:1900};return true;}
    function cancelar(){acao=null;}
    function atualizar(t,callback){if(acao&&t-acao.inicio>=acao.duracao){const a=acao;acao=null;callback(a);}}
    const ativa=i=>!!acao&&Number.isInteger(i)&&acao.i===i;
    function pose(cao,pose,t,frames){if(!ativa(cao.id))return pose;
        return {...pose,altura:80,salto:0,truque:({sentar:'sit',pata:'paw',farejar:'sniff',cavar:'dig',rolar:'roll'})[acao.tipo]};}
    function efeito(g,cao,t){if(!ativa(cao.id))return;const f=(t-acao.inicio)/acao.duracao;g.save();const x=cao.x,y=cao.y;
        if(acao.tipo==='cavar'){for(let i=0;i<8;i++){const k=(f*3+i/8)%1;g.fillStyle=i%2?'#a77742':'#d8ab65';g.fillRect(Math.round(x+(i%2?1:-1)*k*(12+i*4)),Math.round(y-4-Math.sin(k*Math.PI)*28),4,4);}}
        if(acao.tipo==='farejar'){g.font='18px DogValleyPixel';g.fillStyle='#fff1c7';g.fillText('?',x-4,y-85-Math.sin(f*6)*6);for(let i=0;i<3;i++){g.fillStyle='#f4e8bf';g.fillRect(x-13+i*8,y-8-Math.sin(f*10+i)*4,3,3);}}

        g.restore();}
    return {clean,carregar,snapshot,comprar,tem,iniciar,cancelar,atualizar,ativa,pose,efeito};
})();
