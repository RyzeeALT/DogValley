# DogValley v0.18 — Ferramentas de exploração e imersão

Jogo de exploração em pixel art, em HTML, CSS e JavaScript. Sem dependências externas.
Abra `index.html` com todos os arquivos e a pasta `assets` no mesmo local. Para desenvolvimento, também é possível servir a pasta via servidor HTTP local.

## Controles
- WASD / setas: andar; Shift: correr; E: interagir.
- Esc: fechar uma interação, cancelar treino, levantar ou abrir pausa.
- I: mochila; J: diário; M: alternar som; T: avançar seis horas; R: alternar chuva.
- Botões na tela para pausa, mochila e movimento em dispositivos de toque.

## Salvamento
- Três slots independentes; o menu inicial permite criar, carregar e excluir (com confirmação).
- Autosave a cada 15 segundos de simulação e em compras, missões, mudanças de inventário e saída da página quando possível.
- Salvar manualmente no menu de pausa. Voltar ao início salva antes de sair.
- Guarda saldo, itens, missões, XP, região, posição segura, horário e clima básico.
- O progresso anterior é importado para o slot 1 se ainda não existirem slots e se a chave antiga estiver acessível na mesma origem do navegador. Arquivos locais ou endereços diferentes podem ter armazenamento diferente. Não é sincronizado com o GitHub ou a nuvem.
- A posição de descanso é restaurada em pé; uma rodada de treinamento em andamento não é retomada.
- Não apague os dados do navegador se quiser preservar o progresso.

## Configurações
Volume geral, música, efeitos, qualidade gráfica e relâmpagos visuais. As preferências são compartilhadas entre os slots. A pausa suspende a simulação e silencia o áudio. O modo desempenho reduz a resolução e limita a renderização a aproximadamente 30 FPS; os outros modos têm limite aproximado de 60 FPS, dependendo da máquina.

## Inventário e diálogos
Petiscos, kit e brinquedo de missão têm quantidades e descrições. É possível reservar petiscos ou permitir seu consumo automático na próxima entrega. O kit permanece ativo após a compra. Conversas com o lojista permitem abrir a loja; cães oferecem missões com opção de aceitar ou recusar.

## Organização
`interface.js` e `interface.css` cuidam dos menus, slots e preferências. `game.js` liga esses sistemas ao mundo. Os demais módulos e os dois mapas da v0.14 foram mantidos.

## Interface retrô
- Novo logo de madeira, molduras de pixel art, títulos desenhados em pixels e menus de pausa, mochila, opções, slots e loja.
- Navegação por setas nos botões e Enter para selecionar. Confirmações de exclusão/substituição usam o próprio menu.
- Os arquivos de arte da interface ficam em `assets/ui/`, e as letras desenhadas em `pixel-glyphs.js`. Sem fontes externas.
- As chaves de salvamento e configurações da v0.15 foram mantidas.

## Validação v0.16
Testes no Chromium em cópia offline com assets incorporados e armazenamento simulado: menus, pausa, configurações, slots, compras, mochila, missões, ponte, recarga de progresso, cancelamento de exclusão e tela móvel. Sem erros de JavaScript nesses testes.


## Novidades v0.17
- Diário (J, botão na tela ou menu de pausa): sete objetivos de tutorial, oito conquistas e três missões diárias. O tutorial é opcional e acompanha ações reais; conquistas e progresso são independentes por slot.
- Missões diárias: duas entregas (15 moedas), uma sessão de treinamento (10 moedas) e leitura de duas placas diferentes (8 moedas). Recompensas resgatadas manualmente, uma vez por dia e por slot. As mesmas tarefas são renovadas à meia-noite do relógio local do dispositivo, não pelo horário simulado do jogo. Não há servidor nem proteção contra alterações manuais do relógio ou dos arquivos.
- Configurações > Controles: selecione uma ação e pressione uma tecla. Esc, setas e atalhos de teste T/R permanecem fixos; teclas duplicadas são recusadas. Preferências compartilhadas entre slots, com restauração do padrão.
- Notificações em pixel art: tutorial, conquistas, compras, entregas, treinamento e recompensas. Avisos temporários, sem bloquear movimento.
- Exportar save no menu de pausa ou na seleção de slots. Importar JSON na seleção de slots, com validação de formato e confirmação de substituição. Backups contêm progresso do slot, não as configurações globais. Não são sincronizados automaticamente.
- Pet Shop: fechamento apenas pelo X ou Esc, sem o botão redundante “Voltar ao mapa”.
- Mesmas chaves de salvamento da v0.15/v0.16. As novas estatísticas são acrescentadas quando o slot é carregado; não se inventa histórico diário anterior à atualização.

## Validação v0.17
Sintaxe dos JavaScripts e testes automatizados no Chromium com assets incorporados e armazenamento simulado: pausa, configurações, remapeamento E para F, compras, remoção do botão duplicado, mochila, missões, ponte, diário, conquistas, resgate único, exportação e importação de backup, rejeição de arquivo inválido, recarga e tela móvel. O armazenamento real e o desempenho dependem do navegador do jogador.


