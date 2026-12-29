# Regras do projeto Fit Planner

## Idioma e interface

- Use **português do Brasil** na interface e na documentação. Mantenha em inglês os nomes dos exercícios, das categorias e das três seções **Planner**, **Warmup** e **WOD**. Traduza títulos internos, níveis, instruções, controles, mensagens, dicas e rótulos de acessibilidade. Use **Iniciante** e **Avançado** para os níveis do WOD.
- Abra na aba Planner, seguida por Warmup e WOD. Preserve a abertura direta de `index.html` e o funcionamento offline com arquivos locais, sem servidor, compilação ou dependências externas.
- Priorize ícones, textos curtos, nomes acessíveis, foco visível e navegação por teclado.
- Garanta a leitura à distância no notebook. Mantenha o cronômetro, a sequência e as metas visíveis durante o treino. Ofereça tela cheia, temas claro e escuro e cor primária personalizada. Posicione a paleta entre som e tela cheia e abra o painel de temas abaixo do botão.

## Organização do código

- Mantenha a estrutura e os templates em `index.html`, os estilos em `styles/` e os scripts clássicos em `js/`. Use caminhos relativos e carregue os scripts em ordem de dependência, com `js/app.js` por último.
- Separe catálogo e ícones em `js/data/`, regras de treino e persistência em `js/model/` e componentes de interface em `js/components/`. Mantenha o modelo independente do DOM.
- Reutilize o componente de sequência no Planner e na execução. Compartilhe os controles de diálogo, seletores e apresentação de metas. Preserve os rascunhos em `js/planner.js` e os relógios em `js/workout.js`.

## Seções e metas

- Mantenha dois cronômetros independentes e formatos editáveis por seção. O padrão é RFT com duas voltas em até oito minutos no Warmup e AMRAP de 20 minutos no WOD. Ofereça também For Time, EMOM, Tabata, Chipper, Ladder e Death By… com descrição e campos específicos. Use os nomes esportivos dos formatos em inglês.
- Derive as etapas do cronômetro a partir da sequência salva. EMOM e Tabata alternam as etapas automaticamente, com o intervalo como etapa própria. Tabata usa oito ciclos de 20 s e 10 s. Ladder e Death By… preservam a meta do intervalo. A progressão durante a execução deve preservar as metas salvas.
- Configure a duração apenas no Planner. Mostre a descrição de cada formato em uma dica ao passar o mouse ou focar o botão pelo teclado. Alinhe os campos de cada linha da Ladder.
- Use um único tempo total para todas as voltas. Após iniciar, o cronômetro deve chegar a zero sem interação com o notebook. Omita botões de avanço e conclusão e contadores de volta, etapa, ciclo e minuto. Mostre toda a progressão da Ladder e deixe o usuário seguir o Chipper no próprio ritmo. Em formatos intervalados, mostre os segundos da etapa junto à instrução.
- Permita iniciar, pausar, continuar e reiniciar. Preserve a preparação de dez segundos, os bipes de contagem regressiva, os avisos nos dez segundos finais, os sinais de início e fim e o controle de som. Pause a contagem ao sair da seção.
- Limite o catálogo a movimentos documentados do CrossFit, incluindo adaptações publicadas, e à corrida e às oito estações do HYROX. Registre as modalidades em `sports`. Use um único identificador para movimentos compartilhados. Combine os filtros de modalidade e categoria com a busca.
- Use `exercises` como fonte do catálogo. Defina nome em inglês, ícone, grupos, metas iniciais, unidade e termos de busca em português. Marque `noEquipment: true` nos movimentos sem equipamento para que a busca reconheça também “peso corporal” e “calistenia”. Use `warmUnit` quando o Warmup tiver unidade diferente. Cada exercício deve funcionar como estação e como intervalo. Novos itens entram no catálogo sem alterar a montagem salva.
- Preserve a montagem inicial com Stationary Bike, Reverse Lunge, Bent-Over Row, No-Jump Burpee e Thruster. Combine a busca por nome ou equipamento com a categoria ativa e mantenha a rolagem do catálogo ao selecionar exercícios.
- Guarde as metas pelo identificador estável de cada exercício. Os níveis são configuráveis por seção. Comece com um nível no Warmup e dois no WOD, Iniciante e Avançado. Use um seletor de contagem e um de peso por exercício e seção, compartilhados por todos os níveis. Alinhe metas e pesos por nível em colunas e separe as linhas com um divisor e um interruptor de peso. Trocar a unidade mantém o número digitado. Assuma kg para pesos antigos sem unidade e peça revisão de metas antigas com unidades conflitantes antes de aplicar.
- Permita segundos, metros, calorias e repetições. Repetições devem ser inteiras. Peso vazio equivale a `null`. Aceite vírgula ou ponto decimal na entrada e exiba vírgula.
- Exiba os nomes dos exercícios sem legendas de execução. Mostre a carga apenas quando informada, com ícone de haltere ao lado da meta no Warmup e abaixo da meta de cada nível no WOD. A meta de tempo de cada exercício faz parte do tempo da seção.
- Exija pelo menos um exercício na sequência e permita um intervalo opcional. Mostre o intervalo ativo uma vez com a regra de repetição e a frequência. Use apenas um ícone para desativá-lo e devolver o exercício à lista, com nome acessível e dica. Preserve as metas ao reordenar, trocar o intervalo ou selecionar novamente.

