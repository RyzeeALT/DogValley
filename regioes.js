// DogValley — dados do mundo. Cada região mantém coordenadas locais.
// Para expandir o mapa, adicione uma região e conecte suas saídas.
const colisoesVila = [
    // Pet Shop: paredes, entrada livre e móveis (coordenadas do mapa).
    [350, 35, 730, 270],  // Fachada e prateleiras ao fundo
    [380, 305, 35, 245], // Parede esquerda
    [1020, 305, 45, 245], // Parede direita
    [390, 490, 270, 60], // Parede frontal esquerda
    [770, 490, 280, 60], // Parede frontal direita
    [435, 355, 195, 65], // Balcão de atendimento
    [430, 432, 180, 60], // Vitrine esquerda
    [795, 350, 95, 82], // Mesa de acessórios
    [905, 345, 120, 140], // Estante direita
    [22, 0, 152, 165],
    [260, 0, 145, 120],
    [935, 0, 150, 100],
    [1170, 10, 160, 175],
    [1300, 95, 148, 160],
    [132, 105, 155, 160],
    [22, 250, 150, 160],
    [1030, 250, 150, 160],
    [1020, 495, 150, 140],
    [65, 450, 125, 120],
    [397, 862, 113, 28],
    [929, 862, 113, 28],
    [0, 825, 135, 150],
    [1265, 810, 180, 170],
    [30, 420, 285, 20],
    [30, 420, 18, 245],
    [290, 420, 20, 245],
    [30, 645, 280, 20],
    [1220, 277, 200, 20],
    [1395, 277, 20, 220],
    [1175, 475, 240, 20],
    [145, 955, 355, 20],
    [940, 955, 355, 20],
    // Placas e seus suportes, medidos na imagem original.
    [90, 676, 83, 25],  // Placa de osso à esquerda
    [1030, 687, 78, 22], // Placa de pata à direita
    // Postes de luz: toda a estrutura visível, sem incluir o halo.
    [467, 686, 36, 21], // Praça, esquerda
    [951, 686, 35, 21], // Praça, direita
    [559, 970, 35, 20], // Ponte, esquerda
    [847, 970, 33, 20], // Ponte, direita
    [624, 454, 48, 89],  // Entrada da loja, esquerda
    [772, 454, 48, 89],  // Entrada da loja, direita
    // Vasos e pedras do cenário.
    [600, 510, 37, 57],
    [800, 510, 37, 57],
    [1143, 192, 65, 50],
    [1348, 606, 68, 58],
    [1226, 1020, 62, 48]
];

const colisoesSul = [
    [258, 608, 224, 138], // Lago
    [78, 166, 138, 148], // Árvore
    [266, 248, 138, 148], // Árvore
    [84, 690, 138, 148], // Árvore
    [330, 800, 138, 148], // Árvore
    [1202, 146, 138, 148], // Árvore
    [1274, 664, 138, 148], // Árvore
    [1104, 822, 138, 148], // Árvore
    [76, 926, 138, 148], // Árvore
    [400, 134, 148, 162], // Cerejeira
    [1174, 910, 148, 162], // Cerejeira
    [500, 306, 110, 70], // Banco
    [910, 628, 110, 70], // Banco
    [544, 644, 66, 112], // Poste
    [834, 644, 66, 112], // Poste
    [884, 240, 288, 40], // Cerca
    [884, 410, 72, 40], // Cerca
    [1100, 410, 72, 40], // Cerca
    [886, 266, 24, 150], // Cerca
    [1154, 266, 24, 150], // Cerca
    [956, 306, 160, 34], // Obstáculo
    [962, 362, 34, 32], // Cone
    [1092, 362, 34, 32], // Cone
    // A placa antiga foi removida. Props registra apenas as bases visíveis.
];

