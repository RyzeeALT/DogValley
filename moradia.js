// Moradia v0.23. Estado por slot; nenhuma dependência de relógio real.
const moradia=(()=>{
    const melhorias=[{id:'cama',nome:'Caminha canina',preco:45,desc:'Descansar recupera toda a energia dos cães adotados.'},{id:'tapete',nome:'Tapete da amizade',preco:65,desc:'Descansar também melhora a felicidade dos cães.'},{id:'estante',nome:'Estante de memórias',preco:90,desc:'Exibe uma coleção de lembranças e aumenta o pagamento dos pedidos.'}];
    const madeira={region:'bosque',x:1164,y:420,label:'Recolher madeira'};
    const flores={region:'pradaria',x:380,y:680,label:'Colher flores'};
    const livro={region:'casa',x:724,y:455,label:'Caderno da casa'};
    const clean=raw=>({stage:[0,1,2].includes(raw?.stage)?raw.stage:0,tracking:raw?.tracking===true,wood:raw?.wood===true,flowers:raw?.flowers===true,order:raw?.order===true,orders:Number.isSafeInteger(raw?.orders)?Math.max(0,Math.min(1000000,raw.orders)):0,upgrades:melhorias.map(m=>m.id).filter(id=>Array.isArray(raw?.upgrades)&&raw.upgrades.includes(id)),visits:['residencial','bosque','pradaria','casa'].filter(id=>Array.isArray(raw?.visits)&&raw.visits.includes(id))});
    let state=clean();const load=raw=>{state=clean(raw);};const snapshot=()=>({...state,upgrades:[...state.upgrades],visits:[...state.visits]});
    function track(value){state.tracking=value===true;}
    function visit(id){if(['residencial','bosque','pradaria','casa'].includes(id)&&!state.visits.includes(id))state.visits.push(id);}
    function start(){if(state.stage!==0)return false;state.stage=1;state.tracking=true;state.wood=state.flowers=false;return true;}
    function startOrder(){if(state.stage!==2||state.order)return false;state.order=true;state.tracking=true;state.wood=state.flowers=false;return true;}
    const collecting=()=>state.stage===1||state.order;
    function collect(id){if(!collecting())return false;const key=id==='bosque'?'wood':id==='pradaria'?'flowers':null;if(!key||state[key])return false;state[key]=true;return true;}
    function finish(){if(!collecting()||!state.wood||!state.flowers)return 0;const first=state.stage===1;state.stage=2;state.wood=state.flowers=state.order=false;if(!first)state.orders++;return first?40:state.upgrades.includes('estante')?35:25;}
    function purchase(id,balance){const m=melhorias.find(m=>m.id===id);if(!m||state.stage!==2||state.upgrades.includes(id)||balance<m.preco)return 0;state.upgrades.push(id);return m.preco;}
    function target(){if(state.stage===0)return {...livro,goal:'Vá ao Bairro das Patas, entre na sua casa e leia o caderno.'};if(!collecting())return null;if(!state.wood)return {...madeira,goal:'Recolha madeira na clareira do Bosque dos Achados.'};if(!state.flowers)return {...flores,goal:'Colha flores na Pradaria do Lago.'};return {...livro,goal:'Volte para casa e entregue os materiais no caderno.'};}
    function available(id){return collecting()&&(id==='bosque'&&!state.wood||id==='pradaria'&&!state.flowers);}
    function point(id){return id==='bosque'?madeira:id==='pradaria'?flores:null;}
    // Sprites de móveis em resolução nativa, ampliados sem suavização.
    const arte = Object.fromEntries(['tapete','caminha','estante','madeira','flores'].map(nome=>{const img=new Image();img.src=`assets/props/${nome}.png`;return [nome,img];}));
    function sprite(g,nome,x,y,w,h){const img=arte[nome];if(!img?.naturalWidth)return false;g.drawImage(img,x,y,w,h);return true;}
    function render(g,t,id){
        const item=point(id);
        if(item&&available(id)){
            const {x,y}=item;g.save();
            iluminacao.sombra(g,x,y,40);
            sprite(g,id==='bosque'?'madeira':'flores',x-24,y-36,48,36);
            g.fillStyle='#ffda66';g.fillRect(x-3,y-45-Math.round(Math.sin(t/250)*4),6,8);
            g.restore();
        }
        if(id!=='casa')return;
        g.save();
        if(state.upgrades.includes('tapete'))sprite(g,'tapete',548,592,352,176);
        if(state.upgrades.includes('cama'))sprite(g,'caminha',964,572,144,84);
        if(state.upgrades.includes('estante'))sprite(g,'estante',580,276,288,48);
        g.restore();
    }
    return{melhorias,clean,load,snapshot,track,visit,start,startOrder,collect,finish,purchase,target,available,point,render,livro};
})();
