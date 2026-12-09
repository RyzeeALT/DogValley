# DogValley v0.24 — Polimento, vida e animação

## Novidades
- Pingo, Churros e Yuki: 48 frames de caminhada reconstruídos dos spritesheets aprovados, com paleta reduzida, fundo transparente e base fixa.
- 65 atlas de animações (5 tipos de cão × 13 estados, incluindo poses repetidas), mais 64 frames do jogador. Os atlas são carregados antecipadamente e as células são armazenadas em cache quando usadas.
- Estados: idle, corrida, sentar, dormir, farejar, cavar, dar a pata, sacudir, comer, felicidade, rolar, piscar e bocejar. A caminhada utiliza os sprites existentes; a distância efetivamente percorrida controla os passos. As poses adicionais são derivadas dos sprites, não desenhos totalmente novos.
- Novo comando Rolar no menu Meus cães. Mantém os requisitos de adoção, proximidade, energia e intervalo dos truques anteriores.
- Rotinas locais influenciadas por horário, chuva e personalidade; cães mais ativos passeiam e brincam mais, os tranquilos descansam mais. As rotinas não incluem trajetos longos nem interações físicas completas entre cães.
- Câmera com antecipação suave, partículas de carinho/recompensa, contador de moedas interpolado, sons sintetizados, transições de menu, fumaça, neblina leve, bandeiras da festa com vento, porta animada, água e respingos refinados. Música existente com variações de tonalidade por região.
- Os mapas, história, reformas e formatos de salvamento da v0.23.2 permanecem. A fonte pixel art global também.

## Executar
Extraia o ZIP completo e abra `index.html` em seu navegador. Se o navegador bloquear arquivos locais, use `python -m http.server 8000` na pasta e acesse `http://localhost:8000`. Exportar o save na versão anterior e importar no mesmo slot é recomendado caso o navegador trate cada pasta como origem diferente.

## Testes e limites
Todos os módulos passaram por `node --check`. O Chromium foi testado com recursos incorporados e armazenamento em memória: novo jogo, movimento, adoção preparada, rolar, pausa, salvamento e dez travessias correndo. A navegação local direta foi bloqueada pelo ambiente de testes. Desempenho, áudio e campanha integral precisam de verificação manual. As animações são uma primeira revisão; algumas ainda usam poses derivadas e os temas musicais não são gravações de instrumentos. Não foram criados mapas nem NPCs novos nesta versão.

## Histórico anterior
# DogValley v0.23.2 — Correções do mundo

## Executar
Extraia o ZIP inteiro e abra index.html em um navegador moderno. Também é possível usar `python -m http.server 8000` na pasta e abrir http://localhost:8000. Exporte seu save da v0.22 antes de atualizar; importe o JSON em um slot se a origem do navegador mudar. Não há dependências externas.

## Mundo
Cinco regiões externas de 1448 × 1086 pixels cada, ligadas pelas bordas das estradas, mais o interior da casa. Caminhe para leste na Vila Central para chegar ao Bairro das Patas; continue a leste para o Bosque dos Achados; siga ao sul para a Pradaria do Lago. Da pradaria, siga a oeste para o Campo do Sul e volte pela ponte à vila. Todas as conexões funcionam nos dois sentidos. A casa fica no centro do bairro, ao norte da estrada. Pressione E junto à porta. Os outros dois imóveis do bairro são decorativos.

## Moradia
Leia o caderno dentro da casa para iniciar a reforma. Recolha madeira no bosque e flores na pradaria; volte ao caderno para receber 40 moedas e liberar melhorias. Depois, aceite pedidos repetíveis (25 moedas, ou 35 após instalar a estante). A caminha (45), o tapete (65) e a estante (90) aparecem fisicamente em posições predefinidas. Descansar na cama avança o relógio até 08:00 e recupera energia dos cães; as melhorias ampliam os benefícios. O caderno controla a reforma e as compras. Não há editor livre de móveis nesta versão.

J abre o diário. A aba Moradia mostra os objetivos, regiões, conexões e melhorias, e permite acompanhar a reforma no HUD. A aba História permite voltar a acompanhar a Festa das Patas. O minimapa orienta saídas entre regiões. A campanha, os nove cães, os sprites aprovados, as missões, o Pet Shop e os salvamentos anteriores foram preservados. As regiões novas usam arte pixelada procedural e reutilizam árvores do mapa original.

## Controles
WASD/setas: andar; Shift: correr; E: interagir; J: diário; C: cães; I: mochila; Esc: pausa; F2: debug; F3: minimapa; F8: fotografia. T: horário; R: chuva; M: áudio. Os remapeamentos anteriores continuam válidos.

## Arte da v0.23.1
As novas regiões foram redesenhadas sobre a geometria anterior, com textura de solo e caminhos, casas com telhas, caixilhos e floreiras, vegetação diferenciada, móveis e lago. Os props são derivados de arte original e os móveis foram desenhados em pixel art na resolução nativa. A casa ganhou sofá e cômoda com colisões; as três melhorias compráveis e os materiais têm sprites próprios. Vila Central preserva o desenho original do Pet Shop, com retoques na madeira; Campo do Sul recebeu textura de terreno. O projeto não expande regiões nem redefine saves. Exporte um backup antes de substituir os arquivos.

## Validação da v0.23.1
Todos os scripts foram verificados com Node. No Chromium (página de teste com recursos locais incorporados e armazenamento em memória), foram renderizadas as seis regiões sem erros de JavaScript. Foram conferidos os dez sentidos de travessia usando posições preparadas, acessibilidade da porta/caderno/cama, colisões do sofá e da cômoda e aquisição das três melhorias. O acesso direto ao arquivo local foi bloqueado pelo ambiente de teste. Não houve percurso manual completo nem validação de desempenho, áudio ou persistência real em outro dispositivo.

## v0.23.2 — Correções de recortes, colisões e travessias
- Postes, bancos e placas do Bairro das Patas, Bosque e Pradaria foram recompostos com transparência real, mantendo o desenho original e reconstruindo o terreno ao redor. O Campo do Sul recebeu de volta a placa que havia desaparecido sob a estrada. O sprite dessa placa e sua interação foram posicionados ao sul da estrada, fora do caminho.
- As colisões dos objetos correspondem à base no chão, não à altura da lanterna ou do encosto. Os novos recortes também participam da ordenação de profundidade. Os pontos de levantar dos bancos do bairro não ficam mais dentro das cercas. As colisões das árvores são estáveis desde o início do carregamento.
- As saídas têm limiar seguro dentro dos limites de movimento. As chegadas usam a entrada correspondente, e não um teleporte para um spawn remoto. Os corredores próximos às saídas ficam livres de bloqueios pelos cães. Não há alteração nos dados do save.
- Testes em Chromium com recursos incorporados e armazenamento simulado: 180 combinações de direção, velocidade e posição (180/180); 10 travessias com o loop de movimento em execução (10/10), checagem de bases dos postes/placas e pontos de acesso aos bancos do bairro. Sintaxe JS verificada. A abertura local foi bloqueada pelo ambiente; ainda é necessário testar a exploração manual e o armazenamento real no dispositivo do jogador.
