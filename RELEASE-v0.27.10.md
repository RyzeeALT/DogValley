# DogValley v0.27.10 — Hotfix visual

Base: v0.27.9. Restaurados os sprites originais de caminhada e a lógica do figurino da v0.27.7, com o atlas reconstruído. A corrida utiliza 16 novos quadros com a cabeça original do jogador e as poses de corrida adaptadas à escala anterior. O avanço dos quadros é proporcional à distância percorrida, com a mesma fase ao pressionar e soltar Shift.

Os sete NPCs foram extraídos dos sprites aprovados pela silhueta real, com escala constante por personagem, pés alinhados e direções corrigidas. O lojista utiliza as mesmas dimensões de desenho dos demais moradores. Não foram alterados os mapas, os preços, as colisões, os controles ou os dados do save.

Validação: sintaxe JavaScript, carregamento de imagens, caminhada e corrida com teclas, seleção dos quatro quadros nas quatro direções, personalização de roupas e renderização de NPC no Chromium. Ambiente de teste com recursos incorporados e armazenamento simulado, pois o acesso HTTP e file:// foi bloqueado. A validação de toda a campanha e do jogo publicado ainda depende de teste local.
