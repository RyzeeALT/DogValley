# v0.28.7 — Relógio e pesca no mundo

Veja `RELEASE-v0.28.7.md` para controles, novidades e detalhes de validação.

# v0.28.6 — Gameplay Expansion

Veja `RELEASE-v0.28.6.md` para os controles, mecânicas, migração de saves e validação.

# v0.27.7 — Polimento e Imersão

- Transição pixelada entre regiões com nome do destino; porta da casa animada por seis PNGs derivados da arte original, abertura/fechamento sem alteração de colisões.
- Equipamento e remoção com prévia real do cão e brilho no mundo; animação de coleta mantém o item visível nas mãos antes de guardá-lo.
- Sete retratos de moradores derivados dos sprites originais, com quadros de fala e piscada. As expressões são simples, não retratos desenhados do zero.
- Feedback de compra e recebimento de moedas em entregas/recompensas. O jogo ainda não possui comércio de revenda livre.
- Oito loops OGG originais sintetizados, com melodias distintas para abertura, seis regiões e casa; transição de volume e controle de áudio existente. Loops curtos de 17–28 segundos, não trilhas instrumentais longas.
- Passos diferenciados para madeira, grama, neve, terra e poças. Cursor em PNG, transição de abertura/fechamento de menus e tela de carregamento com progresso dos recursos essenciais.
- Nenhuma alteração de preços, geometria do mapa, IDs ou formato dos saves. Recursos em `assets/imersao/`, lógica em `imersao.js`, estilo em `imersao.css`.
- Testes Chromium com recursos incorporados e armazenamento simulado: novo jogo, entrada/saída de casa, coleta de pedra, compra de coleira, equipamento e diálogo. A navegação HTTP e file:// foi bloqueada pelo ambiente de teste. Não foi verificada a publicação no GitHub nem a qualidade auditiva em um dispositivo real.

# v0.27.6 — Interface clássica

- Interface implementada a partir da referência aprovada: moldura extraída da arte, placas de título e botões em pixel art, ícones de pausa extraídos da referência.
- Mochila com cinco categorias reais, grade de 28 espaços e detalhes do item abaixo. Apenas os itens adquiridos ocupam espaços; itens ainda não adquiridos não aparecem como se estivessem na mochila. Os espaços são visuais, sem novo limite de inventário.
- Ficha dos cães com lista lateral, retrato maior, barras coloridas, comandos e acessórios.
- Diário com abas ilustradas e capítulos à esquerda, objetivos à direita; todos os conteúdos anteriores preservados.
- Ajustes de layout para configurações, guarda-roupa, loja, diálogos, slots, início e telas menores. Mapa de papel mantido.
- Nenhuma alteração às regras, preços, IDs ou formato dos saves.

# v0.27.4 — Neve e correções visuais

- Corrigida a máscara sazonal em torno do Pet Shop; iluminação interna suavizada.
- Neve intermitente com acúmulo gradual em locais livres e persistência no save.
- Neve no pelo e partículas próprias ao sacudir; proteção contra precipitação em interiores.
- Acessórios menores, alinhados à cabeça e ao pescoço de cada raça e quadro, incluindo rolagem.

# v0.27.3 — Acessórios caninos

Acessórios em PNG por raça, direção e frame, compostos sobre o sprite real com máscara de transparência. Coleira, bandana e laço preservam a cor original e acompanham as animações, repouso e reflexos. Os IDs e saves foram mantidos.

# v0.27.2 — Itens e coleta

Novos sprites para coletáveis, consumíveis, coleira e bandana; kit com ícone próprio. Quatro variantes de vitória-régia e seleção de pontos na água. Animação de coleta com 16 quadros derivados do personagem, integrada ao atlas de figurino. Saves e regras de missões mantidos.

# v0.27.1 — Rio da Cachoeira

Rio redesenhado nas quatro estações para harmonizar com o sprite original da queda. Correnteza com 12 PNGs, pedras e espuma, margens nevadas no inverno. Árvore superior esquerda removida, incluindo a colisão do tronco. Geometria da ponte, saída e queda original preservada.

# DogValley v0.27 — As quatro estações

Base: DogValley-master (cachoeira, figurino, feira, histórias e sistemas anteriores preservados).

- Cachoeira redesenhada a partir do sprite aprovado, quatro quadros registrados com rochas estáveis; rio e ponte mantidos.
- Calendário de 28 dias por estação, 112 por ano; 20 minutos reais por dia, pausa interrompe relógio. Dormir avança para a manhã do próximo dia.
- As seis regiões externas têm fundos sazonais e árvores/plantas em PNG. Efeitos: pétalas, folhas de outono, neve, montinhos de neve. Casa e interior do Pet Shop mantidos.
- F2 → Próxima estação permite testar as quatro estações. O avanço pelo debug altera o calendário salvo, portanto use um slot de teste.
- Saves antigos começam no primeiro dia da primavera; exportação/importação preserva o dia atual.
- A água continua corrente no inverno; não há gelo atravessável. Festivais, campeonatos e cultivo sazonal não estão incluídos.

Execute `python -m http.server 8000` na pasta do projeto e acesse http://localhost:8000, ou abra index.html. Exporte seu save antes de atualizar.

