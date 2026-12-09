// IDs fixos: nunca reordenar, para preservar os saves existentes.
const dogCatalog = [
 {name:'Biscoito',breed:'Beagle',personality:'Brincalhão',type:0,home:'vila',x:435,y:757,bonus:'Busca: +4 XP',task:'buscar',target:3,title:'Bola da amizade'},
 {name:'Luna',breed:'Husky',personality:'Curiosa',type:1,home:'vila',x:1000,y:750,bonus:'Farejar: +2 moedas',task:'farejar',target:2,title:'Nariz curioso'},
 {name:'Toby',breed:'Beagle',personality:'Carinhoso',type:0,home:'vila',x:245,y:745,bonus:'Carinho: +3 amizade',task:'carinho',target:3,title:'Um pouco de carinho'},
 {name:'Nina',breed:'Husky',personality:'Aventureira',type:1,home:'vila',x:1220,y:735,bonus:'Treino: +5 XP',task:'treino',target:2,title:'Campeã da pista'},
 {name:'Mel',breed:'Beagle',personality:'Doce',type:0,home:'vila',x:545,y:800,bonus:'Petisco: +10 saciedade',task:'comer',target:2,title:'Hora do lanche'},
 {name:'Rex',breed:'Husky',personality:'Protetor',type:1,home:'vila',x:1120,y:900,bonus:'Pata: +3 felicidade',task:'pata',target:3,title:'Pata de confiança'},
 {name:'Pingo',breed:'Corgi',personality:'Animado',type:2,home:'campoSul',x:590,y:490,bonus:'Busca: +3 amizade',task:'buscar',target:2,title:'Corra, Pingo!'},
 {name:'Churros',breed:'Dachshund',personality:'Farejador',type:3,home:'campoSul',x:220,y:510,bonus:'Cavar: +3 moedas',task:'cavar',target:3,title:'Tesouros escondidos'},
 {name:'Yuki',breed:'Shiba Inu',personality:'Independente',type:4,home:'campoSul',x:1150,y:560,bonus:'Sentar: +5 energia',task:'sentar',target:3,title:'Calma e confiança'}
];
const dogPortrait = i => `assets/dog_0_${dogCatalog[i].type*4}.png`;
const dogAccessories = [{id:'coleira',name:'Coleira vermelha',price:40},{id:'bandana',name:'Bandana azul',price:60},{id:'laco',name:'Laço rosa',price:50}];
