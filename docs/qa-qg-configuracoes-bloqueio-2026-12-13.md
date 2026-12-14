# Quartel General e Configurações — preparação e bloqueio

Atualização: o bloqueio do navegador foi superado para este lote. Ver `qa-qg-configuracoes-validacao-2026-12-13.md`. O restante deste arquivo preserva o registro da preparação anterior.

Rodada de 13/12/2026. Base publicada v1.9.115. Preparação v1.9.116-qg-feedback-local: não aprovada para publicação.

## Bloqueio observado

A interface de automação retornou `Browser turn ended or cleanup is in progress`. Após reiniciar o cliente, o navegador 1 foi informado como indisponível; o inventário retornou `apps: []` e `browsers: []`. Nenhuma tela do novo cenário foi aberta ou operada nesta rodada. Não é um erro de login nem uma falha comprovada do Missão Tática.

O cenário round16, com dados fictícios e serviços simulados, foi preparado localmente, mas não executado pela interface. Não houve acesso à conta principal, restauração de backup ou publicação deste lote.

## Código preparado

Nos formulários de criação e configuração de recompensas, a validação existente abria somente alertas gerais. A preparação reutiliza o feedback comum dos demais formulários:

- Nome/título, custo e duração têm mensagem junto ao campo e indicação acessível de erro. O helper comum é responsável pelo foco e abertura de seções recolhidas.
- Os labels ficam separados das mensagens, preservando seus nomes acessíveis.
- Digitar limpa a mensagem daquele campo; salvar rejeita o primeiro inválido na ordem do formulário.
- Guardas de editor desatualizado permanecem antes da validação. Regras de preço, duração opcional, saldo, alvo e resgate não mudam.
- Controles ganham altura mínima e largura mínima flexível; o resultado visual precisa de homologação.

As duas regressões novas verificam indicação do campo inválido sem persistência, preservação de rascunho, alvo, saldos e histórico. Os adaptadores de testes que renderizam o QG foram atualizados para fornecer o helper visual já instalado na aplicação.

`npm test`: **711 passaram**, zero falhas, cancelados ou ignorados. `git diff --check`: sem erros. Isso não substitui a validação visual bloqueada.

## Configurações

Nenhum código alterado neste módulo. Os 14 testes existentes cobrem preservação de navegação/dados sem gravação, três áreas, controles do proprietário, roteamento de ações, rolagem, estado da Agenda, bloqueio de repetição, mensagem de falha, limpeza/retorno, cancelamento de restauração, rejeição de arquivo de outra conta e descarte de resposta tardia ao trocar sessão. São testes isolados de código; não comprovam download real nem conexão externa.

## Próxima validação obrigatória

1. Recuperar um navegador de teste disponível.
2. Operar as quatro áreas do QG e as três de Configurações em 390/768/1280 px, texto 100%/200%, cobrindo estados vazios, preenchidos e erros.
3. Conferir pela interface mensagens, foco/Tab/Esc, rascunhos, salvamento e recarga das recompensas, com saldos e histórico fictícios.
4. Publicar somente se o lote passar. A v1.9.115 permanece a última versão publicada nesta rodada.

Backup completo e integrações continuam pendências independentes. Não foram marcados como concluídos.
