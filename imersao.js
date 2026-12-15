// Polimento v0.27.7. Efeitos transitórios não fazem parte dos saves.
const imersao = (() => {
    const path = 'assets/imersao/';
    const image = src => { const i = new Image(); i.src = src; return i; };
    const doors = Array.from({length:6},(_,i)=>image(`${path}door_${i}.png`));
    const sparks = Array.from({length:4},(_,i)=>image(`${path}spark_${i}.png`));
    const portraits = new Set(['carpinteiro','florista','pescador','pesquisadora','treinador','veterinaria','lojista','vovo','carteiro','musico','padeiro','feirante']);
    const portraitFrames = new Map();
    for (const id of portraits) for (const mood of ['neutral','talk','blink']) {
        const src=`${path}portrait_${id}_${mood}.png`;
        portraitFrames.set(src,image(src));
    }
    const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    let equipEffects=[], balanceBefore=null, noticeTimer=null, purchaseName=null;
    function reset(balance){equipEffects=[];balanceBefore=balance;purchaseName=null;clearTimeout(noticeTimer);document.getElementById('exchangeVale').hidden=true;}
    function portrait(source,mood='neutral'){
        const match=String(source||'').match(/\/(\w+)_\d_\d\.png/);
        return match&&portraits.has(match[1])?`${path}portrait_${match[1]}_${mood}.png`:source;
    }
    function expression(el,source,mood){if(!el)return;const src=portrait(source,mood);if(el.dataset.expression!==src){el.dataset.expression=src;el.src=src;}}
    function menuOpen(panel){
        if(!panel||reduced())return;
        document.querySelectorAll('.menu-exit-ghost').forEach(e=>e.remove());
        panel.animate([{opacity:.45,transform:'translateY(7px) scale(.975)'},{opacity:1,transform:'none'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
    function menuClose(overlay){
        if(!overlay||overlay.hidden||reduced())return;
        // Native CSS allows the hidden element to finish its opacity transition.
        // The original DOM is hidden immediately for input/focus purposes.
        overlay.classList.add('menu-fade-out');
        setTimeout(()=>overlay.classList.remove('menu-fade-out'),180);
    }
    function door(ctx,f){const im=doors[Math.round(Math.max(0,Math.min(1,f))*5)];if(im?.naturalWidth)ctx.drawImage(im,688,275,72,116);}
    function transition(ctx,w,h,f,name,doorway){
        const a=Math.max(0,Math.min(1,f<=1?f:2-f));if(a<=0)return;
        const eased=a*a*(3-2*a);
        ctx.save();ctx.fillStyle='#211d20';
        if(doorway||reduced()){ctx.globalAlpha=eased;ctx.fillRect(0,0,w,h);}
        else{
            // Pixel-stepped shutters close toward the middle, then open on the new region.
            const block=Math.max(4,Math.round(h/75)),edge=Math.min(h/2,Math.ceil(h/2*eased/block)*block);
            ctx.fillRect(0,0,w,edge);ctx.fillRect(0,h-edge,w,edge);
            ctx.fillStyle='#b07845';if(edge<h/2){ctx.fillRect(0,edge-block,w,block);ctx.fillRect(0,h-edge,w,block);}
        }
        if(a>.60){ctx.globalAlpha=Math.min(1,(a-.60)/.27);ctx.fillStyle='#ffdda1';ctx.font=`${Math.max(16,Math.round(h*.032))}px DogValleyPixel, monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,w/2,h/2);}
        ctx.restore();
    }
    const dogImages=new Map();
    function dogImage(type){if(!dogImages.has(type))dogImages.set(type,acessoriosCaes.registrar(image(`assets/dog_0_${type*4}.png`),type,'walk',0,0));return dogImages.get(type);}
    function dogPreview(canvas,type,accessory){
        if(!canvas)return;const src=dogImage(type);
        const render=()=>{if(!canvas.isConnected||!src.naturalWidth)return;const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,40,42);g.drawImage(acessoriosCaes.compor(src,accessory),0,0,40,42);};
        if(src.complete)render();else src.addEventListener('load',render,{once:true});
    }
    function equipPreview(canvas,type,before,after){
        if(!canvas)return;const parent=canvas.parentElement;
        if(reduced()){dogPreview(canvas,type,after);return;}
        dogPreview(canvas,type,before);
        const token=Symbol();canvas.equipToken=token;
        const item=document.createElement('img');item.className='equip-flying';item.src=after?`assets/${after}.png`:`assets/${before}.png`;item.alt='';
        parent.append(item);
        item.animate(after?[{opacity:0,transform:'translate(35px,-32px) scale(1.4)'},{opacity:1,offset:.3},{opacity:0,transform:'translate(0,26px) scale(.35)'}]:[{opacity:1,transform:'translate(0,26px) scale(.4)'},{opacity:0,transform:'translate(35px,-32px) scale(1.1)'}],{duration:420,easing:'ease-in-out',fill:'forwards'});
        setTimeout(()=>{if(canvas.equipToken!==token||!canvas.isConnected)return;dogPreview(canvas,type,after);parent.classList.add('equip-shine');},300);
        setTimeout(()=>{item.remove();parent.classList.remove('equip-shine');},650);
    }
    function equipWorld(d,t,id){equipEffects.push({dog:d,start:t,id});if(equipEffects.length>10)equipEffects.shift();}
    function world(ctx,t,id){
        equipEffects=equipEffects.filter(e=>t-e.start<680);
        for(const e of equipEffects){if(e.id!==id)continue;const f=(t-e.start)/680;for(let i=0;i<5;i++){
            const im=sparks[Math.min(3,Math.floor(f*4))];if(!im.naturalWidth)continue;
            const angle=i*Math.PI*2/5,rad=12+f*33,x=e.dog.x+Math.cos(angle)*rad,y=e.dog.y-40+Math.sin(angle)*rad-f*12;
            ctx.save();ctx.globalAlpha=1-f;ctx.drawImage(im,Math.round(x-8),Math.round(y-8),16,16);ctx.restore();
        }}
    }
    function purchase(product){
        purchaseName=product.name;sons.efeito('buy');
        const card=document.getElementById('buy-'+product.id)?.closest('article');
        if(card&&!reduced())card.animate([{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}],{duration:320});
        const art=card?.querySelector('.product-art img');
        if(art&&!reduced())art.animate([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:350});
    }
    function money(n){
        if(balanceBefore===null){balanceBefore=n;return;}
        const diff=n-balanceBefore;balanceBefore=n;if(!diff)return;
        const el=document.getElementById('exchangeVale');clearTimeout(noticeTimer);
        el.replaceChildren();const icon=document.createElement('img');icon.src='assets/coin_0_0.png';icon.alt='';
        const copy=document.createElement('div'),amount=document.createElement('strong'),label=document.createElement('span');
        amount.textContent=(diff>0?'+':'−')+Math.abs(diff)+' moedas';label.textContent=diff>0?'Moedas recebidas':purchaseName||'Pagamento realizado';copy.append(amount,label);el.append(icon,copy);el.dataset.kind=diff>0?'receive':'pay';el.hidden=false;
        if(!reduced())el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:190});
        if(diff>0)sons.efeito('sell');purchaseName=null;noticeTimer=setTimeout(()=>{el.hidden=true;},1600);
    }
    async function loading(images){
        const el=document.getElementById('loadingVale'),progress=document.getElementById('loadingProgress'),label=document.getElementById('loadingLabel');
        const resources=[...images,...doors,...sparks,...portraitFrames.values()];let done=0,errors=0;
        const wait=resources.map(img=>new Promise(resolve=>{
            const finish=()=>{if(!img.naturalWidth)errors++;progress.value=Math.round(++done/resources.length*100);label.textContent=`Preparando o vale... ${progress.value}%`;resolve();};
            if(img.complete)finish();else {img.addEventListener('load',finish,{once:true});img.addEventListener('error',finish,{once:true});}
        }));
        let timer;await Promise.race([Promise.all(wait),new Promise(resolve=>timer=setTimeout(resolve,10000))]);clearTimeout(timer);
        if(errors||done<resources.length)console.warn('DogValley: recursos iniciais indisponíveis ou pendentes',errors,resources.length-done);
        progress.value=100;el.hidden=true;document.getElementById('uiPanel')?.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    }
    return {portrait,expression,menuOpen,menuClose,door,transition,dogPreview,equipPreview,equipWorld,world,purchase,money,reset,loading};
})();