const regioes = {
    vila: {
        nome: 'Vila Central',
        imagem: 'map',
        colisoes: colisoesVila,
        agua: (x, y) => y > 1005 && (x < 650 || x > 798),
        saidas: [{ direcao: 'sul', limite: 1060, xMin: 660, xMax: 788,
            destino: 'campoSul', chegadaY: 42 }],
        ambiente: {
            arvores: [[96,75],[340,35],[210,160],[100,305],[1005,20],[1265,85],[1370,160],[1110,300],[1100,555],[65,880],[1380,900]],
            rosas: [[210,160],[1380,900]],
            lampadas: [[517,627],[940,627],[605,916],[858,916],[650,489],[795,489]],
            mato: [[325,710],[400,650],[1180,670],[115,810],[280,870],[1210,820],[1240,580],[40,350],[460,575],[995,615]],
            reflexos: Array.from({length: 16}, (_, i) => [i < 8 ? 345+i*38 : 835+(i-8)*36, 1046+(i%3)*12]),
            estrada: (x,y) => y>550 && (Math.abs(x-724)<65 || Math.abs(y-760)<40)
        }
    },
    campoSul: {
        nome: 'Campo do Sul',
        imagem: 'maps/campo_sul',
        colisoes: colisoesSul,
        // O trecho superior da água só permite passagem pelo tabuleiro da ponte.
        agua: (x,y) => y < 100 && x > 260 && x < 1188 && (x < 650 || x > 798),
        saidas: [{ direcao: 'norte', limite: 30, xMin: 660, xMax: 788,
            destino: 'vila', chegadaY: 1040 }],
        ambiente: {
            arvores: [[140,220],[310,300],[470,210],[130,760],[390,870],[1270,200],[1340,720],[1170,880],[1240,975],[130,1000]],
            rosas: [[470,210],[1240,975]],
            lampadas: [[590,686],[880,686]],
            mato: [[180,390],[500,240],[850,350],[1250,410],[100,590],[540,840],[1110,790],[1370,1000]],
            reflexos: [[310,12],[370,20],[450,14],[520,28],[590,18],[850,16],[930,22],[1020,14],[1090,20],[315,650],[385,660],[430,682]],
            estrada: (x,y) => (x>660 && x<785 && y>110 && y<940) || (y>458 && y<556 && x>240 && x<1210)
        }
    }
};


// v0.23: novas regiões, com caminhos conectados nas quatro direções.
const saidaLateral=(direcao,destino,y,chegadaX)=>({direcao,destino,limite:direcao==='leste'?1420:28,yMin:y-42,yMax:y+42,chegadaX,chegadaY:y});
regioes.vila.saidas.push(saidaLateral('leste','residencial',760,42));
regioes.campoSul.saidas.push(saidaLateral('leste','pradaria',512,42));
function dentroPoligono(x,y,pts){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[c,d]=pts[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;}return inside;}
regioes.residencial={nome:"Bairro das Patas",imagem:"maps/residencial",spawn:{"x":724,"y":760},colisoes:[[532,88,384,332],[128,188,384,332],[932,188,384,332],[37,502,150,166],[1265,518,158,174],[9,134,150,166],[1285,122,150,166],[369,2,150,166],[33,894,158,174],[297,882,150,166],[585,902,150,166],[917,902,150,166],[1273,882,150,166],[136,904,408,44],[896,904,408,44],[448,604,72,108],[972,604,72,108],[396,812,108,64],[940,812,108,64],[528,484,100,92]],agua:()=>false,saidas:[saidaLateral('oeste','vila',760,1400),saidaLateral('leste','bosque',760,42)],ambiente:{...{"arvores":[[112,585],[1344,605],[84,217],[1360,205],[444,85],[112,981],[372,965],[660,985],[992,985],[1348,965]],"rosas":[[1344,605],[112,981]],"lampadas":[[500,636],[1024,636]],"mato":[[140,570],[380,650],[1120,590],[880,910]],"reflexos":[]},estrada:(x,y)=>Math.abs(y-760)<40 || (Math.abs(x-724)<52&&y>420&&y<760) || (Math.abs(x-320)<30&&y>540&&y<760) || (Math.abs(x-1124)<30&&y>540&&y<760)}};
regioes.bosque={nome:"Bosque dos Achados",imagem:"maps/bosque",spawn:{"x":110,"y":760},colisoes:[[17,34,150,166],[197,18,150,166],[357,46,150,166],[753,2,150,166],[993,6,150,166],[1261,14,150,166],[21,274,150,166],[189,266,158,174],[329,266,150,166],[613,314,150,166],[809,314,150,166],[953,306,150,166],[1245,334,150,166],[65,482,150,166],[193,466,150,166],[341,414,150,166],[801,426,158,174],[1277,546,150,166],[5,878,150,166],[205,878,150,166],[429,894,150,166],[853,894,150,166],[1085,890,150,166],[1293,890,150,166],[177,754,158,174],[893,694,150,166],[1108,480,84,40],[1208,492,84,40],[1148,540,84,40],[288,612,100,92],[1008,676,108,64],[580,672,72,108]],agua:()=>false,saidas:[saidaLateral('oeste','residencial',760,1400),{direcao:'sul',limite:1060,xMin:678,xMax:770,destino:'pradaria',chegadaY:42}],ambiente:{...{"arvores":[[92,117],[272,101],[432,129],[828,85],[1068,89],[1336,97],[96,357],[268,353],[404,349],[688,397],[884,397],[1028,389],[1320,417],[140,565],[268,549],[416,497],[880,513],[1352,629],[80,961],[280,961],[504,977],[928,977],[1160,973],[1368,973],[256,841],[968,777]],"rosas":[[268,353],[880,513],[256,841]],"lampadas":[[632,704]],"mato":[[140,570],[380,650],[1120,590],[880,910]],"reflexos":[]},estrada:(x,y)=> (y>600&&y<685&&x>480&&x<1100)||(Math.abs(x-724)<44&&y>640)||(Math.abs(x-512)<44&&y>365&&y<640)||(Math.abs(y-264)<45&&x>720&&x<1030)||(x<355&&Math.abs(y-760)<44)}};
regioes.pradaria={nome:"Pradaria do Lago",imagem:"maps/pradaria",spawn:{"x":724,"y":512},colisoes:[[25,54,150,166],[245,106,158,174],[465,74,150,166],[873,50,150,166],[1121,94,158,174],[1285,362,150,166],[37,854,150,166],[265,898,150,166],[525,882,158,174],[733,898,150,166],[1281,886,150,166],[716,824,108,64],[800,476,72,108],[572,364,100,92]],agua:(x,y)=>{if(deckNilo.piso(x,y))return false;return deckNilo.margem(x,y)||dentroPoligono(x/4,y/4,[[235,168],[246,158],[284,158],[302,166],[316,180],[316,217],[303,231],[259,231],[239,220],[230,204],[230,180]]);},saidas:[saidaLateral('oeste','campoSul',512,1400),{direcao:'norte',limite:30,xMin:678,xMax:770,destino:'bosque',chegadaY:1038}],ambiente:{...{"arvores":[[100,137],[324,193],[540,157],[948,133],[1200,181],[1360,445],[112,937],[340,981],[604,969],[808,981],[1356,969]],"rosas":[[324,193],[1200,181],[604,969]],"lampadas":[[852,508]],"mato":[[140,570],[380,650],[1120,590],[880,910]],"reflexos":[[1040,700],[1100,780],[1190,845]]},estrada:(x,y)=>Math.abs(x-724)<42 || (Math.abs(y-512)<42&&x<1050)}};
regioes.casa={nome:"Minha casa",imagem:"maps/casa",spawn:{"x":724,"y":850},colisoes:[[296,316,156,236],[1016,300,156,140],[580,328,288,112],[0,0,1448,276],[0,276,232,810],[1216,276,232,810],[232,936,984,150]],agua:()=>false,saidas:[],ambiente:{...{"arvores":[],"rosas":[],"lampadas":[[500,220],[1048,220]],"mato":[],"reflexos":[]},estrada:()=>false}};

