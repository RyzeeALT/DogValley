// Produtos das bancas e achados permanentes do mapa.
const achados = (() => {
    const goods = [
        {id:'mel', name:'Biscoito de mel', price:8, detail:'+20 de felicidade e +10 de saciedade.', effect:{felicidade:20,saciedade:10}},
        {id:'sabao', name:'Sabonete de aveia', price:12, detail:'+45 de higiene.', effect:{higiene:45}},
        {id:'reforco', name:'Ração de treino', price:16, detail:'+18 XP e +15 de saciedade.', effect:{xp:18,saciedade:15}},
        {id:'agua', name:'Água de nascente', price:9, detail:'+25 de energia.', effect:{energia:25}}
    ].map(o=>({...o,image:'itens/'+o.id,description:'Para o companheiro ativo. '+o.detail}));
    const points = [
        {id:'margem', name:'Pedra de rio', x:509, y:666, image:'itens/pedra'},
        {id:'mirante', name:'Pedra de rio', x:1148, y:696, image:'itens/pedra'},
        {id:'clareira', name:'Pedra de rio', x:128, y:654, image:'itens/pedra'}
    ];
    let state = clean();
    function clean(raw) {
        const qtd = Object.fromEntries(goods.map(({id})=>[id,Number.isSafeInteger(raw?.qtd?.[id])?Math.max(0,Math.min(999,raw.qtd[id])):0]));
        const recolhidos = points.filter(point=>Array.isArray(raw?.recolhidos)&&raw.recolhidos.includes(point.id)).map(point=>point.id);
        return {qtd,recolhidos};
    }
    function load(raw) { state = clean(raw); }
    function snapshot() { return clean(state); }
    function count(id) { return state.qtd[id] || 0; }
    function buy(id) {
        if (!Object.hasOwn(state.qtd,id) || count(id)>=999) return false;
        state.qtd[id]++;
        return true;
    }
    function use(id,dog) {
        const item = goods.find(g=>g.id===id);
        if(!item || !count(id) || dog===null || !companheiros.premiar(dog,item.effect)) return false;
        state.qtd[id]--;
        return true;
    }
    function visible(region) {
        return region==='cachoeira'?points.filter(o=>!state.recolhidos.includes(o.id)):[];
    }
    function collect(id) {
        if (!visible('cachoeira').some(o=>o.id===id)) return false;
        state.recolhidos.push(id);
        return true;
    }
    return {goods,clean,load,snapshot,count,buy,use,visible,collect};
})();
