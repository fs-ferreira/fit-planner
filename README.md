# Fit Planner

Abra [index.html](index.html) no navegador. O Fit Planner funciona offline, sem instalação ou servidor. Se copiar o painel, leve também as pastas `assets/`, `js/` e `styles/` ao lado do HTML. Os treinos salvos ficam no armazenamento do navegador. Mudar o caminho do arquivo pode mudar o acesso a esses dados.

O Planner começa em branco. O treino ativo fica na memória da página e é descartado ao recarregar ou fechar a aba. Use **Salvar** para guardar o treino na biblioteca antes de sair.

## Página inicial

Escolha **Abrir Planner** para montar um treino ou **Demonstração** para conhecer as ferramentas. Em **Treino atual**, os cartões mostram o formato, a quantidade de estações e a duração das seções com exercícios. O tempo total soma essas seções, sem a preparação.

Ao abrir **Warmup** ou **WOD** com a sequência vazia, você verá **Sem treino ativo**. **Escolher treino salvo** carrega as duas seções e abre o cronômetro da seção escolhida. **Criar no Planner** abre a edição dessa seção e preserva a outra.

Clique na marca **Fit Planner** para voltar ao início. Se houver uma contagem em andamento, ela ficará pausada. Os cartões acompanham as alterações do Planner automaticamente.

## Perfis de tela

O Fit Planner e a demonstração usam os mesmos quatro perfis. A largura é a da janela em pixels CSS. O zoom do navegador e a escala do sistema influenciam essa medida.

| Perfil | Largura | Organização | Demonstração |
| --- | --- | --- | --- |
| Celular | Menos de 768 px | Catálogo acima da sequência, com as setas entre as listas | Cartão embaixo ou à direita com o celular na horizontal |
| Tablet | De 768 px até antes de 1024 px | Planner em duas colunas compactas e cronômetro acima da sequência | Faixa inferior com texto e controles lado a lado |
| PC e TV | De 1024 a 2560 px, inclusive | Planner em duas colunas e cronômetro ao lado da sequência | Cartão posicionado conforme a ação de cada passo |
| TV 4K | Acima de 2560 px | Painéis, texto e controles ampliados para leitura à distância | Cartão, indicador de progresso e cursor ampliados |

A partir de 768 px, cada tela ocupa a altura disponível da janela (100 vh, ajustada à área visível do navegador). O cabeçalho permanece visível. No Planner, o catálogo e a sequência rolam separadamente. No Warmup e no WOD, role a lista de exercícios com o mouse, o toque ou o teclado. O relógio e os nomes dos níveis permanecem visíveis, inclusive na sequência expandida. No EMOM e no Tabata, a lista acompanha a etapa ativa.

No celular, a página mantém a rolagem vertical. Ao redimensionar ou girar a tela, a demonstração repete o passo atual no novo layout.

## Configurações

Clique na engrenagem para abrir **Configurações**. Use os interruptores **Som** e **Tela cheia** ou abra **Aparência** para mudar o tema e a cor. Na tela cheia, a navegação fica oculta e a engrenagem permanece acessível no canto superior. Desligue **Tela cheia** ou pressione Esc para voltar.

No Warmup e no WOD, o interruptor **Cronômetro** ativa ou desativa o modo somente quadro. Com o cronômetro desligado, a tela mostra a sequência, a seção, o formato, o nome do treino e o tempo configurado. O tempo é fixo e a contagem em andamento fica pausada. O quadro funciona na tela normal e na tela cheia. Ligue o interruptor novamente para retomar os controles.

## Demonstração

Na primeira entrada no Planner, a demonstração começa automaticamente se você ainda não a viu. Um cartão explica cada passo e a área iluminada acompanha o cursor. O guia mostra como arrastar exercícios, configurar metas, cargas, séries e variações por nível, salvar um treino e iniciar o relógio. A simulação é silenciosa e usa uma cópia isolada da tela.

Cada animação se repete até você mudar de passo. Use **Avançar** e **Voltar** ou as setas **→** e **←**. No oitavo passo, escolha **Concluir** para fechar. Para sair a qualquer momento, escolha **Pular** ou pressione **Esc**.

Depois de pular ou concluir, use **Configurações → Demonstração** para rever o guia. Abrir a ajuda durante o treino pausa a contagem. Ao sair, você volta à mesma aba e pode usar **Continuar** para retomar. A preferência do guia fica em `hyrox-guide-v1`, separada dos treinos.

## Meus treinos

Cada treino reúne **Warmup e WOD**, com os formatos, tempos, níveis, exercícios, intervalos, metas e pesos de cada seção.

Para começar do zero, abra a pasta **Meus treinos** no Planner e escolha **Novo treino em branco**. O Warmup e o WOD começam sem exercícios nem intervalo, com os formatos e níveis iniciais. Se houver alterações pendentes ou progresso na sessão, confirme a substituição ou cancele. Você pode iniciar uma seção enquanto a outra estiver vazia. Para salvar na biblioteca, complete as duas sequências.