regioes.cachoeira = {
    nome:"Cachoeira do Vale",imagem:"maps/cachoeira",spawn:{x:1336,y:738},
    colisoes:[[900,656,74,13],[963,627,87,13],[1044,609,87,13],[1124,620,75,13],
        [809,578,50,22],[1255,856,44,19],[645,892,45,20],[530,456,46,21]],
    agua:cachoeira.agua, bloqueia:cachoeira.bloqueia, saidas:[saidaLateral("leste","vila",750,64)],
    ambiente:{arvores:[],rosas:[],lampadas:[],mato:[[813,744],[1168,693],[361,923]],reflexos:[],estrada:cachoeira.estrada}
};
regioes.vila.saidas.push(saidaLateral("oeste","cachoeira",750,1384));
regioes.vila.spawn={x:724,y:805};regioes.campoSul.spawn={x:724,y:95};
// Retorna a primeira saída de uma rota; considera a porta da casa.
function pontoSaida(s){if(s.direcao==='leste'||s.direcao==='oeste')return{x:s.limite,y:(s.yMin+s.yMax)/2};return{x:(s.xMin+s.xMax)/2,y:s.limite};}
function rotaRegiao(origem,destino){if(origem===destino)return null;const fila=[{id:origem,primeiro:null}],vistos=new Set([origem]);for(let i=0;i<fila.length;i++){const a=fila[i],saidas=[...regioes[a.id].saidas];if(a.id==='residencial')saidas.push({destino:'casa',porta:{x:724,y:455}});if(a.id==='casa')saidas.push({destino:'residencial',porta:{x:724,y:878}});for(const s of saidas){if(vistos.has(s.destino))continue;vistos.add(s.destino);const primeiro=a.primeiro||s.porta||pontoSaida(s);if(s.destino===destino)return primeiro;fila.push({id:s.destino,primeiro});}}return null;}

// v0.23.1: novos móveis sólidos da casa, com colisões nas mesmas coordenadas da arte.
// Colisões internas definidas em casa-visual.js.
regioes.residencial.janelas=[[32*4+24*4,47*4+49*4],[32*4+72*4,47*4+49*4],[133*4+24*4,22*4+49*4],[133*4+72*4,22*4+49*4],[233*4+24*4,47*4+49*4],[233*4+72*4,47*4+49*4]];

