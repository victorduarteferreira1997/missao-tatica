# QA de datas, RADAR e matriz de conclusão — 30/11/2026

Aplicação verificada: **v1.9.105**. Esta rodada não altera o comportamento do produto nem incrementa sua versão. Acrescenta evidência de interface e amplia a regressão de recompensas no reagendamento.

## Método

Fixtures de `browser_mission_dates.mjs` e `browser_radar.mjs`, código atual, serviços simulados e CSP bloqueando conexões externas. Interface operada pelos seus controles; documentos fictícios persistidos consultados em comprovante visível. Dados normalizados e salvos antes da referência. Datas fixas: 26/10/2026 no reagendamento e 22/10/2026 no RADAR. Nenhum registro ou login real foi utilizado.

O CSS e a tipografia da aplicação foram carregados. A inicialização externa dos ícones foi simulada; as capturas não homologam a renderização do CDN de ícones em produção.

## Datas de missões

- O seletor abriu em sexta-feira 23/10. Esc fechou o reagendamento.
- Reagendar para 26/10 posicionou a missão na segunda-feira da semana de 26/10. “Hoje” mostrou essa segunda com a missão visível.
- Editar a data para 04/11 posicionou a missão na quarta-feira da semana de 02/11. Após recarregar e navegar à data, a missão continuou lá.
- Em viewport móvel 390 × 844, o reagendamento para 09/11 gravou segunda-feira da semana de 09/11. O diálogo coube na tela, sem rolagem horizontal.
- Status `in_progress` e as duas subtarefas, incluindo a concluída, permaneceram preservados. Estudos e RADAR permaneceram iguais à referência.
- O primeiro reagendamento elevou XP de 320 para 420 porque desbloqueou a conquista existente `estrategista`. O código confirma a regra de bônus único; após a edição de data e o novo reagendamento móvel, o XP permaneceu em 420. Frenesi permaneceu em 7. Esse ganho não foi classificado como defeito.
- A regressão de falha/repetição de salvamento agora também confere o bônus: energia 40 → 50, uma movimentação, uma conquista e +100 XP. Clique duplo e nova tentativa não repetem esses ganhos.

## RADAR

| Cenário | Resultado observado |
| --- | --- |
| Visão semanal | Retorno, revisão e prazo aparecem com suas datas mesmo sem missão vinculada; demandas para depois e sem próxima ação continuam consultáveis. |
| Criar missão de demanda aguardando | Missão gravada em 21/10, vínculo correto, nenhuma dependência inventada; a demanda permaneceu `waiting`. |
| Subtarefas no cadastro | Inclusão e marcação de conclusão no editor; revisão do texto preservou o identificador e a marcação concluída. |
| Vínculos múltiplos | As missões A, B e C ficaram ligadas à mesma demanda. Cancelar a remoção do vínculo B manteve três vínculos; confirmar retirou somente o vínculo B. |
| Datas dos avisos | Follow-up definido para 23/10, revisão para 24/10 e prazo para 27/10. No dia 22, a demanda não apareceu como retorno futuro. No dia 23 apareceu o retorno do dia, sem antecipar a revisão; no dia 24 apareceu a revisão do dia e o retorno atrasado. |
| Subtarefas no celular | Editar, inserir e reordenar pelas setas salvou três subtarefas. A conclusão e o identificador da subtarefa existente foram preservados. O rascunho de título da missão permaneceu no formulário pai; descartar esse rascunho preservou as subtarefas já salvas. |
| Excluir demanda: cancelar | Demanda e dois vínculos remanescentes preservados. |
| Excluir demanda: confirmar | Demanda removida; cinco missões preservadas. Os vínculos A/C ficaram nulos, mantendo subtarefas concluídas e o campo adicional `customFlag`. Demais demandas e saldos permaneceram iguais. |
| Busca e filtros | Aguardando + busca “cliente” mostrou uma demanda; busca sem resultado mostrou orientação; limpar recuperou os itens. Documento da nuvem e número de gravações permaneceram iguais. |
| Recarregar | Após abrir novamente o RADAR, três demandas remanescentes e nenhuma demanda excluída. A reabertura iniciou em Dia, comportamento de navegação; não foi confundido com perda de demandas. |
| Layout móvel | Frame de 390 px, área útil de 375 px por causa da barra vertical; largura do documento também 375 px. Fonte computada Inter. |

