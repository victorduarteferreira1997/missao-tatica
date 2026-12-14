# QG: históricos preenchidos e rótulos de abas

13/12/2026. Rodada isolada com código v1.9.116; correção visual preparada como v1.9.117. Dados totalmente fictícios, autenticação e Firebase simulados, rede externa bloqueada por CSP. Nenhum dado da conta principal acessado/alterado; nenhum backup restaurado.

## Cenários

Duas variantes reproduzíveis em `qa-seeds/`: campanha atual 3 com 5088 XP/nível 5 e campanha atual no máximo com 90000 XP/nível 15. Ambas têm duas campanhas anteriores (uma concluída, outra encerrada antes do máximo), um emblema, 14 missões com sete concluídas e 14 ciclos de foco.

As referências foram normalizadas e salvas pelo controle de QA antes da comparação, com duas gravações simuladas por variante. A semente partia de semana antiga e 230 MT: a regra existente transferiu 115 para a reserva e expirou os outros 115. Referência canônica: saldo semanal 0 e reserva 115. Esse rollover inicial não foi confundido com alteração causada pela navegação.

## Resultados funcionais

- Progressão atual: 5088 XP, nível 5, 26% rumo ao próximo nível, faltando 1712 XP. Carreira total 98088 XP e um Prestígio correspondente à campanha anterior concluída.
- Duas jornadas anteriores abertas pela interface, com títulos, estados, 21/3 medalhas e datas correspondentes. Datas ausentes continuaram como Data não registrada; nenhuma data foi estimada.
- Coleção atual parcial: 20/21 (Campanha Completa permanece bloqueada no nível 5). Coleção da carreira com as três campanhas e o emblema abertos. Variante no nível máximo: 21/21, coleção completa.
- Desempenho: tarefas 50%, 7/14 concluídas; foco médio 80%, 14 ciclos; 14 distrações, média 1.0 por ciclo; dois Pomodoros no dia fixo de teste. Barras dos sete dias e foco por tarefa preenchidos.
- Após as navegações e recarga, documento inteiro idêntico à referência em ambas as variantes; zero novas gravações na sessão recarregada. XP, moedas e históricos preservados.

42 verificações visuais: seis combinações de 390/768/1280 px × texto 100%/200% para progressão, duas jornadas, coleção atual, coleção da carreira e desempenho (36), mais coleção completa nas seis combinações (6). Sem extrapolação horizontal do diálogo.

## Defeito visual encontrado e correção

A captura de 390 px/texto 100% revelou Recompensas dividida como Recompensa + s. A largura total não extrapolava: apenas medir scroll não detectava esse problema. A grade aceitava uma coluna mínima de 6rem, insuficiente para o rótulo.

As duas regras da grade do QG em `planning_pilot.css` passam de mínimo 6rem para 8rem. Na escala padrão de 390 px, as quatro abas ficam em duas colunas. Não muda conteúdo, comportamento ou dados; atualiza versão/cache para v1.9.117.

Após a correção, as seis combinações foram repetidas para as abas: os quatro rótulos ocupam exatamente uma linha de texto, medidos por retângulos do conteúdo, sem rolagem horizontal. Em 390 px/texto 200%, usam uma coluna; em 768 px/texto 200%, duas. Não foi necessário alterar regras de indicadores, campanhas ou recompensas.

![Abas corrigidas e indicadores preenchidos](qa-images/qg-desempenho-preenchido-mobile-2026-12-13.jpg)

A captura anterior em `qg-abas-antes-2026-12-13.jpg` registra a quebra indevida. Prova de dados, indicadores, dimensões e rótulos: `qg-historicos-prova-2026-12-13.json`.

## Limites e próximo passo

A escala de 200% altera a raiz tipográfica; não é zoom integral. Ícones externos, leitor de tela e integrações não homologados. Navegação somente de leitura: não houve reinício, exclusão ou transição de campanha. As 42 verificações de dados ocorreram antes da correção de largura mínima; a correção CSS foi verificada nas seis combinações, sem alteração do JavaScript de negócio.

Essa rodada fecha os históricos preenchidos do QG descritos como pendentes no relatório v1.9.116. O próximo passo é o ciclo completo de exportar, baixar e reimportar o mesmo backup em ambiente isolado, seguido das integrações ainda simuladas. Não declara homologação de todos os estados possíveis do aplicativo.