## Planner e armazenamento

- Guarde os treinos nomeados em `hyrox-workouts-v1`. Cada entrada tem identificador estável, revisão, nome único e uma cópia independente das duas seções. Use as mesmas regras de normalização e validação do plano aplicado.
- **Salvar** cria ou atualiza um treino nomeado. **Salvar como novo** mantém o original. **Carregar** abre uma cópia no Planner. Somente **Aplicar** altera o plano de execução. Confirme a substituição de rascunhos pendentes e a exclusão. Renomear ou excluir na biblioteca deve preservar as seções abertas e os relógios.

- Mantenha seleção, ordem, metas, intervalo e indicadores independentes por seção. Os filtros afetam apenas o catálogo. Conte cada exercício selecionado uma vez por categoria aplicável, inclusive o intervalo, independentemente de carga, meta e frequência.
- Use as categorias Lower Body, Upper Body, Core, Full Body e Cardio. Upper Body reúne puxadas e empurradas, com um ponto por estação e nível. Use Core quando treinar o tronco for um dos objetivos principais do movimento. No-Jump Burpee é a versão sem flexão. Burpee inclui flexão e contribui para Upper Body. Mostre o total e a barra segmentada na legenda e os ícones acessíveis nas linhas do catálogo. Mantenha os ícones Hugeicons Free e a licença MIT em `js/data/icons.js` e os créditos do Streamline na interface.
- Edite cópias independentes. **Concluir** atualiza o rascunho do exercício. **Aplicar** valida e grava as duas seções em uma operação na chave `hyrox-planner-v1`. Atualize as montagens ativas após gravar com sucesso. Em caso de falha, preserve os rascunhos. **Descartar** cancela as alterações das duas seções.
- Aceite planos com `interval: null` e planos antigos sem metas. Preencha apenas metas ausentes ou inválidas com os valores iniciais. Ao carregar, filtre itens retirados do catálogo silenciosamente em cada seção e preserve a ordem e as metas válidas. Se sobrar apenas o intervalo, use-o como estação. Restaure a montagem inicial apenas na seção sem exercícios disponíveis. Guarde o tema separadamente em `hyrox-theme`.

## Verificação

1. Teste o arquivo local com um plano existente. Confira filtros, pontuação, ordem, troca e desativação do intervalo.
2. Teste unidades distintas entre seções e unidades compartilhadas entre níveis. Verifique um, dois e três níveis, peso decimal, campo vazio e dados inválidos. Confira Cancelar, Concluir, Descartar, Aplicar e recarregar.
3. Verifique cronômetros, alertas, pausa ao navegar, temas e legibilidade em resolução de notebook. Mantenha o README coerente com a interface e as metas iniciais.
4. Execute `node --test tests/model.test.js` e verifique a criação, cópia, atualização, recarga, renomeação e exclusão de treinos. Confira o cancelamento das confirmações e falhas de gravação.
