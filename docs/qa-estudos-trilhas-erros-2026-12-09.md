# QA de Estudos — trilhas e caderno de erros

Preparação local **v1.9.111**, em 09/12/2026. Sem publicação, acesso a dados reais ou restauração na conta principal. Continuação dos [cadastros e planejamento](qa-estudos-cadastros-planejamento-2026-12-09.md).

## Correções

| Achado | Correção |
| --- | --- |
| Meta zero da trilha virava 60; valores negativos, grandes ou fracionados eram ajustados silenciosamente. | Meta inteira explícita de 0–3000 minutos; 0 preservado como ausência de meta; erro junto ao campo antes de gravar. |
| Trilhas com o mesmo nome confundiam a seleção. | Nome comparado sem espaços externos e sem diferença entre maiúsculas/minúsculas. Uma trilha arquivada com esse nome orienta a restauração. |
| Caderno de erros usava placeholders como identificação dos campos e alerta separado. | Rótulos persistentes, indicação dos opcionais, erro associado ao campo e foco na disciplina ou no tópico que precisa de correção. Envio por Enter no formulário. |
| Repetir o envio cadastrava novamente o erro e concedia mais XP. | Limpeza do tópico, fonte e anotações após salvar, mantendo disciplina e motivo. Segundo envio vazio é bloqueado sem novo registro ou XP. |
| Rascunho do caderno de erros se perdia ao renderizar ou trocar de aba. | Continuidade de campos e seção no estado transitório da interface; seleções removidas não são restauradas. |
| Exclusão de erro era imediata. | Confirmação informa a impossibilidade de desfazer e a manutenção do XP. Cancelar preserva o registro e o rascunho; confirmação obsoleta não remove um registro substituído. |
| Dois cadastros no mesmo instante usavam o mesmo `Date.now()` como ID. | Novos erros e trilhas usam o gerador existente de ID com componente aleatório. Ações aceitam identificadores de texto com argumentos escapados. |
| Formulários e cabeçalhos precisavam acomodar texto ampliado. | Grades se reorganizam em uma coluna quando necessário; resumo e cartões de erros permitem quebra; rótulos seguem o padrão de tamanho e peso dos demais formulários revisados. |

A regra de recompensa foi mantida: registrar um erro concede 10 XP; resolver um erro aberto concede 30 XP uma única vez; excluir mantém o XP já recebido. Não foi criada edição de meta de trilhas existentes: a validação desta rodada é do cadastro.

## Reprodução do problema de identificadores

O relógio fixo do teste gerou dois registros com o ID `1792681200000`. Ao clicar em resolver o segundo, o primeiro foi resolvido porque a busca encontrava o primeiro ID coincidente. O cenário reproduz a limitação de usar apenas o instante como identificador; não comprova ocorrência na conta real.

Após a correção, repetimos os dois cadastros com o mesmo relógio: receberam IDs diferentes, o segundo ficou `resolved` e o primeiro permaneceu `open`. Há também regressão de criação/arquivamento de duas trilhas no mesmo instante. A mudança vale para novos cadastros; não migra registros antigos nem audita dados reais em busca de duplicatas.

## Interface e persistência

Executado em página local com proprietário fictício `qa-study-tracks-errors-20261209`, Firebase/autenticação simulados e rede externa bloqueada por CSP. Um comprovante visível na página de QA expõe o documento gravado na simulação.

- Nome vazio, duplicata ativa, duplicata arquivada e meta negativa apontaram o campo correspondente. Meta zero foi criada corretamente por Enter.
- Disciplina ausente e tópico vazio indicaram o erro no campo. Rascunho preenchido, incluindo fonte, motivo e anotação, sobreviveu à troca de abas.
- Cadastro por Enter limpou os campos enviados; repetir o envio vazio manteve um único registro.
- Cancelar a exclusão manteve os dois registros e o rascunho ainda não enviado. A confirmação definitiva da exclusão foi verificada em código, sem executar exclusão permanente pela interface nesta rodada.
- Arquivar e restaurar Carreira manteve a disciplina e os erros. Blocos históricos foram cobertos em código; o cenário da interface não continha blocos de estudo.
- Na repetição final com os IDs corrigidos, foram criadas duas trilhas e dois erros, resolvendo somente o segundo. Após salvar e recarregar: **5 trilhas ativas, 1 disciplina, 1 erro aberto, 1 resolvido, XP 50, moedas 0, energia 100 e combo 0**. Os campos relevantes do documento antes/depois coincidiram integralmente.

Os dois formulários foram conferidos em **390, 768 e 1280 px**, com texto na raiz de **100% e 200%**: 12 combinações, incluindo personalização de trilha aberta, mensagens de erro, trilha de nome extenso e cartão preenchido. Não houve transbordamento horizontal no diálogo nem cortes horizontais nos rótulos, botões e resumos visíveis medidos. Conteúdo recolhido foi excluído da medição. Ampliação de texto na raiz não equivale a zoom de navegador; o celular mantém rolagem vertical.

![Rótulos e orientação do caderno de erros no celular](qa-images/estudos-trilhas-erros-mobile-2026-12-09.jpg)

[Comprovantes antes/depois e matriz de layout](evidencias-estudos-trilhas-erros-2026-12-09.json). Margens laterais, comprovante auxiliar e serviços simulados pertencem apenas à página de QA.

## Testes e limites

`npm test`: **694 passaram**, nenhuma falha ou teste ignorado. Dez testes adicionados nesta rodada cobrem metas e duplicatas, preservação nas falhas, cadastro/recompensas sem repetição, IDs no mesmo instante, resolução idempotente, exclusão confirmada/obsoleta, arquivar/restaurar e continuidade do rascunho. `git diff --check` passou.

Não homologa Firebase real, fontes/ícones externos, leitores de tela, dispositivos físicos, migração de IDs antigos ou o módulo inteiro. O ciclo de exportar, baixar e reimportar o mesmo backup permanece pendente.

## Pendências da revisão geral

1. Concluir os ramos parciais da [matriz de QA](qa-datas-radar-e-matriz-2026-11-30.md), incluindo arraste de subtarefas e estados obsoletos ainda sem evidência pela interface.
2. Completar a revisão dos estados vazios, preenchidos, de erro e foco dos demais módulos. Estudos tem agora cobertura adicional de sessão, disciplinas, blocos, ciclos, trilhas e caderno de erros; isso não aprova todas as suas interações.
3. Fechar o ciclo completo do backup com o arquivo efetivamente baixado, em ambiente isolado.

Próximo recorte sugerido: revisões e progresso de Estudos, com preservação do histórico e prevenção de recompensa repetida. A publicação das versões locais continua separada da validação e não foi realizada.
