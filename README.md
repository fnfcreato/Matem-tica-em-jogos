# Matemática em Jogos

Explore como a probabilidade aparece no UNO, como a busca ajuda a analisar jogadas no xadrez e como os giros mudam a posição das peças do cubo mágico.

Abra **index.html** em um navegador com JavaScript moderno. Os arquivos podem ficar em uma pasta local ou em um pendrive. O jogo carrega por `file://` e funciona offline. O primeiro clique ou toque habilita o áudio procedural.

Lume recebe a turma em uma caverna com três portas. Cada guardião propõe uma pergunta, apresenta um modelo visual e abre um laboratório. Na batalha (estilo Undertale), clique em **Atacar** e clique em um dos três resultados em até 5 segundos; quanto mais rápido, maior o dano. Depois o guardião ataca e você desvia com o coração preso ao mouse. Ao zerar os PV do guardião, você recebe o cartão de fórmulas e abre o próximo setor.

## Controles

| Ação | Comando |
| --- | --- |
| Mover o coração na arena | Mouse (ou o dedo na tela). O coração fica preso ao cursor dentro da moldura. |
| Acionar uma opção | Clique no botão. O primeiro clique também solicita tela cheia. |
| Inspecionar o cubo | Arraste no desenho para girar a câmera ou focalize-o com Tab e use as setas no modo história. Use os botões de face para transformar o estado. |
| Controlar uma animação | Na base do console, pause, avance um passo ou alterne entre 0,5×, 1×, 2× e 4×. |
| Ler o raciocínio | **Por quê?** abre a explicação do experimento corrente e suspende o relógio. Escape fecha o caderno. |
| Apresentar | Ative **Apresentação** no cabeçalho. Clique nas setas do console para percorrer as etapas. O botão de tela cheia fica ao lado de Som. |
| Conduzir a aula sem esquiva | Em apresentação, **Pular batalha** ou → no encontro leva ao cartão-resumo. |
| Jogar sem perder HP | Marque **Sem dano** para não levar dano na esquiva. |
| Encontrar o próximo clique | Leia a faixa dourada e siga a seta junto ao controle. Nos laboratórios, experimente a ação indicada e depois avance pelo botão destacado. |
| Ouvir ou silenciar | Abra **Som** no cabeçalho. Ajuste o volume, escolha **Testar som** para ouvir três notas ou **Silenciar** para desligar o áudio. O jogo lembra essas escolhas. |

O passo avança um giro do cubo que esteja na fila, um evento de busca, uma casa de arroz, uma carta da contagem, um lote de amostragem ou uma fração de segundo da esquiva. Os controles respondem também durante a pausa. Com a preferência de movimento reduzido, o relógio começa pausado e os diálogos aparecem inteiros.

## Roteiro para uma aula de 17 minutos

| Tempo | Proposta para a turma |
| --- | --- |
| 0–1 min | Apresente Lume e as três portas. Mostre **Por quê?**, pausa e passo. |
| 1–6 min · Cubo | Peça uma previsão sobre trocar dois cantos. Gire R, compare as paridades e desfaça. Rode o comutador e conte quantas peças voltam. Acelere o ciclo RU para observar o retorno. Reserve o último minuto para o desafio ou o cartão. |
| 6–11 min · Xadrez | Compare o arroz da última casa com a soma das anteriores. Dê passos na busca das rainhas e salte à próxima solução. Mude o início do passeio. Na árvore, altere a profundidade. No minimax, compare as duas ordens das folhas. |
| 11–16 min · Uno | Conte os grupos do baralho. Antes de trocar o sete por zero, peça uma previsão sobre o número de jogáveis. Compare lotes de uma e de duzentas mãos na simulação. Encerre com o desafio. |
| 16–17 min | Abra o arquivo final. Peça um exemplo de contagem exata, uma estimativa e um fato provado. Releia os cartões pelas abas. |

O tempo depende das previsões e da discussão. O professor pode pausar em qualquer experimento, revisitar setores concluídos ou percorrer a apresentação mais rapidamente.

## Matemática dos setores

### Cubo Mágico