1. Monte o treino no **Planner**, clique em **Salvar**, dê um nome e confirme. Use nomes distintos para identificar os treinos.
2. Abra **Meus treinos** pelo botão de pasta. Clique na linha de um treino para carregá-lo no Planner, no Warmup e no WOD. Se houver alterações pendentes, escolha **Descartar e abrir** ou **Cancelar** para preservar o rascunho.
3. Faça as alterações e escolha **Salvar → Atualizar** para substituir o treino em edição. Escolha **Salvar como novo** para criar uma cópia com outro nome.
4. Na lista, use o lápis para renomear ou a lixeira para excluir. A exclusão pede confirmação e mantém o conteúdo aberto no Planner e nos cronômetros.

O botão de pasta mostra o nome do treino em edição. **Descartar** aparece quando há alterações pendentes e recupera a última versão aberta ou salva no Planner, no Warmup e no WOD. Os dados ficam neste navegador, sem sincronização entre dispositivos.

## Treino ativo

- Ao abrir um treino salvo, você permanece no Planner com os dois cronômetros prontos. Se já houver tempo ou cargas a preservar, confirme a troca ou cancele e escolha **Voltar à sessão** para retomá-la.
- O treino do **Planner** está sempre ativo, mesmo com alterações pendentes. **Salvar** guarda uma versão na biblioteca. Quando uma edição muda a execução de uma seção, o cronômetro e as cargas temporárias dessa seção são reiniciados. A outra seção mantém o progresso.
- No **Warmup** ou **WOD**, abra **Cargas** pelo botão de haltere. Ajuste os pesos de cada nível, incluindo o intervalo. As estações com divisão por gênero mostram duas linhas, ♂ e ♀. A unidade vale para a estação toda. Deixe um campo vazio para remover o peso. Na Ladder por peso, edite a progressão compartilhada das voltas.
- **Aplicar à sessão** confirma os pesos temporários. Para desfazer, escolha **Restaurar cargas originais** e confirme. **Cancelar** mantém as cargas anteriores. Se o relógio estava em andamento, ele fica pausado até você clicar em **Continuar**.

As cargas temporárias sobrevivem à troca de seções e ao reinício do cronômetro. Elas ficam apenas na memória e são descartadas ao substituir a seção ou recarregar a página. O Planner e a biblioteca mantêm as cargas de antes dos ajustes.

## Escolher o formato

No **Planner**, selecione **Warmup** ou **WOD** e clique no formato ao lado das abas, identificado pelo relógio e pelo lápis. Passe o mouse sobre cada formato ou use **Tab** para ler a descrição. Escolha um formato, ajuste os campos e clique em **Concluir**. Editar somente as metas de uma variação inativa preserva a contagem.

| Formato | Configuração e execução |
|---|---|
| AMRAP | Defina a duração e faça o máximo de voltas possível. |
| For Time | Complete a sequência uma vez dentro do limite e descanse pelo tempo restante. |
| EMOM | Escolha o total de minutos. Faça a etapa destacada no início de cada minuto e descanse até a próxima. A lista recomeça ao chegar ao fim. |
| Tabata | Oito ciclos de 20 s de esforço e 10 s de descanso. O painel alterna as etapas automaticamente e usa as cargas configuradas. As metas originais ficam salvas para os outros formatos. |
| Chipper | Percorra a sequência uma vez. Complete a meta de cada exercício antes de passar ao próximo. |
| RFT | Defina o número de voltas e um único limite de tempo para completar todas elas. |
| Ladder | Escolha repetições ou peso e informe a progressão, como `21-15-9` ou `2,5-5-7,5`. O painel exibe todos os valores juntos. Siga um por volta, da esquerda para a direita. A progressão vale para todos os níveis que usam a unidade escolhida. Para peso, ative a carga nesses exercícios. |
| Death By… | Defina o limite em minutos. A cada minuto, repita toda a sequência. A meta de cada exercício começa em 1 e sobe uma unidade por minuto. Se não conseguir completar, descanse até o fim. |

Em EMOM e Tabata, o exercício de intervalo ocupa uma etapa própria antes de cada exercício. Em listas longas no notebook, a tela acompanha a etapa destacada e mantém os nomes dos níveis no topo. Em Ladder e Death By…, o intervalo conserva a meta configurada.

O treino e o **Rest** usam o controle **Tempo em foco**. Selecione **Minutos** ou **Segundos** para mudar os atalhos abaixo do relógio. O campo destacado aceita digitação e as setas para cima e para baixo ajustam uma unidade por vez. Os atalhos à esquerda subtraem e os da direita somam **1, 2 ou 5 minutos** ou **5, 15 ou 30 segundos**. O campo **Voltas** mantém os botões **−** e **+**.

Os ajustes param entre **0 e 99 minutos** e entre **0 e 59 segundos**, sem alterar o outro campo. Com 2 minutos, **−5** leva a zero. Com 50 segundos, **+15** leva a 59. A duração total do treino precisa ser positiva.

### Treinar com ou sem níveis

O Warmup começa com uma única meta por exercício. Nesse caso, o Planner dispensa o nome do nível e a execução mostra **Meta** e, quando houver carga, **Peso**. O mesmo vale para o WOD se você deixar apenas um nível. Nomes antigos de níveis únicos ficam ocultos.

Para criar variações, abra o formato da seção e clique em **Adicionar nível**. O Planner sugere **Iniciante** e **Avançado**, os dois níveis iniciais do WOD. Cada novo nível copia os movimentos, as metas e as cargas do último. Depois, ajuste cada um de forma independente.

