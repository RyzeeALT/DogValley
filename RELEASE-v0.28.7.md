# DogValley v0.28.7 — Relógio e pesca no mundo

Base: v0.28.6 Gameplay Expansion. Não inclui "A New Beginning".

## Jornada de pesca
- Vá ao píer da Pradaria do Lago e interaja com E. É necessário possuir vara e isca.
- Consulte o menu de pesca e selecione Lançar linha. Uma isca é consumida; a janela fecha.
- O herói fica de frente para a água e executa o movimento de arremesso (840 ms).
- A boia descreve um arco, aterrissa em água livre e ondula. A espera após o arremesso é aleatória, de 1,8 a 4,4 segundos.
- Após a fisgada, o desafio de tempo aparece. Acerte a área verde com E, Espaço ou Recolher em até 6,5 segundos.
- O recolhimento dura 850 ms; o peixe capturado aparece junto ao personagem, e o resultado permanece por 1,25 s.
- Esc ou Cancelar encerra a pescaria sem premiar; a isca utilizada não é devolvida. O jogador não se desloca durante o procedimento.
- As variantes de cabelo, roupa e calçado existentes são compostas sobre 17 poses de pesca. A linha, a boia e as ondulações são interpoladas pelo tempo do jogo.
- O limite de renderização acompanha Configurações: Desempenho (30 FPS), Equilibrada e Alta (60 FPS). FPS real depende do equipamento.

## HUD e pausa
- Relógio gráfico original no canto superior direito: mostrador com ponteiros de horas/minutos, horário digital do vale, clima, estação, dia e ano.
- O menu de pausa não contém mais Guarda-roupa, Mochila e Diário.
- A mochila e o diário continuam acessíveis por I e J ou nos atalhos normais. O guarda-roupa permanece no interior da casa.
- As demais mecânicas, preços e formato dos saves da v0.28.6 foram preservados.

## Instalação
Extraia o ZIP. Abra a pasta DogValley_v28_7 e inicie `python -m http.server 8000`; acesse http://localhost:8000. Exporte o save da versão anterior antes de substituir a pasta. Importe-o pelo menu inicial se necessário.

## Validação
- Sintaxe JavaScript e testes anteriores: gameplay-expansion, mapa-npcs, vida-vale.
- Renderização efetiva do Canvas do jogo (DOM simulado, sem navegador): as sete regiões, píer, lançamento, espera, fisgada, recolhimento, captura, cancelamento, a 30/60 FPS simulados e roupa personalizada.
- Verificação da ausência das três opções no HTML gerado do menu; calendário, clima e mostrador.
- Todos os 1.594 assets anteriores foram preservados byte a byte.
- O navegador não abriu no ambiente de testes. Não se trata de screenshots do navegador e não foi possível inspecionar pelo navegador o layout CSS, responsividade, som ou desempenho real. O arquivo de validação separado contém os PNGs do renderizador real e documentação do teste.
- O teste de renderização adicional usa Node.js e @napi-rs/canvas, exclusivamente para teste; não é dependência do jogo.
