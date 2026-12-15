# v0.28.4.1 — Correção de inicialização

A validação das novas plantas era executada antes de game.js definir colisaoEstatica. Agora é executada uma única vez, depois de florestamento.iniciar e antes de estacoes.preparar. Atualização do cache dos dois scripts. Nenhuma alteração no formato do save.
