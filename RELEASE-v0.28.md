# DogValley v0.28 — A Vida no Vale

Base: v0.27.11.1. Não altera a escala do protagonista, os sprites de corrida, o mapa base ou os preços anteriores.

- Rotinas de manhã, trabalho, pausa (não comerciantes), fim de expediente e recolhimento noturno. NPCs percorrem rotas locais e desviam de obstáculos; o recolhimento é simulado, sem interiores novos.
- Pet Shop: 08:00–20:00. Rosa e Mauro: 08:00–18:00; Theo: 09:00–18:00; Seu Nilo: 06:00–16:00. Compras bloqueadas fora do expediente. As bancas continuam com os produtos e missões anteriores.
- Conversas espontâneas entre moradores próximos, com falas alternadas.
- Cães livres correm e saltam durante brincadeiras autônomas, respeitando obstáculos e comandos existentes.
- Um achado diário com região e horário variáveis, recompensa em moedas e proteção contra coleta duplicada no save.
- Quadros de trabalho derivados dos sprites e itens existentes; sem novas lojas/interiores para os novos NPCs.
- Os 80 quadros dos cinco moradores novos foram extraídos por silhueta real (46–47 pixels de altura útil em canvas 40x50); retratos e histórias adicionados. As expressões dos novos retratos continuam estáticas.

Validação: sintaxe de todos os JS, testes de lógica no Node, horários, histórias dos novos moradores, progressão anterior, ciclo noite/manhã, recompensa e persistência do evento, posições iniciais nas colisões existentes. A execução completa no Chromium foi bloqueada pelo ambiente; a validação visual e funcional integral continua pendente.
