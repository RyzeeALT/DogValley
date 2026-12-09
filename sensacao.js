// Efeitos limitados por quantidade, sem alterar hitboxes ou coordenadas do mundo.
const sensacao = (()=>{
    let particles=[], coinsShown=null, lastBalance=0, lastRegion='', nextSmoke=0, door=null;
    const heart=['0110110','1111111','1111111','0111110','0011100','0001000'];
    function burst(x,y,t,kind='heart'){
        const count=kind==='heart'?4:10;
        for(let i=0;i<count;i++)particles.push({x,y,t,kind,dx:Math.cos(i*2.4)*(18+i*2),dy:Math.sin(i*2.4)*12-38,life:kind==='heart'?950:650});
        if(particles.length>90)particles.splice(0,particles.length-90);
    }
    function reward(n,t,p){if(n>lastBalance){burst(p.x,p.y-50,t,'gold');sons.efeito('coin');}lastBalance=n;}
    function wallet(n,dt,force=false){if(coinsShown===null||force||n<coinsShown)coinsShown=n;else coinsShown=Math.min(n,coinsShown+Math.max(1,(n-coinsShown)*dt*8));const el=document.getElementById('balance'),v=String(Math.floor(coinsShown));if(el.textContent!==v)el.textContent=v;}
    function reset(n=0){particles=[];coinsShown=n;lastBalance=n;lastRegion='';door=null;nextSmoke=0;}
    function pixel(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,w,h);}
    function world(g,id,t,rain,night,quality){
        if(id!==lastRegion){particles=[];lastRegion=id;nextSmoke=t;}
        if(id==='residencial'&&t>=nextSmoke){nextSmoke=t+520;for(const [x,y] of [[440,190],[844,88],[1244,190]])particles.push({x,y,t,kind:'smoke',dx:25+rain*35,dy:-66,life:2200});}
        if(quality!=='low'&&id==='bosque'&&night>.05&&night<.56&&rain<.25){g.save();g.globalAlpha=.045;for(let i=0;i<6;i++){const x=(i*281+t*.018)%1550-100,y=160+i*143;pixel(g,x,y,260,16,'#e9eed1');pixel(g,x+30,y-12,200,12,'#e9eed1');}g.restore();}
        if(quality!=='low'&&id!=='casa'&&rain<.3){g.save();g.globalAlpha=.5*(1-night);for(let i=0;i<16;i++){const x=(i*173+t*.013)%1448,y=(i*137+Math.sin(t/1600+i)*24+1086)%1086;pixel(g,x,y,2,2,'#fff0a3');}g.restore();}
    }
    function openDoor(t,id){door={t,id};sons.efeito('door');}
    function doorArt(g,id,t){if(!door||door.id!==id||id!=='residencial')return;const f=Math.min(1,(t-door.t)/240);if(f>=1.1)return;
        // Drawing only within the actual player's door; the wall remains untouched.
        g.save();g.fillStyle='#3b2a20';g.fillRect(692,276,60,111);g.fillStyle='#62442d';g.fillRect(692,276,Math.round(60*(1-f)),111);g.fillStyle='#ba844b';g.fillRect(696,280,Math.max(0,Math.round(54*(1-f))),104);g.restore();}
    function draw(g,t){particles=particles.filter(f=>t-f.t<f.life);for(const p of particles){const f=(t-p.t)/p.life,x=p.x+p.dx*f,y=p.y+p.dy*f;g.save();g.globalAlpha=Math.min(1,(1-f)*1.5);
        if(p.kind==='heart'){for(let j=0;j<heart.length;j++)for(let i=0;i<7;i++)if(heart[j][i]==='1')pixel(g,x+i*2-7,y+j*2,2,2,j<2?'#ffb7b9':'#ee6778');}
        else if(p.kind==='smoke'){g.globalAlpha=(1-f)*.34;pixel(g,x-3-f*7,y,8+Math.floor(f*10),7+Math.floor(f*8),'#cfcec1');pixel(g,x,y-5,7,7,'#e6dfcc');}
        else{pixel(g,x,y,4,4,'#fff2a3');pixel(g,x+2,y+2,2,2,'#df9f35');}g.restore();}}
    return {burst,reward,wallet,reset,world,draw,openDoor,doorArt};
})();
