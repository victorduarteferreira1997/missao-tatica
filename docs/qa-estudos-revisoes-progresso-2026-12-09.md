# QA de Estudos — revisões e progresso

Preparação local **v1.9.112**, em 09/12/2026. Nenhuma publicação, uso de dados reais ou restauração na conta principal. Continuação da revisão de [trilhas e caderno de erros](qa-estudos-trilhas-erros-2026-12-09.md).

## Problemas e correções

| Achado no código ou na interface | Correção |
| --- | --- |
| Concluir novamente uma revisão encerrada podia repetir XP e gerar outra revisão. | Somente uma revisão pendente, com diálogo aberto para o registro atual e dificuldade válida, pode ser concluída. Reenvio, cancelamento e registro substituído são ignorados. |
| Revisão prevista para o fim do dia aparecia no contador de hoje e na lista futura. | A lista usa o mesmo critério de dia local: todas as revisões de hoje entram em Ação Imediata. |
| Revisões de disciplina removida ou com tipo de ID diferente desapareciam da lista. | Histórico permanece visível com indicação de disciplina removida; comparação de IDs aceita número/texto. |
| Textos de disciplina, tópico e dificuldade de revisão eram inseridos sem escape. | Conteúdo exibido é escapado. Identificadores nos botões usam o argumento seguro já adotado no aplicativo. |
| IDs numéricos com `Date.now() + Math.random()` tinham espaço reduzido de valores distintos. | Revisões iniciais e próximas etapas usam o gerador existente com componente aleatório em texto, mantendo os vínculos da sessão. Não migra IDs antigos. |
| Confiança ausente era convertida em zero e entrava na média. | A média considera pares preenchidos e válidos. Zero informado permanece válido; valores ausentes não reduzem a média. |
| Confirmações antigas podiam arquivar um registro substituído ou excluir a sessão em um índice desatualizado. | Validação da identidade do registro no momento da confirmação e busca do índice atual da sessão, impedindo também execução repetida. |
| Texto ampliado cortava resumos do histórico; o diálogo de revisão usava fonte monoespaçada. | Grades e cabeçalhos se reorganizam; cartões quebram texto; diálogo usa Inter/sistema e rolagem vertical limitada à janela. Histórico concluído/arquivado mantém a legibilidade, sem opacidade aplicada à seção inteira. |
| Contadores exibiam plurais como “sessãoões” e “revisãoões”. | Corrigidos os plurais do resumo de progresso. |

As recompensas e os intervalos existentes foram mantidos: Fácil 20 XP, Médio 35 XP, Difícil 50 XP e Não lembrei 60 XP. Etapas iniciais D+1/D+7 não duplicam a programação existente; D+30 e manutenção seguem seus intervalos anteriores.

## Cenário da interface

Página local com proprietário fictício `qa-study-reviews-progress-20261209`, relógio fixo em 22/10/2026 e autenticação/Firebase simulados. A página bloqueia solicitações externas. A data fixa é parte do teste, não a data desta documentação.

O cenário começou com uma disciplina, duas sessões (60 minutos, dez questões e oito acertos), cinco revisões e 200 XP. As revisões cobriam atraso, hoje às 23h59, futura, concluída e arquivada de disciplina removida.

| Ação | Resultado observado |
| --- | --- |
| Abrir desempenho | 1,0 hora, duas sessões, dez questões, oito acertos e 80% de acerto. Confiança 0,0 → 2,0; a outra sessão não tinha confiança preenchida. |
| Abrir revisões | Três pendentes, sendo uma atrasada e uma de hoje; Ação Imediata continha duas. O histórico de disciplina removida continuou visível. |
| Abrir conclusão e pressionar Esc | Revisão permaneceu pendente, com o botão de conclusão disponível. |
| Concluir a revisão de hoje como Médio | Registro concluído com 35 XP e uma nova revisão pendente em 30 dias, vinculada à mesma sessão. Botão de concluir desapareceu do registro encerrado. |
| Arquivar: cancelar e depois confirmar | Cancelar manteve a revisão concluída; confirmar moveu-a para arquivadas, preservando tópico, dificuldade, datas e vínculo da próxima etapa. |
| Histórico de sessões: cancelar exclusão | As duas sessões e seus dados permaneceram. A exclusão definitiva foi verificada em código, não executada pela interface. |
| Salvar e recarregar | Duas sessões e seis revisões preservadas, com IDs distintos. Estado de Estudos e saldos coincidiram antes/depois. |

O saldo final foi **635 XP = 200 iniciais + 35 da revisão + 400 de quatro medalhas do cenário**. As medalhas `estudante_tatico`, `operador_1_7_30`, `memoria_em_dia` e `arquivo_organizado` receberam seus bônus existentes de 100 XP; esse aumento não foi confundido com repetição da recompensa de revisão. Energia 100, moedas 0 e combo 0 permaneceram iguais. Os testes de regressão isolam o XP da revisão dos bônus de medalhas.

## Responsividade

Progresso, lista de revisões e diálogo de dificuldade conferidos em **390, 768 e 1280 px**, com texto na raiz de **100% e 200%**: 18 combinações. Retenção e histórico de sessões também foram abertos. A rodada corrigiu o corte do resumo do histórico encontrado em 390 px/texto 200%.

No resultado final, nenhuma combinação apresentou transbordamento horizontal do diálogo ou cortes horizontais nos títulos, resumos, botões e indicadores visíveis medidos. Com texto ampliado, o diálogo de dificuldade usa rolagem vertical; não exige que todo o conteúdo caiba simultaneamente na altura. A ampliação de texto na raiz não equivale ao zoom do navegador.

![Indicadores de progresso em teste móvel](qa-images/estudos-progresso-mobile-2026-12-09.jpg)

[Comprovantes e matriz de layout](evidencias-estudos-revisoes-progresso-2026-12-09.json). Margens laterais, comprovante auxiliar e serviços simulados pertencem somente ao cenário de QA.

## Testes e limites

- `npm test`: **702 passaram**, nenhuma falha ou teste ignorado.
- Oito testes novos em `study_reviews_progress.test.mjs`: dificuldades/intervalos e envio repetido; D+1/D+7; cancelamento/entrada inválida/registro obsoleto; arquivamento; exclusão de sessão com índice alterado; sessão substituída; dia local/histórico/textos escapados; confiança ausente/zero.
- `git diff --check`: passou.
- Os quatro caminhos de dificuldade, tentativas obsoletas e exclusão definitiva têm evidência de código. Pela interface foi concluído o caminho Médio, além dos cancelamentos e arquivamento descritos.

Não homologa todos os estados de Estudos, uma conta vazia nesta rodada, leitores de tela, dispositivos físicos, carregamento externo de fontes/ícones ou persistência no Firebase real. Não altera registros históricos para reparar IDs já duplicados. O ciclo de baixar e reimportar o mesmo arquivo de backup continua pendente.

## Próximo recorte

Concluir interações pendentes da matriz geral, começando pela reorganização de subtarefas por arraste e estados desatualizados. A revisão visual dos demais estados/módulos e o ciclo completo do backup continuam registrados na [matriz de QA](qa-datas-radar-e-matriz-2026-11-30.md). A publicação das versões locais permanece separada e não foi feita.
