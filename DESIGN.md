# Sistema de design do Fit Planner

A referência para duração é **Tempo em foco**, em **Planner → Formato** e **Rest**. Para campos numéricos simples, use **Voltas**, em **RFT**. O foco acompanha o contorno inteiro, inclusive quando o campo contém ícones ou botões.

## Onde fazer cada alteração

| Arquivo | Responsabilidade |
| --- | --- |
| [tokens.css](styles/tokens.css) | Cores semânticas, tipografia, dimensões, espaçamentos, raios, sombras e movimento |
| [base.css](styles/base.css) | Documento, marca, navegação e barra de ferramentas |
| [controls.css](styles/controls.css) | Botões, grupos, campos, seletores, interruptores e estados interativos |
| [surfaces.css](styles/surfaces.css) | Painéis, diálogos, menus, dicas e mensagens |
| [transfer.css](styles/transfer.css) | Seleção de linhas, setas centrais, prévia do arraste e marca de inserção |
| [sequence.css](styles/sequence.css) | Estações, intervalo, metas, cargas, reordenação e etapa em andamento |
| [ui.js](js/components/ui.js) | Construção de controles, nomes acessíveis, foco, validação e posição dos painéis flutuantes |
| [duration.js](js/components/duration.js) | Tempo em foco, seleção do campo e atalhos de duração |
| [choice.js](js/components/choice.js) | Seletor com lista de opções, navegação pelo teclado e sincronização com o campo original |

No CSS de cada tela, defina onde os componentes ficam e quanto espaço podem ocupar. Para alterar a borda de todos os campos, ajuste `.field` em [controls.css](styles/controls.css). Para alterar a distribuição das metas em colunas, ajuste `#target-rows` em [editors.css](styles/editors.css).

## Escalas e temas

- As variáveis de `--space-1` a `--space-6` seguem passos de 4 px, de 4 a 24 px. Use 8 px entre o rótulo e o campo, 12 px entre ações e 24 px antes das ações do diálogo.
- Os raios são 8 px nos controles internos, 12 px nos campos e botões, 16 px nos cartões e 20 px nos painéis maiores.
- Use `--small` para rótulos, `--body` para texto e `--number` para valores em edição. As metas usam algarismos tabulares. O relógio e a sequência têm tamanhos adaptáveis para leitura à distância.
- `--primary` mantém a cor escolhida. `--ink` define o texto sobre essa cor. Use `--accent` para texto, ícones e foco sobre as superfícies do tema. [toolbar.js](js/components/toolbar.js) ajusta o contraste quando a cor personalizada é clara ou escura demais.
- `--line` separa conteúdos e `--border` delimita controles. `--error` indica um valor inválido e `--warning` destaca os últimos segundos do treino.

## Controles

| Uso | Componente | Medida de referência |
| --- | --- | --- |
| Usar na sessão no Planner, Concluir, Salvar no diálogo, Aplicar à sessão | `.primary` | 48 px |
| Excluir após confirmação | `.primary.danger` | 48 px |
| Cancelar, Descartar, abrir a biblioteca | `.secondary` | 48 px |
| Iniciar, Pausar, Continuar e Reiniciar | `.clock .buttons` | 56 px |
| Fechar, editar e gerenciar intervalo | `.icon-button`, com `.secondary` para a versão com borda | 40 px |
| Ações internas e auxiliares | `.compact-action` ou `.text-action` | 36 px |
| Selecionar e arrastar | `.transfer-item` com `.grip` e `aria-pressed` | Puxador de 30 × 40 px |
| Transferir e reordenar | `.transfer-tools` com botões de ícone entre as listas | 48 px em colunas e 40 px em telas estreitas |
| Warmup e WOD no Planner | `.segmented.joined` com ícones e opções de mesma largura | 48 px |
| Tema e modalidade | `.segmented` e variante `.small` | 48 ou 36 px no grupo |
| Formatos e categorias | `.option` com `aria-pressed` | Mínimo de 48 px |
| Texto, valores e seletores | `.field`, `.field.numeric`, `.field.choice` | 48 px |
| Busca, ajuste numérico e edição de nível | `.field.field-group` | 48 px no conjunto |
| Ativar peso | `.toggle` com `role="switch"` e `aria-checked` | 48 px de área interativa |

### Campo composto

Apenas a moldura externa recebe `.field`. O foco usa 1 px de borda e 1 px interno, sem espaço entre eles. Quando o teclado alcança uma ação interna, o botão também recebe um contorno próprio. No modo de cores forçadas, o navegador usa o contorno do sistema.

```html
<div class="form-field">
  <label class="field-label" for="duracao">Segundos</label>
  <input id="duracao" type="number" min="0" max="59" required>
</div>
```

Use `UI.createStepper(input)` uma vez para montar os botões e obter a função que sincroniza limites e rótulos. Chame essa função após alterar o valor pelo código. Para um decimal com vírgula, use `class="field numeric"` e `inputmode="decimal"`, como no [editor de metas](js/components/target-editor.js).

### Tempo em foco

Agrupe os campos em `.duration-fields` e marque os inputs com `data-duration="min"` ou `data-duration="s"`. Use `createDuration(container)` uma vez e chame a função retornada ao preencher os campos ou trocar o formato. O controle seleciona os minutos inicialmente e mostra dois dígitos por campo. EMOM e Death By… usam apenas minutos.

Mantenha minutos e segundos lado a lado em todas as larguras. Destaque o rótulo e a borda do campo ativo com a cor do tema. Uma única linha de atalhos acompanha a seleção, com subtração à esquerda e soma à direita. Limite cada ajuste ao intervalo do campo, de 0 a 99 minutos ou de 0 a 59 segundos. Desabilite a subtração ao chegar a zero e a soma ao chegar ao máximo. Voltas e séries mantêm o ajuste simples de uma unidade.

### Ações e diálogos

Declare ícones fixos em [index.html](index.html) com `data-icon` ou `data-end-icon`. Para controles dinâmicos, use `UI.createButton(classes, texto)` ou `UI.iconButton(icone, nomeAcessivel, acao)`. Botões criados por essas funções não enviam formulários.

```js
const editar = UI.iconButton('pencil', 'Editar metas de ' + nome, abrirEditor)
editar.classList.add('secondary')
```

Use `UI.createEditor` e o modelo `#editor-actions` para compartilhar Cancelar, Concluir e a região de alerta. Ao validar, `fail(campo, mensagem)` focaliza o campo e associa o erro por `aria-errormessage`. Em uma falha de gravação, passe `false` como terceiro argumento para preservar o estado de validade do valor digitado.

## Conferência visual

1. Abra [index.html](index.html) localmente e alterne entre os temas. Experimente uma cor primária muito clara e uma muito escura.
2. Percorra busca, formato, níveis, metas, seletores e biblioteca com Tab e Shift+Tab. Confira o foco junto à borda. Use setas, Enter e Escape nos seletores.
3. Informe uma repetição fracionária. Verifique a mensagem, corrija o valor e confira se o destaque de erro desaparece.
4. Confira o alinhamento das metas e cargas com um, dois e três níveis, em 320, 390, 1024 e 1366 px. Para mais níveis, a grade pode rolar horizontalmente dentro do diálogo.
5. Verifique os botões e a leitura das metas na execução, inclusive durante a pausa e o aviso dos últimos dez segundos.