## Novidades v0.18
- Minimapa da região, com posição do jogador (roxo), cães, ponte (azul), pontos de interesse (verde) e objetivo ativo (amarelo). F3 ou botão −/+ para ocultar/mostrar.
- Marcadores sobre cães próximos e sobre o objetivo ativo. Durante as entregas, o personagem se inclina e anima o brinquedo, com reação em pixels. A movimentação fica bloqueada durante os 650 ms da interação.
- Diário > Estatísticas: tempo simulado efetivamente jogado, distância total e de corrida em pixels do mundo, moedas ganhas e gastas, entregas e histórico de até 60 atividades. Os novos contadores começam nesta versão; os totais anteriores de missões são preservados.
- F2: painel de desenvolvimento, com FPS estimado, posição, horário, clima, entidades, caixas de colisão dos obstáculos e cães, avanço de seis horas, alternância de chuva e teleporte entre regiões. Sem alterar saldo ou conceder conquistas pelo teleporte. Esc fecha o painel.
- F8: modo fotografia. Oculta os HUDs e marcadores, mantém o mundo em movimento. Salvar foto exporta o canvas em PNG; Esc retorna ao jogo. Funciona com assets locais da mesma origem e em navegadores que permitam download de canvas.
- Backup local: cópia anterior válida de cada slot antes da gravação. Em caso de JSON ilegível ou slot inválido, tenta recuperar automaticamente a cópia disponível. Na seleção de slots, Recuperar backup troca a cópia anterior com a atual mediante confirmação. Excluir um slot elimina também sua cópia. Não é backup externo: se limpar o armazenamento do navegador, poderá perder ambos. Exporte JSON para guardar uma cópia fora do navegador.
- Reflexos de jogadores, cães e árvores recortados pela máscara das águas e das poças. Dependem de proximidade e da posição do objeto em relação à superfície; não são espelhos integrais do cenário. Desativados no modo Desempenho para reduzir custo.
- Grama reage à passagem do jogador nos pontos de vegetação animados. Sombras de nuvens durante o dia nos modos Equilibrado/Alta; passos sintetizados distintos na madeira, grama, terra e poças.
- Novos módulos `avancado.js`, `avancado.css` e `reflexos.js`. As duas regiões, a interface anterior e o sistema de adoção futuro permanecem como antes.

## Validação v0.18
Sintaxe de todos os arquivos JavaScript verificada com Node. Chromium em cópia offline com assets incorporados e armazenamento simulado: fluxo de menus, slots, compras, mochila, entrega com animação, ponte, diário, remapeamento, importação/exportação, resgate único, recuperação de JSON corrompido, minimapa, fotografia PNG, painel debug, teleporte, alternância de tempo/clima, qualidade alta, chuva e layout móvel. Sem erros de JavaScript nesses testes. Não foram feitas medições de desempenho ou avaliações auditivas em hardware real. O backup e o download podem variar conforme as permissões do navegador.

## v0.19 — Adoção e companheiros

- Converse com os quatro cães da Vila Central usando E (ou sua tecla configurada).
- Devolver um brinquedo rende +25 de amizade; carinho rende +10 com intervalo de 30 segundos de jogo. Com 50 pontos é possível adotar, desde que a missão desse cão não esteja ativa.
- C abre Meus cães (remapeável nas configurações). O primeiro adotado acompanha automaticamente; os demais ficam na vila. Aproxime-se de um cão adotado para selecioná-lo ou cuidar dele.
- Um companheiro por vez: caminha, corre, atravessa a ponte e senta durante o descanso no banco. Não bloqueia o jogador para evitar travamentos em passagens estreitas; continua respeitando obstáculos do cenário. Os cães comuns mantêm colisão.
- Necessidades do companheiro ativo evoluem apenas durante a simulação: energia, saciedade, higiene e felicidade. Dê petiscos da mochila (+35 de saciedade), brinque, higienize ou descanse. Nenhum cão morre ou foge por necessidades baixas.
- Na área de agilidade do Campo do Sul, o cão ativo substitui Max durante a sessão. Cada acerto vale 10 XP e 3 moedas; 50 XP por nível. Max mantém seu próprio progresso; os totais de treinamento continuam disponíveis para as conquistas. Sem companheiro, o treino original permanece disponível.
- Adoção, XP, necessidades e companheiro ativo são salvos por slot e exportados com o JSON. Saves da v0.18 iniciam os cães sem amizade/adoção; XP antigo de Max é preservado.
- Os mapas e os sprites existentes foram mantidos. As duas raças são Beagle e Husky; novos mapas, raças e personalização ficam para outras versões.

### Testes v0.19
Sintaxe JS e ZIP; testes automatizados em Chromium com recursos incorporados e armazenamento simulado: duas entregas, adoção, alimentação, carinho, caminhada, travessia nos dois sentidos, treino de três acertos, troca de companheiro, slots e validação de backup. Teste de lógica de contorno de obstáculo, requisito de amizade, XP independente e recuperação de energia. A persistência real no navegador, desempenho e todas as rotas possíveis ainda precisam de testes manuais.
