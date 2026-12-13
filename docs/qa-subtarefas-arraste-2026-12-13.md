# Validação de subtarefas — 13/12/2026

Lote v1.9.113 baseado na v1.9.112 (`2aea2db`). Somente cenário fictício, autenticação e Firebase simulados, rede externa bloqueada por CSP. Nenhuma conta principal acessada e nenhum backup restaurado.

## Resultado

- `npm test`: 705 passaram, zero falhas, cancelados ou ignorados.
- Na interface, editar uma subtarefa e recriar a missão com o mesmo ID e conteúdo acionou o alerta de versão desatualizada. Os dados originais permaneceram e houve zero gravações.
- Remover a missão durante a edição também impediu o salvamento: IDs restantes 1, 3 e 4; zero gravações e nenhuma missão ressuscitada.
- O arraste HTML5 nativo da segunda alça até a primeira linha reordenou os registros para 202, 201. Nenhuma função de arraste do aplicativo foi chamada diretamente pelo teste.
- Arrastar a primeira alça até o cabeçalho, fora dos alvos, terminou com `dropEffect: none` e não alterou a ordem.
- Salvar e recarregar preservou a lista inteira de missões, inclusive os identificadores, os dois estados concluídos e `customFlag` de cada subtarefa. O documento salvo e o recarregado foram comparados integralmente e eram iguais.

As tentativas iniciais desta rodada não produziram `drop`. Um controle HTML5 simples funcionou no mesmo navegador. Na página direta do aplicativo, o gesto subsequente completou a reordenação sem alteração no código do produto. Não foi possível atribuir a causa das tentativas iniciais a uma falha específica do aplicativo ou da automação; elas não foram contadas como aprovação. O caminho desktop direto foi verificado; arraste por toque e outros navegadores não foram homologados nesta rodada.

## Escopo da correção

O lote limpa a origem transitória ao encerrar o arraste e rejeita o rascunho quando a missão foi removida/recriada. Atualiza a versão e a chave de cache do módulo. Não altera regras de XP, integrações, dados de produção ou restauração de backup.

Instrumentação de eventos e botões para simular concorrência existem apenas no cenário local de QA, não nos arquivos publicados do aplicativo.

![Ordem preservada após recarregar](qa-images/subtarefas-v113-2026-12-13.jpg)

Prova de estado: `subtarefas-v113-prova-2026-12-13.json`. O relatório de 11/12 documenta o bloqueio anterior, superado para o caminho desktop nesta rodada.

## Pendências independentes

Continuam pendentes a matriz visual dos módulos restantes, o ciclo completo de exportar/baixar/reimportar o mesmo backup em ambiente isolado e a homologação das integrações além das simulações. Este lote não conclui o pipeline inteiro.
