// As bancas reabertas compram suprimentos para a reconstrução do vale.
const feira = (() => {
    const stalls = {
        florista: {
            name:'Banca de Rosa', region:'vila', vendor:[367,942], counter:[365,945], products:['mel','bandana'],
            favor:{title:'Sementes da praça', item:'Sementes', image:'itens/sementes', x:563, y:704, reward:18,
                ask:'Quando a vila esvaziou, guardei um envelope de sementes junto à praça. Você pode procurar no lado oeste? Quero plantar ali de novo.',
                ready:'Essas sementes passaram um inverno inteiro escondidas. Amanhã começo pelo canteiro que minha mãe cuidava.',
                goal:'Procure o envelope de sementes a oeste da praça.'}
        },
        carpinteiro: {
            name:'Banca do Mauro', region:'residencial', vendor:[966,677], counter:[864,690], products:['sabao','kit'],
            favor:{title:'Madeira para os bancos', item:'Tábuas', image:'props/madeira', x:570, y:745, reward:24,
                ask:'Deixei umas tábuas secando no caminho a oeste da casa. Pode buscar? O primeiro banco que fiz com meu avô ainda tem conserto.',
                ready:'Boa madeira. Quando eu terminar o banco, vou gravar a data em que a vila começou a voltar.',
                goal:'Recolha as tábuas no caminho a oeste da casa.'}
        },
        treinador: {
            name:'Banca do Theo', region:'campoSul', vendor:[1039,949], counter:[930,963], products:['reforco','ball'],
            favor:{title:'A fita da velha pista', item:'Fita de treino', image:'itens/fita', x:778, y:718, reward:22,
                ask:'Com o campo fechado, uma das fitas do antigo treino ficou perdida a oeste daqui. Se você trouxer, posso marcar a primeira raia.',
                ready:'Era dessa cor que o Max gostava. Vou usar a fita na primeira aula quando a pista reabrir.',
                goal:'Procure a fita a noroeste da banca, na grama.'}
        },
        pescador: {
            name:'Banca do Seu Nilo', region:'pradaria', vendor:[1138,386], counter:[1028,426], products:['agua','coleira'],
            favor:{title:'A boia do cais', item:'Boia', image:'itens/boia', x:886, y:707, reward:25,
                ask:'O cais ficou vazio depois que a vila fechou. Deixei uma boia na margem oeste do lago. Você me ajuda a trazê-la de volta?',
                ready:'Essa boia era da minha filha. Quando ela voltar, vou levá-la até o cais pra contar como o vale acordou.',
                goal:'Procure a boia na margem oeste do lago.'}
        }
    };
    const stories = {
        florista:['O jardim da Rosa','Minha mãe plantava flores no caminho da praça para que as pessoas sempre soubessem quando estavam chegando em casa. Quando o último vizinho foi embora, eu parei de plantar.', 'Por que você voltou?', 'Passei aqui um dia e uma calêndula tinha brotado no meio das pedras. Trouxe minhas sementes na manhã seguinte.'],
        veterinaria:['A antiga clínica','Passei anos atendendo cães na cozinha da minha tia. Quando os vizinhos foram embora, ela guardou os prontuários como quem guarda cartas.', 'Quer abrir a clínica de novo?', 'Quero. Já trouxe a mesa de exames. Estou esperando alguém passar pela porta com o primeiro paciente.'],
        treinador:['A primeira corrida','Quando a vila ficou vazia, o Max ainda me esperava no portão do campo. Dava duas voltas comigo mesmo nos dias em que eu preferia ficar em casa.', 'O que gostaria de ensinar primeiro?', 'A esperar. Nenhum cão precisa acertar o percurso inteiro no primeiro dia. O Max me ensinou isso.'],
        carpinteiro:['O banco do meu avô','Aprendi a lixar madeira aqui no bairro. Meu avô me deu uma lixa e deixou que eu errasse num banco que ele tinha levado a semana toda para montar.', 'Esse banco ainda existe?', 'Acho que sim. Guardei uma das ripas com as duas iniciais. Quando o banco voltar à praça, vou colocar a ripa no meio.'],
        pesquisadora:['Rastros no bosque','Vim catalogar o bosque quando quase ninguém morava no vale. Os cães continuavam usando as trilhas antigas, mesmo quando o mato cobriu as placas.', 'Por que ficou por aqui?', 'As pegadas me levavam às portas das casas vazias. Queria saber quem eles ainda procuravam.'],
        pescador:['As manhãs no cais','Minha filha aprendeu a pescar naquele cais. Antes de ir embora, deixou a vara comigo e disse que voltaria quando alguém acendesse os lampiões da margem.', 'Você ainda pesca?', 'Pesco cedo. Uma vez por semana levo duas varas. Ultimamente os vizinhos têm aparecido para me fazer companhia.']
    };
    Object.assign(stories,{
      vovo:['O primeiro cachecol','Tricotei um cachecol para cada vizinho quando a vila abriu.','Ainda tricota?','Sempre. As manhãs frias são minhas favoritas.'],
      carteiro:['Cartas guardadas','Encontrei cartas sem endereço quando voltei ao vale.','Conseguiu entregá-las?','Algumas! Espero encontrar os outros destinatários.'],
      musico:['A canção do lago','Meu avô me ensinou uma melodia aqui.','Qual era o nome?','Caminho de volta. Um dia vou tocá-la na praça.'],
      padeiro:['O forno antigo','O forno da família ficou frio por anos.','O que mudou?','Os vizinhos voltaram e me ajudaram a acender o fogo.'],
      feirante:['A feira de domingo','Eu vendia frutas com minha mãe quando era pequena.','Vai montar a feira de novo?','Com certeza. O campo merece uma festa.']});
    const farewells = {
        florista:"Até logo! Passe pelo jardim quando as primeiras flores abrirem.",
        veterinaria:"Até a próxima. Mande um carinho para o seu companheiro.",
        treinador:"Até mais! O Max e eu estaremos na pista.",
        carpinteiro:"Cuide-se na volta. Passa aqui pra ver o banco quando ficar pronto.",
        pesquisadora:"Até logo. Se vir pegadas novas no bosque, me conte.",
        pescador:"Até logo. Se o lago estiver quieto amanhã, a primeira vara é sua."
    };
    let favors = {}, chapters = {};
    function clean(data) {
        const selected = (ids, values, allowed) => Object.fromEntries(ids
            .filter(id => allowed.includes(values?.[id])).map(id => [id,values[id]]));
        return {
            favors:selected(Object.keys(stalls),data?.favors,['collect','return','done']),
            chapters:selected(Object.keys(stories),data?.chapters,[1,2])
        };
    }
    function load(data) { ({favors,chapters} = clean(data)); }
    function snapshot() { return clean({favors,chapters}); }
    function stage(id) { return favors[id]; }
    function transition(id, from, to) {
        if (!Object.hasOwn(stalls,id) || stage(id)!==from) return false;
        favors[id] = to;
        return true;
    }
    function read(id, chapter) { chapters[id] = Math.max(chapters[id] || 0, chapter); }
    function targets(region) {
        return Object.entries(stalls).filter(([id,stall])=>stall.region===region&&stage(id)==='collect')
            .map(([id,stall])=>({id,...stall.favor}));
    }
    function pending() {
        return Object.entries(stalls).filter(([id])=>['collect','return'].includes(stage(id)))
            .map(([id,stall])=>({title:stall.favor.title,goal:stage(id)==='collect'?stall.favor.goal:'Faça a entrega em '+stall.name+'.'}));
    }
    function action(region,p) {
        const stall = Object.entries(stalls).find(([id,s])=>npcVila.isOpen(id)&&s.region===region&&Math.hypot(p.x-s.counter[0],p.y-s.counter[1])<62);
        if (!stall) return null;
        return {type:'npc',npc:stall[0],label:stall[1].name,anchor:{x:stall[1].counter[0],y:stall[1].counter[1]}};
    }
    return {stalls,stories,farewells,clean,load,snapshot,stage,transition,read,targets,pending,action};
})();