Com dois ou mais níveis, clique nos nomes ou na contagem ao lado de **Sequência** para editá-los diretamente. Use nomes diferentes. Ao remover um nível com o **×**, você mantém os dados dos que ficaram. Se restar apenas um, os campos de nome desaparecem. Use **Concluir** para atualizar o rascunho ou **Cancelar** para manter a configuração anterior.

Os nomes dos níveis são livres. Para treinos antigos com pares como **Masc Base** e **Fem Base**, o Planner oferece o agrupamento em **Níveis** quando todos os nomes formam pares. Se as metas diferirem, escolha quais manter para a seção. Os movimentos de cada par precisam coincidir antes de agrupar. Confira o rascunho antes de salvar. Cancelar mantém os níveis separados.

## Copiar a sequência entre Warmup e WOD

1. No Planner, use **Copiar sequência** ao lado do título **Sequência**.
2. Abra a outra seção do Planner e use **Colar sequência**. Se já houver exercícios, confirme a substituição ou cancele para manter a montagem atual.
3. Se a origem tiver vários níveis, escolha qual usar para cada nível do destino. Com um único nível de origem, todos os níveis recebem cópias independentes dos mesmos movimentos, metas e cargas.

A cópia inclui a ordem, as séries, as estações repetidas, o intervalo e as unidades. O destino mantém o formato, o tempo e os nomes dos níveis. Alterar a origem depois de copiar não altera a cópia. Use **Salvar** para guardar o resultado em Meus treinos.

## Escolher o movimento

Arraste o exercício para a sequência ou selecione a linha e use a seta central **Enviar**. Nos exercícios individuais, a estação entra com as metas iniciais. Nas famílias, escolha o movimento e confirme em **Adicionar**. O lápis permite rever essa configuração depois.

- Nas famílias simples, comece com o mesmo movimento para todos. Se houver dois ou mais níveis, ative **Variar movimento por nível** para escolher uma opção por coluna. Ao desligar, escolha qual movimento compartilhar se as opções forem diferentes.
- Cada nível lembra as metas e cargas que você usou em cada variação daquela estação. Por exemplo, configure 25 Double-Unders, troque para Single-Under e volte para Double-Under. A meta volta a 25.
- Com um único nível, a coluna **Peso** só aparece quando alguma estação ou o intervalo tem carga. O botão **Cargas** continua disponível para ajustar os pesos durante a sessão. Sem carga, as metas ficam alinhadas em uma única coluna.
- A estação que se repete antes de cada exercício aparece em destaque, com o ícone de repetição ao lado do nome. No Planner, a descrição da regra continua visível.
- Com vários níveis, uma meta de mesmo valor e unidade em todos eles aparece uma só vez. Se o movimento ou a carga variar, a meta fica junto ao nome do exercício e as diferenças aparecem nas colunas dos níveis. Se apenas alguns níveis tiverem metas iguais, cada coluna mantém a sua.
- Quando o movimento, a meta e a carga são comuns, um resumo entre dois traços horizontais vale para todos os níveis. Por exemplo, três níveis com 12 repetições e 10 kg mostram **12 rep. 10 kg** uma vez.
- Quando os pesos masculino e feminino diferem, os símbolos ♂ e ♀ identificam as duas linhas. Se forem iguais em todos os níveis, basta uma linha de peso. Um traço no lugar do peso indica ausência de carga. Essa apresentação preserva a configuração do treino.

| Família | Movimentos |
| --- | --- |
| Jump Rope | Single-Under, Double-Under |
| Push-Up | Knee Push-Up, Push-Up, Pike Push-Up, Hand-Release Push-Up |
| Pull-Up | Pull-Up, Chest-to-Bar Pull-Up |
| Burpee | No-Jump Burpee, Burpee |
| Muscle-Up | Bar Muscle-Up, Ring Muscle-Up |
| Dip | Parallel Bar Dip, Ring Dip |
| Toes-to-Bar | Knees-to-Elbows, Toes-to-Bar |
| Box Jump | Box Step-Up, Box Jump |
| Deadlift | Deadlift, Dumbbell Deadlift |
| Thruster | Thruster, Dumbbell Thruster |
| Lunge | Reverse Lunge, Walking Lunge, Jumping Lunge, Dumbbell Front-Rack Lunge |
| Squat | Air Squat, Jumping Squat, Front Squat, Back Squat |
| Plank Hold | Plank Hold, Side Plank |
| Dynamic Plank | Plank Shoulder Tap, Plank Up-Down |
| V-Up | V-Up, Tuck-Up |
| Jumping Jack | Jumping Jack, Standing Jumping Jack |
| Clean e Snatch | Cada família combina quatro saídas e três recepções com barra. |

### Clean e Snatch

Cada estação de Clean ou Snatch com barra tem uma única variação. Com vários níveis, a **Meta comum** vale para todos e só os pesos variam por nível. Para usar outra variação no mesmo treino, adicione outra estação. Ao voltar a uma variação, você recupera a meta e as cargas individuais.

Se um treino antigo tiver variações ou quantidades diferentes na mesma estação, o Planner sugere o movimento e a meta do primeiro nível e mostra os valores anteriores para revisão antes de salvar ou iniciar o cronômetro. Uma carga de outro movimento fica na memória da variação original.