Cada peça possui uma posição inteira em três eixos e um vetor normal para cada adesivo. Um giro altera as coordenadas e as normais de uma camada. A câmera só altera a projeção. R, L, U, D, F e B indicam as seis faces. O apóstrofo inverte o giro e o sufixo 2 indica meia-volta.

- Com os centros fixos, há **8! · 3⁷ · 12! · 2¹¹ ÷ 2 = 43.252.003.274.489.856.000** estados. Os fatoriais contam posições. A orientação do último canto e a da última aresta são determinadas pelas demais.
- Um quarto de volta faz um ciclo de quatro cantos e outro de quatro arestas. As duas paridades mudam juntas. Uma troca isolada em apenas um grupo viola essa condição, daí a divisão por dois.
- O laboratório executa **R U** até que as posições e as orientações de todas as peças coincidam com o início. O primeiro retorno ocorre após **105 pares**.
- O comutador **A B A′ B′**, com A = R e B = U, permite observar que desfazer os movimentos nessa ordem deixa parte das peças deslocada. O contador inclui a orientação ao decidir se uma peça voltou para casa.
- O **número de Deus é 20** na métrica em que um quarto de volta ou uma meia-volta de face conta como um movimento. É um fato provado sobre a solução ótima no pior caso. [Prova computacional e definição da métrica](https://www.cube20.org/)

### Xadrez

- **Arroz.** A casa n recebe 2ⁿ⁻¹ grãos. A soma das primeiras n casas vale 2ⁿ − 1. Para o tabuleiro completo, o resultado exato é **18.446.744.073.709.551.615**. Toque em uma casa para inspecionar seu termo e seu acumulado.
- **Oito rainhas.** O backtracking avança uma linha por vez, verifica colunas e diagonais e recua quando esgota as escolhas. A busca enumera **92 soluções**, contando rotações e reflexos. A animação percorre o registro de colocações, recuos e soluções completas.
- **Cavalo.** A heurística de Warnsdorff prefere o destino não visitado com menos saídas livres. Empates seguem uma ordem fixa. Da primeira casa, o percurso visita as 64 casas. O código informa quando um início leva a um beco sem saída.
- **Árvore.** Com ramificação média b e profundidade d em meios-lances, o modelo regular tem bᵈ caminhos de comprimento d. **35⁸⁰ ≈ 3,35 × 10¹²³**. O desenho mostra uma amostra dos primeiros níveis. Shannon estimou cerca de 10¹²⁰ usando aproximadamente mil possibilidades por par de meios-lances e quarenta pares. [Artigo de Claude Shannon, 1950](https://web.stanford.edu/class/sts145/Library/shannon1950.pdf)
- **Minimax.** MAX escolhe entre grupos em que MIN determina a resposta. Se a menor folha vista em um grupo já vale no máximo alfa, MAX tem uma alternativa pelo menos tão boa. A inversão das folhas permite comparar os nós visitados e cortados mantendo o ganho garantido.

### Uno

A atividade usa a composição clássica de **108 cartas**. Cada cor tem um zero, duas cópias de cada número de 1 a 9 e duas de cada ação colorida. São 4 × 25 cartas coloridas e 8 curingas, incluindo os quatro +4. As ilustrações das cartas foram desenhadas para este jogo.

- **Próxima compra.** Tire uma carta colorida da pilha e coloque-a na mesa. Para Vermelho 7, restam 24 vermelhas, 6 setes de outras cores e 8 curingas entre 107 cartas. A chance de jogar é **38/107 ≈ 35,5%**. Para Vermelho 0, apenas três zeros de outras cores permanecem.
- **Regra do +4.** O modelo considera todos os curingas jogáveis. A restrição do +4 no jogo de mesa depende de conhecer as outras cartas da mão. A demonstração recebe apenas a carta da mesa. A batalha usa a mesma regra da demonstração.
- **Mão inicial.** Antes de revelar uma carta na mesa, as 108 cartas estão disponíveis. Uma mão é um conjunto de sete cartas físicas. **C(108,7) = 27.883.218.168 ≈ 2,79 × 10¹⁰**. Duas cartas com o mesmo desenho continuam sendo objetos diferentes.
- **Pelo menos um curinga.** O complemento é uma mão de sete cartas coloridas. **1 − C(100,7)/C(108,7) ≈ 42,6%**.
- **Monte Carlo.** Um Fisher–Yates parcial escolhe sete cartas sem reposição. Cada novo ensaio parte do baralho completo. A curva verde mostra a frequência acumulada e a linha dourada, a probabilidade teórica. O gráfico preserva os últimos 120 lotes e a estatística utiliza todos os ensaios desde o reinício. A aproximação pode oscilar.

## Implementação e premissas

- **Execução local.** HTML, CSS e scripts clássicos com `defer`. O jogo desenha a caverna, os guardiões, as cartas e o letreiro com Canvas e SVG. WebAudio sintetiza a melodia, os blips e o som de conclusão.
- **Tempo.** Um único `requestAnimationFrame` distribui o delta, a pausa e o passo. O fundo de pedra é desenhado uma vez em um canvas auxiliar. A aba oculta suspende o avanço. O intervalo de um quadro é limitado para evitar saltos após uma interrupção.
- **Cálculo.** Fatoriais, combinações, estados do cubo e arroz usam `BigInt`. Percentuais e notação científica são arredondados somente para exibição, em pt-BR. O baralho, os estados do cubo, as soluções das rainhas e os contadores de poda alimentam os números do jogo.
- **Progresso.** O jogo salva a etapa, o setor, a aba do laboratório, o entendimento, as portas concluídas e as opções de áudio e dano. Ao recarregar, um experimento reinicia na sua aba e uma esquiva retorna ao menu do encontro. O acesso a `localStorage` é protegido. Navegadores que bloqueiam armazenamento local mantêm a jornada em memória durante a sessão. Manter a mesma pasta e o mesmo navegador ajuda a recuperar o progresso em `file://`.
- **Escala.** O palco lógico mede 640 × 480. A arte de cenário usa pixels maiores para manter o contorno legível. Diálogo, controles e painéis usam elementos HTML para permitir foco, toque e texto selecionável. O modo apresentação amplia os textos e libera espaço ao recolher o mapa.

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html`, `css/style.css` | Palco, controles, layout responsivo e diálogo modal. |
| `js/core.js`, `js/ui.js`, `js/audio.js` | Relógio, entrada, progresso, matemática comum, diálogo e som. |
| `js/art.js`, `js/lettering.js` | Caverna, ícones, personagem e alfabeto pixelado original. |
| `js/cube.js`, `js/chess.js`, `js/uno.js` | Modelos e laboratórios de cada setor. |
| `js/battle.js`, `js/story.js` | Arena, colisões, desafios, roteiro, apresentação e cartões. |

## Testes

Na pasta do projeto, use Node para verificar a matemática e as rodadas sem dano.

```sh
node tests/matematica.cjs
```

O teste cobre os seis giros e seus inversos, as paridades, o ciclo RU, as 92 soluções válidas, os saltos do cavalo de todas as casas iniciais, os grãos, a poda, a composição do baralho e as probabilidades. Uma semente fixa torna a verificação de Monte Carlo repetível.

Com Playwright e Chromium já disponíveis no ambiente de desenvolvimento, execute o percurso integrado.

```sh
node tests/jornada.cjs
```

O teste específico de som usa o mesmo navegador do Playwright. Ele mede o sinal WebAudio enviado à saída do jogo, verifica o silêncio e a alteração de volume e simula a retomada de um contexto suspenso.

```sh
node tests/som.cjs
```

Para usar o Edge instalado no Windows, execute estes comandos no PowerShell.

```powershell
$env:BROWSER_CHANNEL = 'msedge'
node tests/jornada.cjs
```

O teste abre o arquivo local em um perfil temporário e verifica o fluxo normal até o final, incluindo erro e acerto em um desafio, todas as demos, recarga durante um setor, botões de ajuda, pausa e passo, modo apresentação, tela cheia e toque. O relógio das esquivas é avançado pelo teste para encurtar a execução. O script falha se encontrar erro no console, exceção da página ou recurso que deixou de carregar.

