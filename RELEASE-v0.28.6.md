# DogValley v0.28.6 — Gameplay Expansion

Base: v0.28.5.5 Trilhas reconstruídas. A New Beginning não foi iniciada; a campanha antiga permanece disponível.

## Como jogar
Extraia o ZIP inteiro e abra index.html. Não mova o HTML para fora da pasta. WASD/setas, E interage, I mochila, J diário, C cães, Esc pausa/voltar. Se o navegador tratar a nova pasta como uma origem de armazenamento diferente, use o menu Pausa > Exportar save na versão antiga e Importe no slot da versão nova. Não apague a pasta antiga antes de confirmar a migração.

## Conteúdo
- Mochila: categorias Materiais e Peixes, vara permanente, seis novos itens, quantidades, ordenação por nome/quantidade e descarte confirmado dos novos consumíveis. Os slots são visuais e os itens de missão não podem ser descartados.
- Diário: seis missões opcionais simultâneas, rastreamento no HUD, resgate único, histórico de novas atividades e guia de atividades. Abra J para aceitar os pedidos.
- Treinamento: pista de agilidade original mantida; contagem de práticas de cinco comandos individuais e novas missões relacionadas ao treino.
- Adoção: regra existente de 50 de amizade e companheiro ativo mantida; acompanhamento de adoções no diário e nova missão/conquista. DogDex agora mostra cinco raças descobertas separadamente dos nove cães individuais.
- Pesca: no píer da Pradaria do Lago, aproxime-se da vara e pressione E. Kit inicial gratuito por slot (vara e três iscas). A isca custa 2 moedas; o minijogo tem janela de fisgada e barra de precisão. Truta, perca e carpa dourada (preços de revenda 8, 12 e 24). Venda no píer ou com Seu Nilo.
- Jardinagem: quatro canteiros juntos no gramado ao sul da rua do Bairro das Patas. E para interagir, semente por 3 moedas, rega em dois dias diferentes e colheita de duas cenouras no dia seguinte à segunda rega. Venda por 7 moedas cada ou presenteie moradores. A banca fica disponível na horta e com Rosa.
- Amizade: onze moradores, pontos diários de conversa (+5) e presente (+12 ou +18 para carpa dourada), níveis e novas falas. A opção Amizade está na conversa do NPC.
- Casa: caderno da casa > Decorar a casa. Vaso decorativo (35 moedas) em três posições predefinidas; tapete adquirido em três posições. Móveis estruturais não foram removidos e não há arrastar livre.
- Festivais: dia 14 de cada estação na praça da Vila Central; quatro nomes e itens de contribuição sazonais; uma recompensa de 30 moedas por participação. Primeira implementação baseada em entrega comunitária, não um evento de minijogos ou desfile de NPCs.
- Conquistas: seis novas conquistas, além das originais.

## Salvamento e compatibilidade
Estado adicional `expansion` por slot; saves antigos inicializam os novos campos sem apagar os existentes. Backup JSON mantém versão 1, incluindo os novos dados. Nenhum asset original foi substituído. Novos sprites pixelados em `assets/expansao/` e uso de vaso existente. Sem mudança de geometria dos mapas, apenas canteiros e marcadores de atividade sobre o cenário.

## Validação
- `node --check` dos JS modificados; `node tests/vida-vale.cjs`, `node tests/mapa-npcs.cjs`, `node tests/gameplay-expansion.cjs` passaram.
- Chromium: jogo real executado com recursos locais incorporados e armazenamento simulado, pois navegação HTTP/file:// foi bloqueada pelo ambiente. Capturas comparáveis em sete áreas antes/depois (primavera, dia 1, 10h, saldo 150, posição inicial regional), mais telas das novas atividades. Posições foram configuradas diretamente para acelerar os testes; não foi feita caminhada completa em todas as regiões.
- Fluxo de interface: aceitar duas missões, receber kit, lançar linha, pescar, comprar semente, plantar, regar em dois dias, colher, presentear, comprar e mover vaso, participar de festival, adotar, restaurar estado e validar exportação. Nenhum erro JS observado na rodada final. Teste do contador de comandos por chamada direta, não execução completa de todos os comandos ou todas as provas de agilidade. Não houve teste exaustivo de todas as estações, dispositivos, combinações de saves ou publicação. O jogo original pode ser testado no navegador local pelo usuário.