![RADAR em teste móvel isolado](qa-images/radar-mobile-2026-11-30.jpg)

O comprovante auxiliar no rodapé pertence somente à instrumentação local. Não integra a interface publicada. A captura com recorte terminou por limite interno; a captura completa retornou a área móvel e foi salva como evidência.

## Verificações de código

- `node --test mission_schedule.test.mjs radar_workspace.test.mjs radar_missions.test.mjs`: **43 passaram**.
- `npm test`: **662 passaram**, nenhum falhou ou foi ignorado.
- Não foi encontrado defeito novo do produto nos caminhos desta rodada. A alteração no teste reforça uma regra existente; não redefine as recompensas.

## Matriz dos 12 roteiros

Esta matriz registra a cobertura manual já documentada, não uma execução automática integral. Os serviços simulados não comprovam todas as integrações externas. “Coberto” abaixo significa somente os cenários descritos, não aprovação irrestrita do módulo.

| Roteiro | Cobertura manual registrada | Limite relevante |
| --- | --- | --- |
| `browser_accounts` | Novo perfil, missão própria, módulos, persistência, isolamento e troca em duas abas; limite de recuperação e cancelar limpeza. | Cadastro editado e reinício com recibos fechados na rodada v1.9.106, descrita em `qa-ia-cadastro-reinicio-2026-11-30.md`. Download das cópias continua pendente. |
| `browser_radar` | Retornos datados, criação, múltiplos vínculos, remoção de vínculo, subtarefas por setas, filtros e exclusão persistida. | Bloqueio de ciclo e liberação após pré-requisito validados na rodada v1.9.107. Arraste físico e demais estados obsoletos do roteiro continuam parciais. |
| `browser_recurrence` | Datas de início/fim, edição de série, término, validação e fechamento semanal sem recriar ocorrências encerradas. | Roteiro automatizado integral não executado. |
| `browser_daily_missions` | Conclusão por teclado, foco, lista de concluídas, reabertura, filtros, reunião e dependências com RADAR optativo. | Roteiro automatizado integral não executado. |
| `browser_mission_maintenance` | Exclusão pendente/concluída, confirmação/Esc, saldos, dependência após exclusão, ocorrência de série e reagendamento móvel. | Roteiro automatizado integral não executado. |
| `browser_library` | Catálogo, formatos, histórico, busca/foco, rascunho, arquivar/restaurar, duplicatas e links. | Serviços externos e roteiro automatizado integral não homologados por essa evidência. |
| `browser_reading` | Início, planejamento, sessão parcial/editada, conclusão, releitura, cancelamento e reabertura móvel. | Roteiro automatizado integral não executado. |
| `browser_catalog_import` | Duas partes, duplicatas, formato ausente, revisão, histórico explícito, confirmação perdida, recarga, retomada e conta secundária. | Transporte HTTP de IA simulado na interface; Worker/SQLite testados separadamente em código. |
| `browser_mission_dates` | Reagendamento entre semanas, edição por data, Hoje, recarga, subtarefas/status e viewport móvel. | Troca de conta com esse diálogo aberto não repetida nesta rodada; guardas possuem teste de código. |
| `browser_responsive_save` | Gravação retida, falha realçada, edição durante espera, persistência e cópia de recuperação após recarregar. | Download confirmado, limpeza após download e ciclo de exportar/reimportar o mesmo arquivo continuam sem fechamento. |
| `browser_mission_changes` | Revisão/edição de `mission.update`, conferência, gravação com resposta perdida, fechar/reabrir e retomada sem duplicação. | Outros ramos e todos os estados obsoletos do roteiro não executados integralmente pela interface. |
| `browser_create_dates` | Datas explícitas em semanas diferentes, repetição futura, preservação de registros e reabertura no celular. | Roteiro automatizado integral não executado. |

