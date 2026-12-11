# QA de Estudos — disciplinas, planejamento e ciclos

Preparação local **v1.9.110**, em 09/12/2026. Nenhuma publicação nesta rodada. Continuação da revisão de formulários iniciada na [v1.9.109](qa-estudos-corpo-erros-foco-2026-12-09.md).

## Problemas encontrados e correções

| Problema | Comportamento corrigido |
| --- | --- |
| Erros de cadastro apareciam em um alerta separado dos campos. | Disciplina, criação/edição de bloco e ciclo mostram a orientação junto ao campo, associada por `aria-describedby`, com `aria-invalid` e foco no erro. Detalhes recolhidos são abertos quando necessário. |
| A duração do bloco era truncada e ajustada silenciosamente. | Valores vazios, fracionados ou fora de 5–480 minutos são rejeitados antes de modificar o planejamento; o usuário pode corrigir o valor digitado. |
| Meta de ciclo decimal era truncada por `parseInt`. | Uma meta de 1,5 hora é preservada como `1.5`; meta negativa ou não finita é rejeitada. Campo vazio continua significando ausência de meta (`0`). |
| Ciclos usavam campos sem rótulos persistentes. | Nome, disciplinas e meta semanal têm rótulos visíveis; nome e disciplinas indicam seus erros separadamente. |
| Envio repetido podia repetir um ciclo. | O nome enviado é limpo após sucesso; o segundo envio vazio não duplica o cadastro. As disciplinas são deduplicadas e o ciclo anterior só é desativado depois da validação. |
| Seleções removidas ou de outra trilha podiam chegar à gravação. | Disciplina e bloco exigem uma trilha disponível; o bloco rejeita disciplina inexistente ou incompatível; ciclos rejeitam referências inexistentes. |
| Texto ampliado deixava os dias estreitos e cortava rótulos e ações do calendário. | Dias se redistribuem; campos, métricas e botões dos blocos passam para uma coluna quando falta espaço. Rótulos e botões dos formulários usam peso e tamanho mais legíveis, sem caixa alta forçada. |

Disciplina e ciclo permitem envio por Enter em seus formulários. O editor de blocos mantém seus botões de adicionar/salvar. A mudança não redefine a lógica de recompensas.

## Cenários executados pela interface

Teste exclusivamente local, com proprietário fictício `qa-study-creation-20261209`, autenticação e persistência simuladas e solicitações externas bloqueadas na página de QA. O comprovante auxiliar visível permitiu conferir o documento gravado sem consultar estado interno oculto do aplicativo.

| Cenário | Resultado |
| --- | --- |
| Disciplina sem nome | Erro junto ao nome e foco no campo. |
| Nome já existente na mesma trilha | Cadastro bloqueado com orientação junto ao nome. |
| Nova disciplina válida, enviada por Enter | Cadastro criado; nome limpo e trilha preservada. |
| Bloco sem título ou sem dias | Erro no título ou no grupo de dias, com foco correspondente. |
| Duração zero | Erro de duração; dados digitados preservados para correção. |
| Horário 10:00–09:00 com detalhes recolhidos | Seção aberta e foco no horário final, com mensagem explicativa. |
| Bloco corrigido, terça e quinta, 45 minutos, 10:00–10:45 | Dois blocos planejados criados, com disciplina, vínculo de repetição e observação preservados. |
| Edição com duração 481 | Alteração bloqueada no campo; cancelar manteve o planejamento salvo. |
| Ciclo sem nome, sem disciplinas e depois com meta negativa | Cada tentativa destacou o campo correto. |
| Ciclo válido com disciplina existente e meta de 1,5 hora, por Enter | Um ciclo ativo com a meta decimal preservada. |
| Salvar e recarregar | Duas disciplinas, dois blocos e um ciclo ativo preservados; XP 0, moedas 0, energia 100 e combo 0 antes/depois. |

O cenário começou com uma disciplina e nenhum bloco ou ciclo. A conferência usou o documento após a gravação terminar; a resposta imediata do comprovante durante a espera não foi tratada como perda de dados.

## Legibilidade e foco

Revisados os três formulários em **390 e 1280 px**, com tamanho de texto na raiz de **100% e 200%**: 12 combinações. A ampliação foi de texto na raiz, não zoom do navegador. O editor foi conferido também com os detalhes opcionais abertos.

No resultado final, nenhuma dessas combinações mostrou transbordamento horizontal no diálogo ou corte horizontal nos rótulos, resumos e botões visíveis medidos. Os primeiros erros focaram `new-subject-name`, `study-block-title` e `cycle-name`. Conteúdo de seções recolhidas foi excluído da medição; rolagem vertical continua necessária no celular.

![Erro de seleção de disciplinas do ciclo no celular](qa-images/estudos-ciclos-mobile-2026-12-09.jpg)

O fundo lateral e a largura móvel pertencem à página local de teste. Ícones e serviços externos são simulados. [Comprovantes antes/depois e matriz de layout](evidencias-estudos-cadastros-2026-12-09.json).

## Verificações de código

- `npm test`: **684 passaram**, zero falhas ou testes ignorados.
- Os cinco testes novos de `study_creation_feedback.test.mjs` cobrem nome/trilha/duplicata; ciclo inválido preservando o anterior; meta decimal e repetição do envio; criação/edição inválida preservando série, status e saldos; horários inválidos.
- A edição inválida de um bloco já concluído foi verificada em código. Na interface, a edição inválida usou um bloco planejado; os dois tipos de evidência não foram confundidos.
- `git diff --check`: sem problemas de espaços em branco.

## Limites e próximo passo

Esta evidência não homologa o módulo inteiro, leitores de tela, dispositivos físicos, fontes/ícones carregados externamente ou gravação no Firebase real. Não foram usados dados reais nem feita restauração na conta principal. O ciclo de baixar e reimportar o mesmo backup continua pendente e separado desta rodada.

Próximo recorte: gerenciar trilhas e caderno de erros de Estudos, incluindo estados vazios, preenchidos, erros, foco e preservação após recarregar. Publicação continua fora do escopo desta rodada.
