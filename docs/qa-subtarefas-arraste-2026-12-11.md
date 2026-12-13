# Subtarefas: arraste e editor desatualizado

Preparação local v1.9.113 sobre a versão publicada v1.9.112 (`2aea2db`). Rodada de 11/12/2026, somente dados fictícios; sem backup ou acesso à conta principal.

## Correções

- Encerrar um arraste limpa sua origem transitória. Antes, cancelar o gesto deixava um índice que poderia ser reutilizado por um drop posterior.
- Salvar exige que a missão ainda seja o mesmo objeto aberto no editor, além de manter suas subtarefas inalteradas. Isso bloqueia o rascunho antigo se a missão foi removida e recriada com o mesmo identificador e conteúdo. Troca de estado/conta e alteração concorrente das subtarefas já tinham proteção.
- Nenhuma regra de recompensa foi alterada.

## Evidência

`npm test`: **705 passaram**, zero falhas ou ignorados. Três regressões novas cobrem arraste cancelado/drop posterior, missão recriada e missão removida durante a edição. A ordenação por drag/drop continua coberta por teste de código, preservando identificadores e campos extras. `git diff --check` passou.

Na interface local de 1280 px, proprietário fictício `qa-subtasks-20261211`, foram abertas duas subtarefas já concluídas. Duas tentativas de arraste por coordenadas, em sentidos opostos, não mudaram a ordem. Isso **não comprova se o problema é do produto ou da automação**; o arraste físico permanece não homologado.

A alternativa por botão “Mover para cima” reordenou para:

1. `202` — Validar evidências — concluída — `customFlag: preservar-B`.
2. `201` — Conferir documentação — concluída — `customFlag: preservar-A`.

Salvar, recarregar e reabrir manteve toda a lista de missões idêntica ao documento salvo, inclusive IDs, conclusão e metadados. XP permaneceu 0 antes/depois. O Firebase e a autenticação eram simulados; solicitações externas bloqueadas pela página de QA.

![Ordem preservada no editor](qa-images/subtarefas-v113-2026-12-11.jpg)

## Bloqueio de liberação

**Não publicado. A v1.9.112 continua sendo a versão entregue.** Falta obter uma execução verificável do arraste HTML5 pela interface e conferir o cancelamento do gesto nessa mesma rota. Estados concorrentes novos foram testados em código; ainda falta evidência de interface com edição externa/remoção. Esta rodada não encerra todo o item 1 da matriz nem os demais itens do pipeline.
