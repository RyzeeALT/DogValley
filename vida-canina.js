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
    function pose(cao,pose,t,frames){if(!ativa(cao.id))return pose;const f=(t-acao.inicio)/acao.duracao;const tipo=acao.tipo;let img=pose.img,altura=pose.altura,salto=0;
        if(tipo==='sentar'||tipo==='pata'){img=sprites[cao.t];altura=80;}
        else{img=frames[cao.t][cao.dir][0];altura=tipo==='farejar'?76:74+Math.round(Math.sin(f*35)*4);}
        return {...pose,img:img.naturalWidth?img:pose.img,altura,salto};}
    function enfeite(g,cao,pose,tremor=0){const id=cao.id??(cao===treinamento.cao?treinamento.participante():null);if(id===null||id===undefined)return;const a=companheiros.perfil(id)?.acessorio;if(!a)return;
        const x=Math.round(cao.x+tremor),y=Math.round(cao.y-pose.salto),h=pose.altura,side=cao.dir===1||cao.dir===2;
        const dx=side?(cao.dir===1?8:-8):0;const yy=Math.round(y-h*(side?.36:.29));
        g.save();g.fillStyle='#392821';
        if(a==='coleira'){g.fillRect(x+dx-12,yy,24,7);g.fillStyle='#cb4539';g.fillRect(x+dx-11,yy+1,22,5);g.fillStyle='#f3cd69';g.fillRect(x+dx-2,yy+5,5,5);}
        if(a==='bandana'){g.fillRect(x+dx-13,yy,26,6);g.fillRect(x+dx-8,yy+6,16,5);g.fillRect(x+dx-4,yy+11,8,4);g.fillStyle='#419ac8';g.fillRect(x+dx-12,yy+1,24,4);g.fillRect(x+dx-7,yy+5,14,5);g.fillRect(x+dx-3,yy+10,6,4);}
        if(a==='laco'){const ax=x+(side?(cao.dir===1?13:-13):-18),ay=Math.round(y-h*.78);g.fillRect(ax-8,ay-5,17,11);g.fillStyle='#e889b6';g.fillRect(ax-7,ay-4,6,9);g.fillRect(ax+2,ay-4,6,9);g.fillStyle='#ad497b';g.fillRect(ax-1,ay-2,4,5);}
        g.restore();}
    function efeito(g,cao,t){if(!ativa(cao.id))return;const f=(t-acao.inicio)/acao.duracao;g.save();const x=cao.x,y=cao.y;
        if(acao.tipo==='cavar'){for(let i=0;i<8;i++){const k=(f*3+i/8)%1;g.fillStyle=i%2?'#a77742':'#d8ab65';g.fillRect(Math.round(x+(i%2?1:-1)*k*(12+i*4)),Math.round(y-4-Math.sin(k*Math.PI)*28),4,4);}}
        if(acao.tipo==='farejar'){g.font='18px DogValleyPixel';g.fillStyle='#fff1c7';g.fillText('?',x-4,y-85-Math.sin(f*6)*6);for(let i=0;i<3;i++){g.fillStyle='#f4e8bf';g.fillRect(x-13+i*8,y-8-Math.sin(f*10+i)*4,3,3);}}
        if(acao.tipo==='pata'){const k=Math.sin(f*Math.PI);g.fillStyle='#392821';g.fillRect(x+8,y-15-k*12,12,13);g.fillStyle='#f3d7a7';g.fillRect(x+10,y-14-k*12,8,9);}
        g.restore();}
    return {clean,carregar,snapshot,comprar,tem,iniciar,cancelar,atualizar,ativa,pose,enfeite,efeito};
})();
