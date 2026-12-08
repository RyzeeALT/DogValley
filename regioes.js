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
    [385, 825, 130, 65],
    [925, 825, 130, 65],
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
    [84, 615, 94, 91],  // Placa de osso à esquerda
    [1024, 636, 88, 74], // Placa de pata à direita
    // Postes de luz: toda a estrutura visível, sem incluir o halo.
    [466, 588, 68, 120], // Praça, esquerda
    [916, 588, 70, 120], // Praça, direita
    [558, 872, 68, 118], // Ponte, esquerda
    [812, 872, 68, 118], // Ponte, direita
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
    [876, 468, 80, 74], // Placa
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