# DogValley v0.26.4 — Correções de cenário

Postes externos padronizados, barracas novas, assentos e voos contínuos.

# DogValley v0.26.2 — Vale Vivo

Leia `RELEASE-v0.26.2.md` para as novidades, os controles e os limites dos testes.

# DogValley v0.26.1 — Correção do interior

- Removida a camada antiga de vegetação que sobrescrevia a casa.
- Móveis novos são sprites independentes, com sombras, ordenação por profundidade e colisões na base.
- Minimap e cena usam a mesma disposição; caminha, tapete e estante aparecem somente quando adquiridos, com colisão condicional nos móveis sólidos.
- Entrada, saída, cama e caderno têm áreas de acesso livres. Mantidos os saves da v0.26.
- Abra index.html ou sirva a pasta com python -m http.server 8000. Exporte o save antes de substituir os arquivos.

# DogValley v0.26 — Lar Aconchegante

Atualização focada em polimento visual, com destaque para o interior da casa do jogador.

## Novidades principais
- interior da casa totalmente retrabalhado com nova arte e móveis aconchegantes;
- layout interno reorganizado para ficar mais bonito e mais legível;
- colisões da casa ajustadas para combinar com os novos móveis;
- partículas sutis de poeira/luz dentro da casa para dar mais vida ao cenário;
- menu inicial atualizado para a nova versão.

## Estrutura
- `assets/maps/casa.png`: novo mapa interno da casa;
- `regioes.js`: colisões e pontos de luz da casa;
- `polimento.js`: partícula ambiente interna;
- `game.js`: chamada do novo efeito visual;

## Observação
A base usada aqui continua compatível com a v0.25.1, agora consolidada como v0.26.

# DogValley v0.25.1 — Correções dos NPCs e treinamento

- 96 frames recortados novamente com transparência original, sem apagar contornos escuros. Escala e base dos pés padronizadas; direções do treinador corrigidas.
- NPCs caminham por pontos locais com pausas, orientação pelo deslocamento real e verificação de obstáculos; param para conversar. Colisões limitadas aos pés, sem bloqueio nas saídas.
- Removida a colisão antiga da placa do Campo do Sul. Nova placa física de treinamento ao lado oeste do cercado; painel de XP aparece somente perto da estação ou durante treino.
- Saves e conteúdo anteriores preservados. Exporte o save antes de atualizar. Em implantação web, recarregue com Ctrl+F5 para evitar cache antigo.

# DogValley v0.25 — Vida na Vila

## Novidades
- Seis NPCs inéditos espalhados pelas regiões: Rosa (florista), Dra. Lila (veterinária), Theo (treinador), Mauro (carpinteiro), Íris (pesquisadora) e Seu Nilo (pescador).
- Integração direta dos sprites aprovados para os moradores: cada folha foi recortada em 16 frames, com fundo transparente e mapeamento para as quatro direções do jogo.
- Novo objetivo de pós-campanha no HUD: **Vida na vila**. Depois da Festa das Patas, o diário passa a sugerir conhecer os moradores do vale.
- Conversas contextuais com recompensas na primeira visita. Falar com todos os moradores concede um bônus extra e reforça a sensação de comunidade.
- Movimentação ambiente simples para os NPCs (pequeno vai-e-vem e animação de caminhada), deixando vila e regiões secundárias menos vazias.
- O restante da base da v0.24 foi preservado: nove cães, truques, moradia, regiões expandidas, clima, minimapa, diário e fonte pixel global.

## Executar
Extraia o ZIP completo e abra `index.html` em um navegador. Se preferir, rode `python -m http.server 8000` na pasta e abra `http://localhost:8000`.

## Testes e limites
Os scripts novos passaram por `node --check`. Esta versão foi preparada para manter compatibilidade com o save da v0.24. Ainda vale testar manualmente a exploração completa, o salvamento local do navegador e a distribuição exata dos NPCs no seu fluxo de jogo.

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

Validação v0.26.1: sintaxe de todos os JS; teste em Chromium com recursos incorporados e armazenamento simulado, 8 combinações das melhorias, acessibilidade dos três pontos de interação e travessia da porta nos dois sentidos. O navegador de teste bloqueou a navegação HTTP direta.


## Hotfix v0.26.3
- Unificação dos postes para um único sprite pixelado.
- Correção dos pássaros com novos sprites mais consistentes.
- Ajustes nos objetos extras do mundo para reduzir a mistura visual de estilos.

## História e direção visual

DogValley foi abandonada e agora seus moradores estão voltando para reconstruir a vila. As conversas, as bancas e os favores mostram esse retorno. A representação visual do abandono e da reforma fica para uma etapa futura.

O Guarda-roupa pode ser aberto no menu de pausa ou junto ao armário de casa. As escolhas de cabelo, roupa e calçado são independentes, têm prévia giratória e ficam salvas no slot ao selecionar Aplicar. Desenhe e revise interfaces, sprites e outros recursos visuais no estilo pixel art do jogo antes de integrá-los.

A trilha da Cachoeira do Vale sai pelo oeste da praça do Pet Shop. No mirante há um banco e, ao longo da margem, pedras de rio que podem ser guardadas como lembrança. As bancas do vale vendem itens próprios para usar no companheiro ativo pela Mochila.