Evidências anteriores: [fluxos integrados](qa-fluxos-integrados-2026-11-25.md), [Biblioteca/IA/recuperação](qa-biblioteca-ia-recuperacao-2026-11-25.md), [importação/contas](qa-importacao-contas-2026-11-30.md) e [restauração](qa-backup-restauracao-2026-11-30.md).

## Critérios de conclusão da rodada de auditoria

Atualização da v1.9.106: o ponto 1 foi concluído com serviços simulados, conforme [cadastro IA e reinício](qa-ia-cadastro-reinicio-2026-11-30.md). Na v1.9.107, o ponto 2 ganhou evidência de ciclos/pré-requisitos e o ponto 3 recebeu correções e uma revisão representativa em 390/768/1280 px, com raiz de texto padrão/ampliada, conforme [interações e tipografia](qa-interacoes-tipografia-2026-11-30.md). Os limites restantes dos pontos 2, 3 e 4 seguem registrados, sem incluir novas funcionalidades:

1. **Concluído — cadastro editado pela IA e reinício da conta:** foi verificado o cenário de `mission.create` com edição de data, duração, horários e subtarefas; persistência e recibos foram conferidos antes/depois da limpeza integral em conta fictícia, incluindo retomada sem recriar a missão apagada.
2. **Interações restantes dos roteiros:** finalizar os ramos ainda parciais da matriz, incluindo arraste e estados obsoletos. O bloqueio de ciclo e a conclusão após pré-requisito já têm evidência manual na v1.9.107. Registrar evidência por cenário, sem converter verificação parcial em aprovação integral.
3. **Revisão visual final — cobertura representativa concluída, estados adicionais pendentes:** oito módulos conferidos em 390 px com texto padrão/ampliado; Configurações, Quartel General, Estudos e Finanças também em 768/1280 px. Corrigidos cortes em Configurações, Estudos e Quartel General. A v1.9.108 acrescentou os estados de erro dos quatro formulários financeiros, correção/envio e navegação por teclado, conforme [QA de Finanças](qa-financas-erros-foco-2026-12-01.md). A preparação local v1.9.109 acrescentou sessão de estudo e os três formulários de Corpo, conforme [Estudos e Corpo](qa-estudos-corpo-erros-foco-2026-12-09.md), sem publicação. A preparação local v1.9.110 ampliou a cobertura para disciplinas, criação/edição de blocos e ciclos de Estudos, incluindo meta decimal, validação sem alterar registros e 12 combinações de formulário/largura/texto, conforme [cadastros e planejamento](qa-estudos-cadastros-planejamento-2026-12-09.md). A preparação local v1.9.111 acrescentou trilhas e caderno de erros, incluindo metas, rascunhos, IDs distintos, recompensas e recarga, conforme [trilhas e erros](qa-estudos-trilhas-erros-2026-12-09.md), também sem publicação. A preparação local v1.9.112 revisou conclusão/arquivamento de revisões, histórico e indicadores de progresso, com 18 combinações de tela/texto e preservação na recarga, conforme [revisões e progresso](qa-estudos-revisoes-progresso-2026-12-09.md), sem publicação. Ainda falta percorrer todos os estados vazios, preenchidos, erro e foco dos demais módulos; os ícones/serviços simulados não comprovam a renderização/integração externa.
4. **Arquivo exportado:** confirmar o download e restaurar exatamente o arquivo baixado. A ausência do arquivo no ambiente de automação continua uma limitação concreta; não foi comprovada falha do aplicativo, nem foi declarada aprovação desse ciclo.

A decisão sobre competência histórica de despesas fixas permanece uma questão separada de comportamento do módulo financeiro; não deve ser alterada como efeito colateral desta auditoria.
