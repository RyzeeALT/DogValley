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

        ,{
            id: 'vovo', name: 'Dona Nina', role: 'Vovó Tricoteira', region: 'residencial', x: 520, y: 760,
            intro: 'Sou a Dona Nina. Tricoto cachecóis para os dias frios e fico feliz vendo a vila cada vez mais viva.',
            tips: [
                'Quando o vale ganha mais moradores, cada cantinho parece contar uma história diferente.',
                'Nos dias de inverno, um bom descanso em casa deixa qualquer companheiro bem mais confortável.',
                'Eu adoro observar os cães passando pela rua. Cada um tem um jeitinho próprio.'
            ],
            weather: 'Hoje sentei um pouco na rua para tricotar e ver o movimento da vizinhança.',
            rain: 'Com chuva eu fico mais perto das varandas, mas continuo de olho no movimento da rua.',
            night: 'À noite, os lampiões e a calmaria deixam o bairro ainda mais acolhedor.',
            reward: 7,
            pace: { axis: 'x', range: 10, speed: 0.0009 },
            defaultDir: 1,
            portrait: 'assets/npcs/vovo_0_0.png'
        }
        ,{
            id: 'carteiro', name: 'Breno', role: 'Carteiro', region: 'vila', x: 640, y: 760,
            intro: 'Sou Breno, o carteiro. Entrego recados, encomendas e fico sabendo de quase tudo o que acontece no vale.',
            tips: [
                'Encontrei uma carta antiga na praça. Talvez o Mauro reconheça o selo.',
                'As encomendas da Rosa chegam pela manhã.',
                'Se me encontrar à tarde, posso contar como foi a entrega no bairro.'
            ],
            weather: 'Dia bom para entregar recados. Com esse clima, a vila fica cheia de movimento.',
            rain: 'Entrega na chuva exige cuidado, mas deixa a vila com ainda mais personalidade.',
            night: 'À noite eu termino as últimas entregas e observo como a vila muda de humor.',
            reward: 7,
            pace: { axis: 'x', range: 28, speed: 0.0013 },
            defaultDir: 1,
            portrait: 'assets/npcs/carteiro_0_0.png'
        }
        ,{
            id: 'musico', name: 'Téo', role: 'Músico de Rua', region: 'pradaria', x: 720, y: 790,
            intro: 'Eu sou Téo. Trago meu violão para a Pradaria do Lago porque a água e o vento deixam a música ainda mais bonita.',
            tips: [
                'Aprendi a tocar com meu avô, ouvindo o barulho do riacho.',
                'Nilo costuma assobiar enquanto prepara as varas.',
                'Os cães se acalmam quando toco perto do lago.'
            ],
            weather: 'Hoje a brisa do lago está perfeita para tocar em paz.',
            rain: 'Na chuva eu abrigo o violão, mas ainda fico ouvindo o ritmo da água caindo.',
            night: 'À noite eu toco mais baixo. O lago devolve cada nota num eco bonito.',
            reward: 8,
            pace: { axis: 'y', range: 14, speed: 0.0010 },
            defaultDir: 0,
            portrait: 'assets/npcs/musico_0_0.png'
        }
        ,{
            id: 'padeiro', name: 'Otávio', role: 'Padeiro', region: 'vila', x: 1060, y: 720,
            intro: 'Me chamo Otávio. Sou o padeiro da vila e sempre deixo o cheiro de pão quentinho tomar conta da rua.',
            tips: [
                'A primeira fornada sai bem cedinho.',
                'A Rosa me deu mel para testar uma receita nova.',
                'Guardo um pão para o carteiro todos os dias.'
            ],
            weather: 'Dia claro e forno quente: combinação perfeita para encher a rua de movimento.',
            rain: 'Em dia chuvoso, nada melhor do que cheiro de pão saindo do forno.',
            night: 'No fim do dia eu diminuo o ritmo, mas o calor da padaria ainda anima a rua.',
            reward: 8,
            pace: { axis: 'y', range: 18, speed: 0.0011 },
            defaultDir: 2,
            portrait: 'assets/npcs/padeiro_0_0.png'
        }
        ,{
            id: 'feirante', name: 'Maya', role: 'Feirante', region: 'campoSul', x: 840, y: 610,
            intro: 'Sou Maya, feirante. Gosto de ver o Campo do Sul cheio de vida, barracas, conversa e cachorros correndo por perto.',
            tips: [
                'Hoje trouxe frutas do pomar para dividir com os vizinhos.',
                'O Theo sempre passa por aqui depois do treino.',
                'Na primavera a feira fica cheia de flores.'
            ],
            weather: 'Hoje o campo está ótimo para receber visitantes e montar uma feira tranquila.',
            rain: 'Se a chuva aperta eu protejo a barraca, mas continuo por aqui vendo o movimento.',
            night: 'À noite o campo fica mais calmo, mas ainda gosto de arrumar tudo antes de ir embora.',
            reward: 8,
            pace: { axis: 'x', range: 20, speed: 0.0011 },
            defaultDir: 1,
            portrait: 'assets/npcs/feirante_0_0.png'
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
        ,vovo: [[500,760],[560,760],[560,805],[500,805]]
        ,carteiro: [[600,760],[690,760],[690,810],[600,810]]
        ,musico: [[700,760],[760,760],[760,825],[700,825]]
        ,padeiro: [[1030,700],[1090,700],[1090,760],[1030,760]]
        ,feirante: [[810,610],[885,610],[885,665],[810,665]]

    };

    const npcs = defs.map(d => ({ ...d, x:routes[d.id][0][0], y:routes[d.id][0][1],
        dir:d.defaultDir || 0, frame:0, next:1, pause:2, stride:0, bob:0 }));
    const byId = Object.fromEntries(npcs.map(n => [n.id, n]));
    const sheets = {};
    for (const npc of npcs) {
        sheets[npc.id] = Array.from({ length: 4 }, (_, dir) =>
            Array.from({ length: 4 }, (_, frame) => {
                const img = new Image();
                img.src = `assets/${npc.id==='musico'?'musico283':'moradores282'}/${npc.id}_${dir}_${frame}.png`;
                return img;
            })
        );
    }

    let state = { met: {}, talks: {}, completed: false, eventDay:0 };
    let activeRegion=null;
    const core=defs.slice(0,6);
    const workFrames=Object.fromEntries(defs.map(n=>[n.id,Array.from({length:4},(_,i)=>{const img=new Image();img.src=`assets/${n.id==='musico'?'musico283':'moradores282'}/${n.id}_work_${i}.png`;return img;})]));

    function clean(data = {}) {
        const met = {}, talks = {};
        for (const n of npcs) {
            if (data?.met?.[n.id] === true) met[n.id] = true;
            if (Number.isSafeInteger(data?.talks?.[n.id]) && data.talks[n.id] > 0) talks[n.id] = data.talks[n.id];
        }
        return {met,talks,completed:data?.completed===true,eventDay:Number.isSafeInteger(data?.eventDay)?Math.max(0,data.eventDay):0,...feira.clean(data)};
    }
    function load(data) {
        for (const n of npcs) Object.assign(n,{x:routes[n.id][0][0],y:routes[n.id][0][1],next:1,pause:2,stride:0,frame:0,dir:n.defaultDir||0});
        activeRegion=null;
        for(const n of npcs){n.hidden=false;n.activity=null;n.path=[];n.chatUntil=0;n.chatWith=null;n.nextChat=0;n.retry=0;n.walking=false;}
        state = clean(data);
        feira.load(state);
    }

    function snapshot() { return {...state,...feira.snapshot()}; }
    // Phase is a distance, not the global clock. Never advance while stopped.
    function stopWalk(n){n.frame=0;n.walking=false;}
    function walkStep(n,dx,dy){
        const dist=Math.hypot(dx,dy);if(dist<.001)return;
        const ax=Math.abs(dx),ay=Math.abs(dy);
        // Keep the previous axis on near-diagonal segments to avoid flicker.
        const horizontal=ax>ay*1.15||(ax>=ay*.87&&(n.dir===1||n.dir===2));
        n.dir=horizontal?(dx>0?1:2):(dy>0?0:3);
        if(!n.walking)n.stride=0;
        n.walking=true;n.stride=(n.stride+dist)%36;
        n.frame=[1,2,3,0][Math.floor(n.stride/9)];
    }
    function drawSprite(ctx,img,x,y){
        if(!img?.naturalWidth)return;
        ctx.save();ctx.imageSmoothingEnabled=false;
        // Canonical 40x50 frame, 46 opaque rows, same 72x90 world footprint as the player.
        ctx.drawImage(img,Math.round(x-36),Math.round(y-90),72,90);
        ctx.restore();
    }

    const shifts={florista:[8,18],carpinteiro:[8,18],treinador:[9,18],pescador:[6,16],padeiro:[7,15],feirante:[8,17],carteiro:[7,17],musico:[10,19],vovo:[9,16],veterinaria:[8,18],pesquisadora:[8,17]};
    const shopHours=id=>id?(shifts[id]||[8,18]):[8,20];
    function isOpen(id,minutes=clima.dados().minutos){const [a,b]=shopHours(id);return minutes>=a*60&&minutes<b*60;}
    function hours(id){const [a,b]=shopHours(id);return `${String(a).padStart(2,'0')}:00–${String(b).padStart(2,'0')}:00`;}
    function schedule(n,minutes,rain){const h=minutes/60,[start,end]=shifts[n.id];
        if(h<6||h>=22)return 'home';
        if(h<start)return 'morning';
        if(h>=end)return 'evening';
        if(h>=12&&h<13&&!feira.stalls[n.id])return 'break';
        if(rain>.6&&!feira.stalls[n.id])return 'quiet';
        return 'work';
    }
    function target(n,activity,minute){const r=routes[n.id], stall=feira.stalls[n.id];
        if(activity==='work'&&stall)return stall.vendor;
        if(activity==='work'&&n.id!=='carteiro')return r[0];
        if(activity==='home'||activity==='quiet')return r[3]||r[0];
        if(activity==='break')return r[2]||r[0];
        return r[(Math.floor(minute/24)+n.name.length)%r.length];
    }
    function nearest(n,xy,free){for(let r=0;r<=144;r+=16){for(let i=0;i<(r?16:1);i++){const a=i*Math.PI/8,x=Math.round(xy[0]+r*Math.cos(a)),y=Math.round(xy[1]+r*Math.sin(a));if(free(n,x,y))return [x,y];}}return null;}
    // A* in local 20-pixel grid, with segment tests; no teleport while visible.
    function pathTo(n,goal,free){const step=20, origin=[n.x,n.y], key=(x,y)=>`${x},${y}`, grid=(x,y)=>[origin[0]+x*step,origin[1]+y*step];
        const clear=(a,b)=>{const len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let i=1;i<=Math.max(1,Math.ceil(len/8));i++){const f=i/Math.max(1,Math.ceil(len/8));if(!free(n,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f))return false;}return true;};
        if(clear(origin,goal))return [goal];
        const h=(x,y)=>Math.hypot(grid(x,y)[0]-goal[0],grid(x,y)[1]-goal[1]);let queue=[{x:0,y:0,g:0,f:h(0,0),prev:null}],seen=new Map([['0,0',0]]);
        for(let count=0;queue.length&&count<2200;count++){queue.sort((a,b)=>b.f-a.f);const q=queue.pop(),pos=grid(q.x,q.y);if(h(q.x,q.y)<32&&clear(pos,goal)){let result=[goal];for(let cur=q;cur.prev;cur=cur.prev)result.unshift(grid(cur.x,cur.y));return result;}
            for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=q.x+dx,y=q.y+dy,k=key(x,y),g=q.g+step;if((seen.get(k)??Infinity)<=g||!clear(pos,grid(x,y)))continue;seen.set(k,g);queue.push({x,y,g,f:g+h(x,y),prev:q});}}
        return [];
    }
    const sayLines=['Bom dia! Como estão os cães?','A praça está ficando bonita.','Vamos passar pelo lago mais tarde?','Até amanhã, vizinho!'];
    function update(dt,region,player,canWalk,free,t){const {minutos:minute,intensidade:rain}=clima.dados();const entered=activeRegion!==region;activeRegion=region;
        const local=npcs.filter(n=>n.region===region);
        for(const n of local){const activity=schedule(n,minute,rain), raw=target(n,activity,minute);const tag=activity+':'+raw.join(',');n.working=false;
            if(entered||n.activity!==tag){n.activity=tag;n.chatUntil=0;n.chatWith=null;n.path=[];n.retry=0;n.goal=nearest(n,raw,free);n.hidden=false;
                if(entered&&n.goal){const safe=nearest(n,n.goal,(o,x,y)=>free(o,x,y)&&!local.some(q=>q!==o&&!q.hidden&&Math.hypot(q.x-x,q.y-y)<50));[n.x,n.y]=safe||n.goal;n.hidden=activity==='home';}}
            if(n.hidden){stopWalk(n);continue;}
            if(Math.hypot(n.x-player.x,n.y-player.y)<90){const dx=player.x-n.x,dy=player.y-n.y;n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?0:3);n.chatUntil=0;n.chatWith=null;stopWalk(n);continue;}
            if(n.chatUntil>t&&n.chatWith&&n.chatWith.chatUntil>t){stopWalk(n);continue;}
            if(!n.goal){stopWalk(n);continue;}
            if(Math.hypot(n.x-n.goal[0],n.y-n.goal[1])<2){stopWalk(n);if(activity==='home'){n.hidden=true;continue;}n.working=activity==='work'&&n.id!=='carteiro';if(n.working){n.dir=0;n.frame=n.id==='musico'?0:Math.floor(t/230)%4;}continue;}
            if(!n.path.length&&t>=n.retry){n.path=pathTo(n,n.goal,free);n.retry=t+1800;}
            if(!n.path.length){stopWalk(n);continue;}
            // Consume reached waypoints in the same update, instead of flashing idle at every node.
            let budget=(n.id==='vovo'?43:70)*dt,moved=0;
            while(budget>.001&&n.path.length){
                const [tx,ty]=n.path[0],dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy);
                if(d<.01){n.path.shift();continue;}
                const step=Math.min(d,budget),sx=dx/d*step,sy=dy/d*step,x=n.x+sx,y=n.y+sy;
                if(!canWalk(n,x,y)){n.path=[];n.retry=t+1200;break;}
                n.x=x;n.y=y;walkStep(n,sx,sy);moved+=step;budget-=step;
                if(step>=d-.001)n.path.shift();
            }
            if(!moved)stopWalk(n);
        }
        // Spontaneous conversations, only when two neighbors are already nearby.
        if(!entered&&Math.floor(t/500)!==Math.floor((t-dt*1000)/500)&&minute>=420&&minute<1260&&rain<.65){
            const available=local.filter(n=>!n.hidden&&!n.working&&(n.chatUntil||0)<t&&(n.nextChat||0)<t&&Math.hypot(n.x-player.x,n.y-player.y)>110);
            let a,b;for(const candidate of available){const partner=available.find(n=>n!==candidate&&Math.hypot(n.x-candidate.x,n.y-candidate.y)>44&&Math.hypot(n.x-candidate.x,n.y-candidate.y)<150);if(partner){a=candidate;b=partner;break;}}
            if(b){for(const [n,o] of [[a,b],[b,a]]){n.chatWith=o;n.chatFirst=n===a;n.chatUntil=t+4300;n.nextChat=t+22000;n.working=false;stopWalk(n);const dx=o.x-n.x,dy=o.y-n.y;n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:2):(dy>0?0:3);}a.chatLine=sayLines[Math.floor(Math.random()*sayLines.length)];b.chatLine='Que bom encontrar você!';}
        }
    }
    function chatBubbles(ctx,region,t){for(const n of visible(region)){if(!(n.chatUntil>t&&n.chatWith&&n.chatWith.chatUntil>t))continue;const first=n.chatFirst;if(first!==((n.chatUntil-t)>2150))continue;const text=n.chatLine||'Olá!';ctx.save();ctx.font='14px DogValleyPixel, monospace';ctx.textAlign='center';ctx.textBaseline='middle';const w=Math.ceil(ctx.measureText(text).width)+18,x=Math.round(n.x-w/2),y=Math.round(n.y-119);ctx.fillStyle='#563827';ctx.fillRect(x-2,y-2,w+4,28);ctx.fillStyle='#ffe6ad';ctx.fillRect(x,y,w,24);ctx.fillStyle='#543826';ctx.fillText(text,n.x,y+12);ctx.restore();}}
    function eventClaim(day){if(state.eventDay>=day)return false;state.eventDay=day;return true;}
    function eventDone(day){return state.eventDay>=day;}
    function collides(region,x,y) {
        if(corredorSaida(region,x,y,140))return false;
        return visible(region).some(n=>Math.abs(x-n.x)<27 && y>n.y-21 && y<n.y+13);
    }
    function visible(region) {
        return npcs.filter(n => n.region === region && !n.hidden);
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
        return { met: core.filter(n=>state.met[n.id]).length, total: core.length, complete: state.completed };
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
        if (!state.completed && core.every(n => state.met[n.id])) {
            state.completed = true;
            completedNow = true;
            reward += 25;

        }

        return {
            name: npc.name,
            role: npc.role,
            portrait: npc.portrait+'?v=28',
            text: linhas[0],
            tip,
            voice: npcs.indexOf(npc)+2,
            reward,
            first,
            completedNow
        };
    }

    function sprite(id, dir, frame, working=false) {
        if(working&&workFrames[id]?.[frame]?.naturalWidth)return workFrames[id][frame];
        const set = sheets[id];
        return set?.[dir]?.[frame] || set?.[0]?.[0] || null;
    }

    return { clean, load, snapshot, update, visible, action, progress, talk, sprite, collides,isOpen,hours,chatBubbles,eventClaim,eventDone,schedule,shopHours,drawSprite,walkStep,stopWalk,resources:()=>[...Object.values(sheets).flat(2),...Object.values(workFrames).flat()] };
})();
