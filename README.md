# DogValley v0.21 — Vida Canina

Abra `index.html` em um navegador moderno ou execute um servidor local (`python -m http.server 8000` na pasta do jogo) e acesse `http://localhost:8000`. Não há dependências externas. Mantenha os arquivos na mesma estrutura.

Antes de atualizar, exporte seu save pela versão anterior. As chaves de armazenamento local foram preservadas. Os seis cães anteriores mantêm seus IDs. Os novos dados recebem valores padrão ao carregar saves antigos. Se mudar a origem do navegador, importe o JSON exportado.

## Novidades
- Tipografia original em pixels, derivada das letras existentes nos botões. O CSS inclui o recurso de tipografia do jogo; o Canvas usa a mesma família. O logo e as inscrições que fazem parte das imagens do cenário continuam sendo arte estática.
- Pingo (Corgi), Churros (Dachshund) e Yuki (Shiba Inu) vivem no Campo do Sul. Cada raça possui 16 frames de caminhada e dois de repouso. São nove cães adotáveis, além de Max no treinamento.
- Coleira vermelha (40 moedas), bandana azul (60) e laço rosa (50). Compra permanente, um acessório equipado por cão; cada modelo pode ser usado por vários cães. Acessórios aparecem durante as animações do mundo; os retratos dos menus permanecem sem acessórios.
- No menu Meus cães (C), escolha o companheiro ativo e use Farejar, Cavar, Sentar ou Dar a pata. Farejar e cavar requerem grama, consomem energia e geram moedas. Os comandos têm intervalo de 12 segundos e são cancelados ao mudar de região ou se afastar. Ações com poses e partículas procedurais, não spritesheets separados para todos os truques.
- Favorito: +1 amizade nas ações que aumentam amizade. Personalidades influenciam reações, passeios e bônus indicados na ficha. As tarefas pessoais são desbloqueadas após adoção; progresso automático, recompensa única de 20 moedas, 10 de amizade base e 15 XP. Não são missões narrativas com mapas separados.
- A bolinha possui animação de arremesso, rota segura e limite de duração para recuperar o controle se um obstáculo bloquear a busca.
- DogDex revela cães após interação e indica sua região. Adoção continua com 50 de amizade.

## Controles
WASD/setas: movimento · Shift: corrida · E: interação · C: cães · J: diário/DogDex · I: mochila · Esc: pausa. Os atalhos podem ser personalizados nas configurações.

## Organização
`caes-dados.js`: catálogo, IDs estáveis, raças, personalidades, bônus, tarefas e acessórios.
`companheiros.js`: estado persistente, amizade, navegação e progressão.
`vida-canina.js`: ações, partículas, poses e acessórios visuais.
`fonte-pixel.css`: tipografia incorporada e estilos globais.
`vida-canina.css`: estilos dos novos painéis.
`assets/dog_*.png` e `assets/dog_rest/`: frames e repouso.

## Validação
Sintaxe de todos os módulos conferida com Node.js. Testes no Chromium headless em cópia com assets incorporados e armazenamento simulado: abertura, compra de acessórios e bolinha, equipagem, favorito, sentar, dar a pata, farejar, cavar, busca da bolinha, missão pessoal com recompensa única, importação validada, passagem pela ponte, diálogo com Pingo, DogDex e menu em resolução móvel. O teste utiliza posições e progresso preparados para verificar cada função. Não foi executada uma campanha completa do início ao fim em hardware real. Os preços, recompensas, bônus e arte procedural poderão ser refinados com testes de jogabilidade.
