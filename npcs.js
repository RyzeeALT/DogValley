// DogValley v0.25 — Vida na Vila
// NPCs espalhados pelo mapa com sprites próprios e diálogos contextuais.
const npcVila = (() => {
    const defs = [
        {
            id: 'florista', name: 'Rosa', role: 'Florista', region: 'vila', x: 345, y: 730,
            intro: 'Eu sou Rosa, a florista da vila. Sempre deixo sementes e flores perto da praça para alegrar quem passa.',
            tips: [
                'Se o dia parecer parado, passe pela praça ou pela ponte. Sempre tem um cachorro querendo companhia por ali.',
                'As flores gostam da chuva, mas os cães ficam ainda mais felizes quando você aparece com carinho e petisco.',
                'Quando você adota um companheiro, a vila inteira parece mais viva. Continue fazendo amigos.'
            ],
            weather: 'Hoje o ar está perfumado. Dá até vontade de reorganizar todos os canteiros da praça.',
            rain: 'Chuva boa para as flores. Só cuidado para não encharcar demais seus sapatos na praça.',
            night: 'À noite, os lampiões fazem a praça parecer um jardim encantado.',
            reward: 6,
            pace: { axis: 'x', range: 18, speed: 0.0012 },
            defaultDir: 1,
            portrait: 'assets/npcs/florista_0_0.png'
        },
        {
            id: 'veterinaria', name: 'Dra. Lila', role: 'Veterinária', region: 'vila', x: 920, y: 740,
            intro: 'Sou a Dra. Lila. Ainda não abri uma clínica por aqui, mas fico de olho em todo cachorro que passa correndo pela vila.',
            tips: [
                'Cães com energia baixa rendem menos em truques e treinos. Descansar em casa ajuda bastante.',
                'Higiene e felicidade também contam. Um companheiro cuidado responde melhor aos comandos.',
                'Cada cachorro reage de um jeito. Vale a pena observar a personalidade deles antes de montar sua equipe favorita.'
            ],
            weather: 'Pelos secos, focinho gelado e cauda animada: sinais clássicos de cachorro feliz.',
            rain: 'Dia úmido pede atenção à higiene e um descanso caprichado depois da brincadeira.',
            night: 'No silêncio da noite fica mais fácil ouvir até o trote dos cães na estrada.',
            reward: 6,
            pace: { axis: 'y', range: 12, speed: 0.0010 },
            defaultDir: 0,
            portrait: 'assets/npcs/veterinaria_0_0.png'
        },
        {
            id: 'treinador', name: 'Theo', role: 'Treinador', region: 'campoSul', x: 1028, y: 520,
            intro: 'Eu sou Theo, treinador de campo. Gosto de ver cães e pessoas aprendendo juntos, no ritmo certo.',
            tips: [
                'Treinar logo depois de adotar um cão ajuda a criar confiança. Comece com calma e repita os comandos.',
                'Busca, faro e truques rendem melhor quando o companheiro está descansado e feliz.',
                'Seu grupo fica mais forte quando cada cão cobre um ponto forte diferente.'
            ],
            weather: 'O Campo do Sul é perfeito para treinar quando o vento está leve.',
            rain: 'Com chuva eu reduzo o ritmo. Pista molhada exige mais cuidado nas curvas.',
            night: 'No fim do dia, até os cães mais agitados ficam mais focados nos comandos.',
            reward: 7,
            pace: { axis: 'x', range: 26, speed: 0.0015 },
            defaultDir: 2,
            portrait: 'assets/npcs/treinador_0_0.png'
        },
        {
            id: 'carpinteiro', name: 'Mauro', role: 'Carpinteiro', region: 'residencial', x: 728, y: 760,
            intro: 'Sou Mauro, carpinteiro do bairro. Bancos, placas, cercas... quase tudo por aqui já passou pelas minhas mãos.',
            tips: [
                'Se quiser que a vila pareça mais acolhedora, espalhe vida: amigos, histórias e pequenas missões fazem diferença.',
                'Uma casa bem cuidada deixa qualquer retorno de aventura mais gostoso.',
                'Eu sempre digo: um bom bairro se constrói com detalhes e com gente circulando.'
            ],
            weather: 'Madeira seca, ferramentas em ordem e serviço andando. É assim que eu gosto.',
            rain: 'Em dia de chuva eu reviso as placas e protejo a madeira para nada empenar.',
            night: 'À noite eu observo os lampiões para ver se a rua continua convidativa.',
            reward: 7,
            pace: { axis: 'x', range: 14, speed: 0.0011 },
            defaultDir: 1,
            portrait: 'assets/npcs/carpinteiro_0_0.png'
        },
        {
            id: 'pesquisadora', name: 'Íris', role: 'Pesquisadora', region: 'bosque', x: 620, y: 675,
            intro: 'Me chamo Íris. Estudo rastros, cheiros e hábitos dos cães que atravessam o Bosque dos Achados.',
            tips: [
                'O bosque esconde bons momentos para cães curiosos e farejadores.',
                'Quando um cachorro gosta de farejar, você pode transformá-lo em ótimo parceiro de exploração.',
                'Prestar atenção aos detalhes do cenário ajuda a perceber onde há algo interessante para fazer.'
            ],
            weather: 'Hoje o bosque está cheio de pegadas novas. Dá para aprender muito só observando o chão.',
            rain: 'Com chuva, os rastros somem rápido, mas os cheiros ficam ainda mais vivos.',
            night: 'À noite o bosque parece outro lugar. Mais calmo, mais misterioso e perfeito para observar.',
            reward: 8,
            pace: { axis: 'y', range: 18, speed: 0.0013 },
            defaultDir: 3,
            portrait: 'assets/npcs/pesquisadora_0_0.png'
        },
        {
            id: 'pescador', name: 'Seu Nilo', role: 'Pescador', region: 'pradaria', x: 890, y: 820,
            intro: 'Sou o Seu Nilo. Fico perto do lago escutando o vento e vendo quem aparece para descansar por aqui.',
            tips: [
                'A Pradaria do Lago é ótima para dar uma pausa. Nem toda aventura precisa ser correria.',
                'Alguns cães se acalmam muito perto da água. É um bom lugar para recuperar o fôlego.',
                'Passeie sem pressa perto do lago. Foi assim que encontrei o galpão onde ainda guardamos as velhas varas.'
            ],
            weather: 'O reflexo da água muda o lago o dia inteiro. Nunca fica igual.',
            rain: 'Quando a chuva cai no lago, parece que o vale inteiro está respirando devagar.',
            night: 'De noite eu só fico ouvindo os grilos e observando os reflexos na água.',
            reward: 8,
            pace: { axis: 'x', range: 12, speed: 0.0009 },
            defaultDir: 2,
            portrait: 'assets/npcs/pescador_0_0.png'
        }
    ];

    // Rotas locais em terreno livre, com paradas reais entre os trechos.
    const routes = {
        florista: [[345,730],[345,800],[445,800],[445,730]],
        veterinaria: [[920,740],[920,805],[820,805],[820,740]],
        treinador: [[1205,480],[1260,480],[1260,525],[1205,525]],
        carpinteiro: [[800,680],[800,760],[880,760],[880,680]],
        pesquisadora: [[670,630],[750,630],[750,715],[670,715]],
        pescador: [[875,805],[875,865],[850,865],[850,805]]
    };
    for (const [id,stall] of Object.entries(feira.stalls)) routes[id] = [stall.vendor];
    const npcs = defs.map(d => ({ ...d, x:routes[d.id][0][0], y:routes[d.id][0][1],
        dir:d.defaultDir || 0, frame:0, next:1, pause:2, stride:0, bob:0 }));
    const byId = Object.fromEntries(npcs.map(n => [n.id, n]));
    const sheets = {};
    for (const npc of npcs) {
        sheets[npc.id] = Array.from({ length: 4 }, (_, dir) =>
            Array.from({ length: 4 }, (_, frame) => {
                const img = new Image();
                img.src = `assets/npcs/${npc.id}_${dir}_${frame}.png?v=251`;
                return img;
            })
        );
    }

    let state = { met: {}, talks: {}, completed: false };

    function clean(data = {}) {
        const met = {}, talks = {};
        for (const n of npcs) {
            if (data?.met?.[n.id] === true) met[n.id] = true;
            if (Number.isSafeInteger(data?.talks?.[n.id]) && data.talks[n.id] > 0) talks[n.id] = data.talks[n.id];
        }
        return {met,talks,completed:data?.completed===true,...feira.clean(data)};
    }
    function load(data) {
        for (const n of npcs) Object.assign(n,{x:routes[n.id][0][0],y:routes[n.id][0][1],next:1,pause:2,stride:0,frame:0,dir:n.defaultDir||0});
        state = clean(data);
        feira.load(state);
    }

    function snapshot() { return {...state,...feira.snapshot()}; }

    function update(dt, region, player, canWalk) {
        for (const n of visible(region)) {
            n.frame=0;
            if (Math.hypot(n.x-player.x,n.y-player.y)<92) {
                const dx=player.x-n.x,dy=player.y-n.y;
                n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?0:3);
                n.pause=Math.max(n.pause,.65); n.stride=0; continue;
            }
            if (routes[n.id].length === 1) continue;
            if (n.pause>0) { n.pause=Math.max(0,n.pause-dt); n.stride=0; continue; }
            const path=routes[n.id], [tx,ty]=path[n.next];
            const dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy);
            if(d<.5) {n.next=(n.next+1)%path.length;n.pause=2.4+(n.next%3)*.7;n.stride=0;continue;}
            const step=Math.min(d,55*dt), x=n.x+dx/d*step,y=n.y+dy/d*step;
            if(!canWalk(n,x,y)) {n.pause=.6;n.stride=0;continue;}
            n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?0:3);
            n.x=x;n.y=y;n.stride+=step;n.frame=step>0?Math.floor(n.stride/8)%4:0;
        }
    }
    function collides(region,x,y) {
        if(corredorSaida(region,x,y,140))return false;
        return visible(region).some(n=>Math.abs(x-n.x)<27 && y>n.y-21 && y<n.y+13);
    }
    function visible(region) {
        return npcs.filter(n => n.region === region);
    }

    function action(player, region) {
        const near = visible(region)
            .map(n => ({ npc: n, dist: Math.hypot(player.x - n.x, player.y - n.y) }))
            .filter(entry => entry.dist < 88)
            .sort((a, b) => a.dist - b.dist)[0];
        if (!near) return null;
        return { type: 'npc', npc: near.npc.id, anchor: { x: near.npc.x, y: near.npc.y }, label: `Conversar com ${near.npc.name}` };
    }

    function progress() {
        return { met: Object.keys(state.met).length, total: npcs.length, complete: state.completed };
    }

    function talk(id, env = {}) {
        const npc = byId[id];
        if (!npc) return null;
        const talks = (state.talks[id] || 0) + 1;
        const first = !state.met[id];
        state.talks[id] = talks;
        state.met[id] = true;

        const linhas = [];
        if (first) linhas.push(npc.intro);
        linhas.push(env.rain ? npc.rain : env.night ? npc.night : npc.weather);
        const tip = npc.tips[(talks - 1) % npc.tips.length];

        let reward = first ? npc.reward : 0;
        let completedNow = false;
        if (!state.completed && npcs.every(n => state.met[n.id])) {
            state.completed = true;
            completedNow = true;
            reward += 25;

        }

        return {
            name: npc.name,
            role: npc.role,
            portrait: npc.portrait+'?v=251',
            text: linhas[0],
            tip,
            voice: npcs.indexOf(npc)+2,
            reward,
            first,
            completedNow
        };
    }

    function sprite(id, dir, frame) {
        const set = sheets[id];
        return set?.[dir]?.[frame] || set?.[0]?.[0] || null;
    }

    return { clean, load, snapshot, update, visible, action, progress, talk, sprite, collides };
})();
