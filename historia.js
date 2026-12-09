// Campanha da vila. IDs de etapas estáveis: não reordenar (compatibilidade de saves).
const historia = (() => {
    const steps = [
        {chapter:1, title:'Uma vila esquecida', kind:'shop', region:'vila', goal:'Converse com Bento, no balcão do Pet Shop.', text:'Ah, um rosto novo! Sou Bento. A última tempestade espalhou os preparativos da Festa das Patas. Os cães se afastaram da praça, e o caderno da festa sumiu. Você poderia nos ajudar a reunir todos de novo?', choice:'Quero ajudar!'},
        {chapter:1, title:'O caderno da festa', kind:'item', region:'vila', x:840,y:740, item:'book', goal:'Procure o caderno perdido na praça, a leste da pata.', choice:'Recolher caderno', message:'Caderno encontrado. Há três nomes anotados na última página.'},
        {chapter:1, title:'Três amigos', kind:'shop', region:'vila', goal:'Leve o caderno de volta a Bento.', text:'Você encontrou o caderno! Pingo, Churros e Yuki costumavam ajudar na festa. Estão do outro lado da ponte. Leve o meu agradecimento até eles. Talvez ainda dê tempo de reconstruir nossa tradição.', choice:'Vou ao Campo do Sul', coins:20},
        {chapter:2, title:'Pingo e a bola perdida', kind:'dog', dog:6, goal:'Atravesse a ponte e encontre Pingo no Campo do Sul.', text:'Pingo abana o rabo, mas olha para a trilha vazia. No caderno, Bento escreveu que ele nunca perde uma chance de brincar. Sua bolinha deve ter rolado para perto da estrada central.', choice:'Procurar a bolinha'},
        {chapter:2, title:'Uma brincadeira interrompida', kind:'item', region:'campoSul',x:800,y:580,item:'ball', goal:'Encontre a bolinha de Pingo ao lado da trilha central.', choice:'Pegar bolinha', message:'A bolinha está intacta! Pingo vai ficar feliz.'},
        {chapter:2, title:'O primeiro convite',kind:'dog',dog:6,goal:'Devolva a bolinha a Pingo.',text:'Pingo corre em círculos de alegria. Você encontrou seu brinquedo favorito! Ele parece pronto para voltar à praça. Pingo deixa outra bolinha para você brincar com seus futuros companheiros.',choice:'Convidar Pingo para a festa', friendship:50,coins:15,ball:true},
        {chapter:3, title:'O segredo de Churros',kind:'dog',dog:7,goal:'Encontre Churros na parte oeste do Campo do Sul.',text:'Churros fareja o chão e aponta o focinho para a grama. Bento conta no caderno que ele escondia pequenas lembranças da festa. Siga as marcas de patas para descobrir o esconderijo.',choice:'Seguir as pegadas'},
        {chapter:3, title:'Rastro de patas',kind:'item',region:'campoSul',x:440,y:530,item:'tracks',goal:'Investigue a primeira marca de patas na trilha oeste.',choice:'Examinar pegadas',message:'As pegadas seguem para o sul, em direção à grama.'},
        {chapter:3,title:'O tesouro enterrado',kind:'item',region:'campoSul',x:520,y:590,item:'chest',goal:'Cave no ponto indicado, entre a trilha oeste e o lago.',choice:'Desenterrar caixa',message:'Você encontrou uma caixinha com as fitas da festa!'},
        {chapter:3,title:'O segundo convite',kind:'dog',dog:7,goal:'Mostre a caixinha a Churros.',text:'Churros reconhece a caixa e se aproxima, todo orgulhoso. Dentro há fitas coloridas que ele guardou da chuva. Com o tesouro recuperado, ele aceita o convite para a festa.',choice:'Convidar Churros',friendship:50,coins:25},
        {chapter:4,title:'A confiança de Yuki',kind:'dog',dog:8,goal:'Encontre Yuki no lado leste do Campo do Sul.',text:'Yuki observa você de longe. A tempestade o deixou assustado com movimentos bruscos. O caderno recomenda ficar alguns instantes em silêncio, sem correr, para mostrar que está tudo bem.',choice:'Dar espaço a Yuki'},
        {chapter:4,title:'Um momento de calma',kind:'wait',region:'campoSul',x:1100,y:610,goal:'Vá ao ponto de descanso indicado, pressione E e fique parado por 5 segundos.',choice:'Esperar em silêncio',message:'A calma funcionou. Yuki está mais à vontade.'},
        {chapter:4,title:'O terceiro convite',kind:'dog',dog:8,goal:'Volte a Yuki e convide-o para a festa.',text:'Yuki se aproxima por vontade própria e deixa você acariciá-lo. A amizade não precisa de pressa. Agora ele também está disposto a reencontrar os amigos na vila.',choice:'Convidar Yuki',friendship:50,coins:25},
        {chapter:5,title:'A Festa das Patas',kind:'shop',region:'vila',goal:'Retorne ao Pet Shop e conte a novidade a Bento.',text:'Você conseguiu! Os três amigos voltaram a confiar na vila. As fitas estão prontas, o caderno foi recuperado e a festa pode começar. Vá até a grande pata na praça para inaugurar a celebração.',choice:'Preparar a festa'},
        {chapter:5,title:'Uma vila, muitas amizades',kind:'item',region:'vila',x:724,y:760,item:'party',goal:'Vá ao símbolo da pata, no centro da praça, para inaugurar a festa.',choice:'Inaugurar a Festa das Patas',message:'A Festa das Patas voltou! A vila ganhou uma nova tradição graças a você.',coins:60,treats:2,bandana:true}
    ];
    const requests = [
        {title:'Fitas para a praça',region:'campoSul',x:520,y:590,item:'chest',goal:'Busque a caixa de fitas perto da trilha oeste do Campo do Sul.'},
        {title:'Brinquedo de reposição',region:'vila',x:840,y:740,item:'ball',goal:'Recolha o brinquedo ao leste da praça.'},
        {title:'Memórias da festa',region:'campoSul',x:800,y:580,item:'book',goal:'Recolha a página de recordações ao lado da trilha central do Campo do Sul.'}
    ];
    const clean = raw => ({stage:Number.isInteger(raw?.stage)?Math.max(0,Math.min(steps.length,raw.stage)):0,round:Number.isSafeInteger(raw?.round)?Math.max(0,Math.min(1000000,raw.round)):0,errand:['collect','return'].includes(raw?.errand)&&raw?.stage>=steps.length?raw.errand:null});
    let state=clean(), waiting=null;
    const snapshot=()=>({...state});
    function load(raw){state=clean(raw);waiting=null;}
    const finished=()=>state.stage===steps.length;
    const current=()=>steps[state.stage]||null;
    const request=()=>requests[state.round%requests.length];
    function target(pets,active,region){
        const s=current();
        if(s?.kind==='dog'){const d=pets[s.dog];return {...s,x:d.x,y:d.y,region:active===s.dog?region:d.home};}
        if(s?.kind==='shop')return {...s,x:700,y:385};
        if(s)return s;
        if(state.errand==='collect')return {...request(),kind:'item',choice:'Recolher pedido'};
        if(state.errand==='return')return {kind:'shop',region:'vila',x:700,y:385,title:request().title,goal:'Entregue o pedido a Bento no Pet Shop.'};
        return null;
    }
    function advance(expected){if(state.stage!==expected||finished())return null;const s=current();state.stage++;waiting=null;return s;}
    function beginWait(){if(current()?.kind!=='wait')return false;waiting=0;return true;}
    function tick(dt,near,walking){if(waiting===null)return null;if(!near||walking){waiting=null;return 'cancel';}waiting+=dt;if(waiting>=5){waiting=null;return 'done';}return Math.ceil(5-waiting);}
    function startRequest(){if(!finished()||state.errand)return false;state.errand='collect';return true;}
    function collectRequest(){if(state.errand!=='collect')return false;state.errand='return';return true;}
    function deliverRequest(){if(state.errand!=='return')return false;state.errand=null;state.round=Math.min(1000000,state.round+1);return true;}
    return {steps,clean,load,snapshot,finished,current,request,target,advance,beginWait,tick,startRequest,collectRequest,deliverRequest,waiting:()=>waiting!==null};
})();