// v0.23.2 — os portais ficam antes do limite de colisão, não a dois pixels dele.
// A faixa de aproximação permanece livre de NPCs para não formar um bloqueio móvel.
for (const r of Object.values(regioes)) {
    for (const s of r.saidas) {
        const lateral = s.direcao === 'leste' || s.direcao === 'oeste';
        s.limite = s.direcao === 'leste' ? 1408 : s.direcao === 'oeste' ? 40 : s.direcao === 'sul' ? 1046 : 40;
        if (lateral) s.chegadaX = s.direcao === 'leste' ? 64 : 1384;
        else s.chegadaY = s.direcao === 'sul' ? 64 : 1022;
    }
}
function faixaSaida(s,x,y,margem=0) {
    const lateral = s.direcao === 'leste' || s.direcao === 'oeste';
    return lateral ? y >= s.yMin-margem && y <= s.yMax+margem : x >= s.xMin-margem && x <= s.xMax+margem;
}
function corredorSaida(id,x,y,profundidade=140) {
    return regioes[id].saidas.some(s=>faixaSaida(s,x,y,32) && (
        s.direcao==='leste' ? x>1448-profundidade : s.direcao==='oeste' ? x<profundidade :
        s.direcao==='sul' ? y>1086-profundidade : y<profundidade));
}


// v0.26.1: piso independente, sem a camada antiga de vegetação.
regioes.casa.imagem='maps/casa_v261';
regioes.casa.colisoes=[]; // geometria ativa consultada por rectsRegiao
regioes.casa.ambiente.lampadas=[[486,372]];
regioes.casa.janelas=[];

// v0.28.5.5: geometria das trilhas redesenhadas, compartilhada por passos e clima.
const trilhas2855={"campoSul":[[[1452.0,442.0],[802.0,442.0],[802.0,100.0],[646.0,100.0],[646.0,442.0],[224.0,442.0],[224.0,574.0],[646.0,574.0],[646.0,937.82],[637.73,942.55],[629.69,948.15],[622.56,954.22],[616.41,960.7],[611.29,967.53],[607.25,974.65],[604.34,981.98],[602.59,989.45],[602.0,997.0],[602.59,1004.55],[604.34,1012.02],[607.25,1019.35],[611.29,1026.47],[616.41,1033.3],[622.56,1039.78],[629.69,1045.85],[637.73,1051.45],[646.6,1056.52],[656.22,1061.02],[666.49,1064.91],[677.31,1068.14],[688.59,1070.68],[700.2,1072.52],[712.04,1073.63],[724.0,1074.0],[735.96,1073.63],[747.8,1072.52],[759.41,1070.68],[770.69,1068.14],[781.51,1064.91],[791.78,1061.02],[801.4,1056.52],[810.27,1051.45],[818.31,1045.85],[825.44,1039.78],[831.59,1033.3],[836.71,1026.47],[840.75,1019.35],[843.66,1012.02],[845.41,1004.55],[846.0,997.0],[845.41,989.45],[843.66,981.98],[840.75,974.65],[836.71,967.53],[831.59,960.7],[825.44,954.22],[818.31,948.15],[810.27,942.55],[802.0,937.82],[802.0,574.0],[1452.0,574.0],[1452.0,442.0]]],"residencial":[[[784.0,420.0],[664.0,420.0],[664.0,716.0],[356.0,716.0],[356.0,504.0],[284.0,504.0],[284.0,716.0],[-4.0,716.0],[-4.0,804.0],[1452.0,804.0],[1452.0,716.0],[1160.0,716.0],[1160.0,504.0],[1088.0,504.0],[1088.0,716.0],[784.0,716.0],[784.0,420.0]]],"bosque":[[[733.5,308.0],[1005.03,308.0],[1128.01,438.21],[1191.99,377.79],[1042.97,220.0],[714.5,220.0],[468.0,331.62],[468.0,614.9],[329.26,714.0],[-4.0,714.0],[-4.0,806.0],[358.74,806.0],[526.74,686.0],[678.0,686.0],[678.0,1090.0],[770.0,1090.0],[770.0,686.0],[1078.45,686.0],[1204.66,837.45],[1275.34,778.55],[1121.55,594.0],[556.0,594.0],[556.0,388.38],[733.5,308.0]]],"pradaria":[[[456.0,932.0],[456.0,1020.0],[764.0,1020.0],[768.0,1016.0],[768.0,556.0],[1036.15,556.0],[1149.91,622.05],[1194.09,545.95],[1059.85,468.0],[768.0,468.0],[768.0,-4.0],[680.0,-4.0],[680.0,468.0],[-4.0,468.0],[-4.0,556.0],[680.0,556.0],[680.0,932.0],[456.0,932.0]]]};
for(const [id,polys] of Object.entries(trilhas2855))regioes[id].ambiente.estrada=(x,y)=>polys.some(poly=>dentroPoligono(x,y,poly));
