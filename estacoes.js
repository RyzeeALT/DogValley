// DogValley — calendário visual e assets sazonais; nenhuma colisão é alterada.
const estacoes=(()=>{
    const cache=new Map();
    const nomes=['primavera','verao','outono','inverno'];
    const regioesExternas=['vila','campoSul','residencial','bosque','pradaria','cachoeira'];
    function imagem(path){if(!cache.has(path)){const i=new Image();i.src=`assets/estacoes/${path}.png?v=2854`;cache.set(path,i);}return cache.get(path);}
    function mapa(ctx,id){if(!regioesExternas.includes(id))return false;const im=imagem(`${clima.estacao()}/mapas/${id}`);if(!im.naturalWidth)return false;ctx.drawImage(im,0,0,1448,1086);return true;}
    function arvore(asset,fallback){const i=imagem(`${clima.estacao()}/${asset}`);return i.naturalWidth?i:fallback;}
    const plantas=new Set(['grass','flowers_white','flowers_pink','reeds','natureza/arbusto_frutos','natureza/samambaia_vale','natureza/flores_lilas']);
    function planta(name,fallback){if(!plantas.has(name))return fallback;const path=name.includes('/')?name:`world262/${name}`;return arvore(path,fallback);}
    function efeito(name){return imagem(`efeitos/${name}`);}
    function draw(ctx,im,x,y,w,h){if(im.naturalWidth)ctx.drawImage(im,Math.round(x),Math.round(y),w,h);}
    let pontos=new Map();
    function preparar(){
        for(const [index,id] of regioesExternas.entries()){
            const r=regioes[id],list=[];
            for(let i=0;i<160&&list.length<20;i++){
                const x=55+((i*173+index*129)%1330),y=70+((i*97+index*53)%910);
                if(!colisaoEstatica(id,x,y)||r.ambiente.estrada(x,y)||corredorSaida(id,x,y,150))continue;
                if(![[x-22,y],[x+22,y],[x,y-12]].every(([a,b])=>colisaoEstatica(id,a,b)))continue;
                if(id==='vila'&&lojaCenario.abrigado(x,y))continue;
                if(mundo262.enfeites(id).some(o=>x>o.x-20&&x<o.x+o.w+20&&y>o.y-10&&y<o.y+o.h+10))continue;
                list.push({x,y,i});
            }
            pontos.set(id,list);
        }
        // Preload all backgrounds, and active region tree variants through normal rendering.
        for(const s of nomes)for(const id of regioesExternas)imagem(`${s}/mapas/${id}`);
        for(let i=0;i<3;i++){efeito(`neve_${i}`);efeito(`monte_${i}`);efeito(`acumulo_${i}`);}
        for(let i=0;i<6;i++)efeito(`folha_${i}`);
    }
    function piso(ctx,id){
        if(!regioesExternas.includes(id)||clima.estacao()!=='inverno')return;
        const total=clima.acumuloNeve();
        ctx.save();
        for(const q of pontos.get(id)||[]){
            // Drifts appear at different times and grow in integer pixel steps.
            const threshold=(q.i%7)*.07;
            const k=Math.max(0,Math.min(1,(total-threshold)/(.65-threshold*.5)));
            if(k<.04)continue;
            const w=Math.round((18+48*k)/2)*2,h=Math.round((7+20*k)/2)*2;
            ctx.globalAlpha=Math.min(1,k*3);
            draw(ctx,efeito(`acumulo_${q.i%3}`),q.x-w/2,q.y-h,w,h);
        }
        ctx.restore();
    }
    function frente(ctx,id,t,abrigado,qualidade){
        if(!regioesExternas.includes(id))return;
        const s=clima.estacao(),winter=s==='inverno',fall=s==='outono';
        const snow=clima.neveIntensidade();
        const count=winter?Math.round((qualidade==='low'?42:100)*snow):fall?35:s==='primavera'?22:10;
        ctx.save();
        for(let i=0;i<count;i++){
            const v= (winter?18:12)+(i%5)*4;
            const x=((i*173+t*.009+Math.sin(t/1600+i)*17)%1450+1450)%1450;
            const y=((i*97+t*v/1000)%1090+1090)%1090;
            if(abrigado(x,y))continue;
            ctx.globalAlpha=winter?.45+snow*.45:.55;
            const sz=winter?8+i%3*3:9+i%3*2;
            draw(ctx,efeito(winter?`neve_${i%3}`:`folha_${fall?i%3:s==='primavera'?3+i%2:5}`),x,y,sz,sz);
        }ctx.restore();
    }
    function hud(){const c=clima.calendario(),e=document.getElementById('seasonHud');if(!e)return;const text=`${c.nome} · Dia ${c.diaEstacao}/28 · Ano ${c.ano} · ${clima.hora()}`;if(e.textContent!==text)e.textContent=text;e.dataset.season=c.estacao;}
    return {mapa,arvore,planta,preparar,piso,frente,hud,recursosMapas:()=>nomes.flatMap(s=>regioesExternas.map(id=>imagem(`${s}/mapas/${id}`)))};
})();