Em **Saída**, escolha Floor (chão), Low Hang (abaixo dos joelhos), Hang (meio da coxa) ou High Hang (quadril). Em **Recepção**, escolha Muscle, Power ou Squat. O nome omite Floor e Squat. Por exemplo, Floor com Squat aparece como Clean e Hang com Power aparece como Hang Power Clean.

As 24 configurações resultam da combinação das [posições de saída](https://library.crossfit.com/premium/pdf/56_07_Snatch_to_Clean.pdf#page=4) e [recepções descritas pelo CrossFit](https://www.crossfit.com/cf-seminars/SMERefs/Competitor/CrossFitCompetitorsTrainingGuide.pdf#page=30). Consulte também as [alturas de suspensão](https://www.catalystathletics.com/video/1573/Snatch-Clean-Hang-Positions/), o [Hang Muscle Clean](https://www.catalystathletics.com/exercise/664/Hang-Muscle-Clean/) e o [Hang Muscle Snatch](https://catalystathletics.com/exercise/465/Hang-Muscle-Snatch/). Os nomes seguem a convenção do Planner. Dumbbell Snatch, Medicine Ball Clean e Clean and Jerk continuam individuais.

## Configurar as metas

1. No **Planner**, escolha **Warmup** ou **WOD**.
2. Em **Sequência**, o resumo mostra as metas na ordem dos níveis, por exemplo **30 / 20 rep.**. Clean e Snatch mostram a meta comum uma vez. Clique no resumo com o lápis para ver e editar movimentos, metas e pesos. O intervalo em destaque também permite edição.
3. Em **Contar por**, escolha segundos, metros, calorias ou repetições uma vez por estação, para todos os níveis e variações. Preencha a meta de cada nível. Use números inteiros positivos para repetições.
4. Ative **Peso** e escolha **kg**, **lbs** ou **%** para todos os níveis. O percentual indica a fração da carga máxima da pessoa no exercício. Digite **75** para exibir **75%**. Aceita-se vírgula ou ponto decimal. Deixe o campo vazio para indicar ausência de carga. Desativar o peso e concluir remove as cargas dos movimentos ativos da estação.
5. Trocar a unidade preserva os números digitados. Se um plano antigo misturar unidades, confira os valores anteriores no editor e escolha a unidade comum antes de iniciar o cronômetro.
6. Use **Concluir** para atualizar o rascunho do exercício e **Salvar** para guardar as duas seções em Meus treinos. **Cancelar** fecha a edição atual. **Descartar** cancela as alterações pendentes das duas seções.

**Variar peso por gênero** é opcional em cada estação, inclusive no intervalo. Por padrão, cada nível tem um peso. Ao ativar, o peso atual é copiado para as linhas ♂ (masculino) e ♀ (feminino). O movimento e a meta continuam os mesmos para ambos. Ao desligar com valores diferentes, escolha qual linha de pesos manter.

Por exemplo, configure Bent-Over Row com **25 s e 2,5 kg** no Warmup. No WOD, um nível chamado **Base** pode ter **8 repetições** com **12 kg** na linha ♂ e **8 kg** na linha ♀.

## Montar a sequência

### Descanso

Em **Todos**, sem filtro de categoria, busque **Rest**, **descanso** ou **pausa**. Arraste **Rest** para a posição desejada. A ampulheta identifica o descanso. Sem duração, o Planner mostra um traço e a execução mostra apenas **Rest**.

Use o lápis para ajustar **Minutos** e **Segundos** separadamente. Os segundos aceitam vírgula ou ponto decimal. Uma pausa de 1 minuto e 30 segundos aparece como **01:30**. Treinos antigos com **1,5 min** ou **90 s** abrem com esses mesmos valores nos dois campos. Para remover a duração, use **Limpar** ou deixe os dois campos zerados ou vazios. Confirme em **Concluir**.

Para repetir o descanso, use **Entre exercícios**. **Séries seguidas** fica desabilitado para Rest. Use **Duplicar** para criar outra pausa com duração independente. Cada pausa vale para todos os níveis, não soma pontos e não tem carga ou variações. O descanso faz parte do tempo total. EMOM e Tabata mantêm a duração fixa de suas etapas.

### Exercícios e ordem

- Escolha **Todos**, **CrossFit** ou **HYROX**. Combine a modalidade com uma categoria e uma busca por nome ou equipamento. Experimente `corrida`, `pular corda`, `barra`, `argolas` ou `kettlebell`.
- Busque `sem equipamento`, `sem equipamentos`, `peso corporal` ou `calistenia` para encontrar os 32 movimentos que dispensam acessórios. A busca combina os termos de cada variação. Com **Core** ativo, `pranchas com toque no ombro` encontra Plank Shoulder Tap na família Dynamic Plank.
- Use o **×** ou pressione **Esc** na busca para apagar o texto e manter os filtros. Clique novamente na categoria ativa para desmarcá-la e em **Todos** para ver as duas modalidades.
- O número ao lado de cada item indica quantas vezes ele aparece na seção, incluindo o intervalo uma vez. Um clique no nome apenas seleciona ou desmarca a linha.
- Arraste um exercício do catálogo até a **Sequência**. A linha colorida indica a posição de entrada. Solte no início, entre duas estações ou no fim. Para reordenar, arraste a estação dentro da sequência.
- A **Sequência** tem altura fixa e rolagem própria. O título e o intervalo ficam visíveis enquanto você percorre os exercícios. Ao arrastar, aproxime o ponteiro da borda superior ou inferior da lista para rolar até outra posição.
- Em telas de toque, arraste pelo puxador de seis pontos. Para rolar a página entre as listas, aproxime o ponteiro da borda da janela. Soltar fora das listas ou pressionar **Esc** cancela o arraste.
- Para usar os botões centrais, selecione uma linha. **Enviar** acrescenta o exercício ao fim da sequência. **Devolver** o retira. As outras duas setas sobem ou descem a estação selecionada uma posição.
- Pelo teclado, use **Tab** para focar o exercício e **Enter** ou **Espaço** para selecioná-lo. Com a linha em foco, **Alt + →** envia, **Alt + ←** devolve e **Alt + ↑** ou **Alt + ↓** reordena.
- **Duplicar** cria uma cópia independente com a memória das variações. A cópia entra abaixo da estação original. Duplicar o intervalo insere a cópia no início da sequência.
- Para remover uma estação, arraste-a de volta ao catálogo ou selecione-a e use **Devolver**. **Desfazer** recupera a última remoção de cada seção no rascunho, sem perder edições posteriores. Adicionar pelo catálogo começa uma nova estação. O histórico de remoções termina ao descartar, abrir outro treino para edição ou recarregar a página.
- No botão de repetição, escolha **Séries seguidas** e informe de 1 a 999 séries. A quantidade vale para todos os níveis da estação. **2 × 3 rep.** com **80%** significa duas séries de três repetições, ambas com 80%. Uma série é o padrão e omite o multiplicador. Para mudar a carga entre séries, use **Duplicar**.
- **Entre exercícios** coloca a estação no intervalo. Ela aparece uma vez antes de cada bloco, inclusive o primeiro. Em EMOM e Tabata, cada série ocupa uma etapa consecutiva e a duração total continua a mesma. O intervalo entra apenas antes da primeira série do bloco.
- Ao trocar o intervalo, o anterior ocupa o lugar do exercício escolhido. O ícone de repetição riscado devolve o intervalo à sequência com a quantidade de séries que tinha antes. Arrastá-lo ao catálogo ou usar **Devolver** o retira da montagem. Mantenha pelo menos um exercício além do intervalo.
- O ponto na aba Planner indica alterações pendentes. Se a gravação na biblioteca falhar, o rascunho continua ativo até você recarregar ou fechar a página.

## Catálogo e metas iniciais

O Planner reúne 101 movimentos em 18 famílias e 39 exercícios individuais. Com **Rest**, o catálogo tem 58 entradas. O filtro **CrossFit** reúne 97 movimentos, incluindo adaptações de WODs. O filtro **HYROX** mostra Running e as oito estações na ordem da prova. Running, SkiErg, Rowing, Farmer’s Carry e Wall Ball aparecem nos dois filtros.

As metas são sugestões editáveis para Warmup e WOD. As cargas começam em branco. As referências do catálogo são a [prova HYROX](https://hyrox.com/the-fitness-race/), a [biblioteca de movimentos do CrossFit](https://www.crossfit.com/crossfit-movements) e treinos publicados, incluindo [bicicleta ergométrica](https://www.crossfit.com/240313), [SkiErg](https://www.crossfit.com/231117), [Reverse Lunge](https://www.crossfit.com/231229), [Bent-Over Row](https://games.crossfit.com/workouts/open/2026/2?division=12&scaled=2) e [variações de Burpee](https://www.crossfit.com/workout/2025).

Os movimentos sem equipamento incluem opções dos [treinos de viagem do CrossFit](https://www.crossfit.com/essentials/travel-workouts-stay-fit-this-summer), do [plano de preparação para Murph](https://www.crossfit.com/murph-workout-training-plan), do [guia de ginástica](https://assets.crossfit.com/pdfs/seminars/SMERefs/Gymnastics/GymnasticsCourse_SeminarGuide.pdf#page=16) e dos treinos de [dezembro de 2025](https://www.crossfit.com/workout/2025/12) e [junho de 2026](https://www.crossfit.com/workout/2026/06). As pranchas estáticas começam em segundos e as dinâmicas em repetições. Cada família compartilha a unidade entre os níveis.

| Exercício | Modalidade | Categorias | Warmup | WOD · Iniciante / Avançado |
|---|---|---|---:|---:|
| Stationary Bike | CrossFit | Lower Body, Cardio | 20 s | 4 / 7 cal |
| Running | CrossFit / HYROX | Lower Body, Cardio | 100 m | 200 / 400 m |
| Single-Under | CrossFit | Lower Body, Cardio | 15 rep. | 30 / 60 rep. |
| SkiErg | CrossFit / HYROX | Upper Body, Full Body, Cardio | 50 m | 150 / 250 m |
| Sled Push | HYROX | Lower Body, Upper Body, Full Body | 5 m | 10 / 20 m |
| Sled Pull | HYROX | Lower Body, Upper Body, Full Body | 5 m | 10 / 20 m |
| Burpee Broad Jump | HYROX | Lower Body, Upper Body, Full Body, Cardio | 2 m | 5 / 10 m |
| Rowing | CrossFit / HYROX | Lower Body, Upper Body, Full Body, Cardio | 50 m | 150 / 250 m |
| Farmer’s Carry | CrossFit / HYROX | Lower Body, Full Body | 10 m | 20 / 40 m |
| Sandbag Lunge | HYROX | Lower Body, Full Body | 5 m | 10 / 20 m |
| Wall Ball | CrossFit / HYROX | Lower Body, Upper Body, Full Body | 4 rep. | 8 / 12 rep. |
| Air Bike | CrossFit | Lower Body, Upper Body, Cardio | 15 s | 5 / 10 cal |
| Shuttle Run | CrossFit | Lower Body, Cardio | 20 m | 60 / 100 m |
| Double-Under | CrossFit | Lower Body, Cardio | 5 rep. | 10 / 20 rep. |
| Reverse Lunge | CrossFit | Lower Body | 4 rep. | 8 / 12 rep. |
| Air Squat | CrossFit | Lower Body | 6 rep. | 12 / 18 rep. |
| Front Squat | CrossFit | Lower Body | 4 rep. | 6 / 10 rep. |
| Back Squat | CrossFit | Lower Body | 4 rep. | 6 / 10 rep. |
| Walking Lunge | CrossFit | Lower Body | 6 rep. | 10 / 16 rep. |
| Box Step-Up | CrossFit | Lower Body | 4 rep. | 10 / 16 rep. |
| Box Jump | CrossFit | Lower Body, Cardio | 3 rep. | 6 / 10 rep. |
| Deadlift | CrossFit | Lower Body, Full Body | 4 rep. | 6 / 10 rep. |
| Bent-Over Row | CrossFit | Upper Body | 4 rep. | 8 / 12 rep. |
| Pull-Up | CrossFit | Upper Body | 2 rep. | 4 / 8 rep. |
| Ring Row | CrossFit | Upper Body | 4 rep. | 8 / 12 rep. |
| Push-Up | CrossFit | Upper Body | 4 rep. | 8 / 12 rep. |
| Knee Push-Up | CrossFit | Upper Body | 4 rep. | 8 / 12 rep. |
| Bench Press | CrossFit | Upper Body | 4 rep. | 8 / 12 rep. |
| Strict Press | CrossFit | Upper Body | 4 rep. | 8 / 12 rep. |
| Push Press | CrossFit | Lower Body, Upper Body, Full Body | 4 rep. | 8 / 12 rep. |
| Parallel Bar Dip | CrossFit | Upper Body | 3 rep. | 6 / 10 rep. |
| No-Jump Burpee | CrossFit | Full Body, Cardio | 2 rep. | 4 / 6 rep. |
| Burpee | CrossFit | Lower Body, Upper Body, Full Body, Cardio | 2 rep. | 5 / 8 rep. |
| Thruster | CrossFit | Lower Body, Upper Body, Full Body | 4 rep. | 6 / 10 rep. |
| Kettlebell Swing | CrossFit | Lower Body, Full Body | 5 rep. | 10 / 15 rep. |
| Dumbbell Snatch | CrossFit | Lower Body, Upper Body, Full Body | 4 rep. | 8 / 12 rep. |
| Power Clean | CrossFit | Lower Body, Upper Body, Full Body | 3 rep. | 5 rep. para todos |
| Medicine Ball Slam | CrossFit | Full Body, Cardio | 4 rep. | 8 / 12 rep. |
| Burpee Box Jump-Over | CrossFit | Lower Body, Upper Body, Full Body, Cardio | 2 rep. | 4 / 8 rep. |
| Overhead Squat | CrossFit | Lower Body, Upper Body, Full Body | 3 rep. | 6 / 10 rep. |
| Pistol Squat | CrossFit | Lower Body | 2 rep. | 4 / 8 rep. |
| Dumbbell Front-Rack Lunge | CrossFit | Lower Body, Full Body | 4 rep. | 8 / 12 rep. |
| Dumbbell Deadlift | CrossFit | Lower Body, Full Body | 4 rep. | 8 / 12 rep. |
| Sumo Deadlift High Pull | CrossFit | Lower Body, Upper Body, Full Body | 3 rep. | 6 / 10 rep. |
| Toes-to-Bar | CrossFit | Upper Body, Core, Full Body | 2 rep. | 5 / 10 rep. |
| Chest-to-Bar Pull-Up | CrossFit | Upper Body | 2 rep. | 4 / 8 rep. |
| Rope Climb | CrossFit | Upper Body, Full Body | 1 rep. | 1 / 2 rep. |
| Bar Muscle-Up | CrossFit | Upper Body, Full Body | 1 rep. | 2 / 4 rep. |
| Ring Muscle-Up | CrossFit | Upper Body, Full Body | 1 rep. | 2 / 4 rep. |
| Knees-to-Elbows | CrossFit | Upper Body, Core, Full Body | 3 rep. | 6 / 10 rep. |
| Handstand Push-Up | CrossFit | Upper Body, Full Body | 1 rep. | 3 / 6 rep. |
| Wall Walk | CrossFit | Upper Body, Full Body | 1 rep. | 2 / 4 rep. |
| Ring Dip | CrossFit | Upper Body | 2 rep. | 4 / 8 rep. |
| Push Jerk | CrossFit | Lower Body, Upper Body, Full Body | 3 rep. | 5 / 8 rep. |
| Clean and Jerk | CrossFit | Lower Body, Upper Body, Full Body | 2 rep. | 4 / 6 rep. |
| Power Snatch | CrossFit | Lower Body, Upper Body, Full Body | 2 rep. | 4 rep. para todos |
| Hang Power Clean | CrossFit | Lower Body, Upper Body, Full Body | 3 rep. | 6 rep. para todos |
| Dumbbell Thruster | CrossFit | Lower Body, Upper Body, Full Body | 3 rep. | 6 / 10 rep. |
| Medicine Ball Clean | CrossFit | Lower Body, Upper Body, Full Body | 4 rep. | 8 / 12 rep. |
| Handstand Walk | CrossFit | Upper Body, Full Body | 2 m | 5 / 10 m |
| Plank Hold | CrossFit | Core | 15 s | 20 / 40 s |
| Side Plank | CrossFit | Core | 10 s | 15 / 30 s |
| Plank Shoulder Tap | CrossFit | Upper Body, Core | 6 rep. | 12 / 20 rep. |
| Plank Up-Down | CrossFit | Upper Body, Core | 4 rep. | 6 / 10 rep. |
| Sit-Up | CrossFit | Core | 5 rep. | 10 / 15 rep. |
| V-Up | CrossFit | Core | 3 rep. | 6 / 12 rep. |
| Tuck-Up | CrossFit | Core | 4 rep. | 8 / 12 rep. |
| Hollow Hold | CrossFit | Core | 10 s | 20 / 30 s |
| Hollow Rock | CrossFit | Core | 5 rep. | 10 / 15 rep. |
| Arch Hold | CrossFit | Core | 10 s | 20 / 30 s |
| Dead Bug | CrossFit | Core | 6 rep. | 10 / 16 rep. |
| Mountain Climber | CrossFit | Core, Cardio | 10 rep. | 20 / 30 rep. |
| Jumping Squat | CrossFit | Lower Body, Cardio | 4 rep. | 8 / 12 rep. |
| Jumping Lunge | CrossFit | Lower Body, Cardio | 4 rep. | 8 / 12 rep. |
| Glute Bridge | CrossFit | Lower Body | 6 rep. | 12 / 20 rep. |
| Broad Jump | CrossFit | Lower Body, Cardio | 3 rep. | 5 / 8 rep. |
| Pike Push-Up | CrossFit | Upper Body | 2 rep. | 4 / 8 rep. |
| Hand-Release Push-Up | CrossFit | Upper Body | 3 rep. | 6 / 10 rep. |
| Jumping Jack | CrossFit | Lower Body, Cardio | 10 rep. | 20 / 30 rep. |
| Standing Jumping Jack | CrossFit | Lower Body, Cardio | 8 rep. | 16 / 24 rep. |

As outras 21 combinações de barra usam como sugestão as metas de Power Clean (3 no Warmup e 5 no WOD) ou Power Snatch (2 e 4). Hang Power Clean mantém 3 e 6. São valores iniciais editáveis do aplicativo.

**Upper Body** reúne puxadas e empurradas. Air Bike, Bar Muscle-Up, Ring Muscle-Up e Clean and Jerk contam uma vez cada nessa categoria.

**Core** inclui os movimentos em que sustentar ou movimentar o tronco é um dos objetivos principais. Toes-to-Bar e Knees-to-Elbows também pontuam em Core. A estabilização auxiliar no Air Squat não gera ponto nessa categoria.

Cada segmento preenchido representa uma estação que trabalha aquela categoria. Quando os níveis têm distribuições diferentes, os valores e as barras aparecem por nível, na ordem indicada acima dos indicadores. Estações repetidas contam separadamente. Um exercício pode contribuir para várias categorias. O intervalo conta uma vez, independentemente da frequência. Os pesos e as metas não alteram a pontuação.

Faça No-Jump Burpee sem flexão no Warmup e no WOD. Ao contar repetições de Reverse Lunge, cada passo para trás vale uma repetição.

## Usar o cronômetro

Os padrões editáveis são **Warmup** em RFT com duas voltas em até oito minutos e **WOD** em AMRAP de 20 minutos.

Com intervalo, faça o exercício destacado antes de cada item. Por exemplo, ao usar Stationary Bike como intervalo, pedale antes de cada exercício. Cada meta vale por trecho. Some a meta à leitura atual do visor da bicicleta. Sem intervalo, percorra a lista uma vez por volta.

- Defina o tempo total da seção no **Planner**. O relógio principal e a barra de progresso cobrem todas as voltas. O resumo da Ladder inclui a progressão e o limite de tempo. O Tabata tem duração fixa de quatro minutos.
- O cabeçalho do Warmup e do WOD mantém a regra do formato visível durante a preparação, o treino e a pausa, inclusive na sequência expandida e no modo somente quadro. Em **RFT**, “7 voltas” indica o total planejado. Na **Ladder**, cada valor da progressão corresponde a uma volta.
- Em **EMOM**, **Death By…** e **Tabata**, os segundos da etapa aparecem junto à instrução. EMOM e Death By… usam minutos inteiros. No EMOM e no Tabata, séries consecutivas aparecem como etapas junto ao nome do exercício e a meta vale para cada etapa. Durante o descanso do Tabata, o destaque antecipa o próximo exercício e desaparece no descanso final.
- **Iniciar** começa uma preparação de dez segundos. Depois, o relógio segue automaticamente até 00:00 em todos os formatos. O painel emite bipes durante a preparação e nos dez segundos finais, além dos sinais de início, transição e fim.
- Use **Pausar**, **Continuar** e **Reiniciar** para controlar o cronômetro. Trocar de aba no painel pausa a contagem.
- No Warmup e no WOD, use **Alt + ←** para abrir o Warmup e **Alt + →** para abrir o WOD. No Planner, os mesmos atalhos transferem exercícios.
- Use o cabeçalho para silenciar os avisos, mudar o tema ou entrar em tela cheia. O navegador salva as preferências de tema separadamente.
- Em Warmup ou WOD, clique na seta da borda esquerda da sequência para expandi-la. A lista ocupa a largura da tela e o cronômetro, os avisos e os controles ficam na faixa superior. A seta invertida restaura a tela dividida sem interromper a contagem. A escolha vale para as duas seções até recarregar a página e funciona também em tela cheia.
- Para usar o painel sem as animações de navegação, edição e execução, ative a preferência de redução de movimento no sistema.

## Manutenção

O [index.html](index.html) contém a estrutura das telas e o modelo de ações dos diálogos. Os scripts clássicos carregam na ordem indicada no fim do arquivo para permitir a abertura por `file://`. O [app.js](js/app.js) conecta a navegação, o Planner e a execução.

| Para alterar | Arquivos |
| --- | --- |
| Exercícios, categorias e ícones | [exercises.js](js/data/exercises.js) e [icons.js](js/data/icons.js) |
| Regras dos formatos, progressão e tempo das etapas | [formats.js](js/model/formats.js) |
| Validação, intervalo e armazenamento | [plans.js](js/model/plans.js) |
| Biblioteca de treinos com nome | [armazenamento](js/model/library.js) e [interface](js/components/library.js) |
| Rascunhos das duas seções | [planner.js](js/planner.js) |
| Ajustes temporários de carga | [session-loads.js](js/components/session-loads.js) |
| Cronômetros e instruções de execução | [workout.js](js/workout.js) |
| Filtros e esforço por categoria | [catalog.js](js/components/catalog.js) |
| Sequência, arraste e metas na tela | [sequence.js](js/components/sequence.js), [transfer.js](js/components/transfer.js), [reorder.js](js/components/reorder.js) e [targets.js](js/components/targets.js) |
| Diálogos e seletores | [ui.js](js/components/ui.js), [choice.js](js/components/choice.js), [format-editor.js](js/components/format-editor.js) e [target-editor.js](js/components/target-editor.js) |
| Tema, áudio e tela cheia | [toolbar.js](js/components/toolbar.js) |
| Página inicial e resumo do treino | [home.js](js/components/home.js), [home.css](styles/home.css) e [imagem do banner](assets/treino.png) |
| Demonstração | [preferência](js/model/guide.js), [reprodução e navegação](js/components/guide.js), [tela simulada](js/components/demo.js) e [estilos](styles/guide.css) |
| Sistema de design | [Guia de componentes](DESIGN.md), [valores do tema](styles/tokens.css), [controles](styles/controls.css) e [painéis](styles/surfaces.css) |
| Estilos da sequência e de cada tela | [sequence.css](styles/sequence.css), [planner.css](styles/planner.css), [editors.css](styles/editors.css), [library.css](styles/library.css) e [workout.css](styles/workout.css) |
| Perfis de tela | [responsive.css](styles/responsive.css) define as faixas e `UI.displayProfile()` consulta o perfil ativo no CSS |
| Sequência expandida | [layout.css](styles/layout.css) |
| Animações e transições | [motion.css](styles/motion.css) e [ui.js](js/components/ui.js) |

Os dados de [famílias](js/data/families.js) associam identificadores existentes. O [modelo de famílias](js/model/families.js) agrupa os resultados da busca e o [modelo de estações](js/model/stations.js) administra metas e movimentos. Cada seção usa a versão interna 2. A ordem e o intervalo apontam para estações independentes. As chaves `hyrox-planner-v1` e `hyrox-workouts-v1` permanecem as mesmas. A leitura converte montagens antigas em memória e preserva as posições separadas. A gravação inclui somente as estações ativas e as metas lembradas por elas.

Ao incluir um exercício, escolha um identificador estável em `exercises.js`. Esse identificador liga o catálogo aos planos salvos. O componente `createSequence` recebe os controles de edição no Planner e exibe a mesma sequência em modo de leitura no Warmup e no WOD.

Para verificar as regras de treino, a navegação, as metas e as faixas de largura, execute `node --test` na pasta do projeto com Node.js 22 ou superior. Os testes usam armazenamento em memória. O uso do painel dispensa o Node.js.

## Créditos dos ícones

Os ícones de categoria usam Hugeicons Free. A licença MIT está em [icons.js](js/data/icons.js).

Stationary Bike usa o ícone *Fitness Bicycle 1* de [Streamline Ultimate Free](https://www.streamlinehq.com/discover/ultimate). Thruster usa uma adaptação de *Weightlifting*, da coleção [Streamline Guidance](https://site.streamlinehq.com/set/guidance), com a barra acima da cabeça. Ambos usam a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
