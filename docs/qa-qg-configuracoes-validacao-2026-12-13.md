# Quartel General e Configurações — validação pela interface

13/12/2026. Lote v1.9.116 sobre a v1.9.115. Complementa o relatório de bloqueio do mesmo dia: o navegador voltou e a validação do lote do PR #61 foi executada. Dados fictícios, autenticação/Firebase simulados e CSP bloqueando rede externa; sem conta principal ou restauração de backup.

## Formulários e dados

- Cadastro e edição de recompensas: título/nome vazio, custo 49 e duração 2.5 foram recusados. Os seis erros tiveram mensagem junto ao campo, `aria-invalid` e foco correto. Zero gravações, saldo 0, personalizadas vazias e overrides vazios após as tentativas inválidas.
- Fechar e reabrir o QG manteve os dois rascunhos corrigidos. Configuração oficial de Videogame salva como QA Videogame, 180 MT e 45 minutos.
- Personalizada QA Recompensa fictícia criada com 50 MT/15 minutos; depois definida como alvo e editada para 80 MT/20 minutos. O alvo recebeu o novo preço/título/duração. Histórico de resgates continuou vazio e saldo permaneceu 0; não houve compra.
- Após recarregar, documento inteiro salvo idêntico ao recarregado. Abrir e navegar por Configurações gerou zero novas gravações.
- Tab do título do cadastro alcançou custo; Esc fechou QG e Configurações. Os seis cenários de cada formulário mantiveram foco no primeiro campo inválido. Os labels ficaram separados das mensagens. A margem de rolagem local do QG foi ampliada para manter o rótulo visível ao focar o erro.

## Matriz visual

Larguras 390, 768 e 1280 px; raiz tipográfica 100% e 200%. Fonte Inter confirmada nos formulários.

- 24 telas do QG: Progressão, Coleção, Desempenho e Recompensas nas seis combinações. A área efetivamente aberta foi conferida pelo identificador do diálogo.
- 12 estados de erro: cadastro e edição de recompensas nas seis combinações, foco conferido após a mensagem.
- 18 telas de Configurações: Conta, Conexões e Backups nas seis combinações, área selecionada e foco do botão conferidos.
- Nenhum caso com largura do conteúdo maior que a área disponível do diálogo ou corpo medido. Em 390 px com texto ampliado, QG 341/341 px e Configurações sem extrapolação horizontal.

Parte dos primeiros cliques de automação não mudou a área solicitada; essas tentativas não foram usadas como aprovação. A matriz final foi operada pelo teclado, com checagem explícita da área ativa e do erro antes de medir.

![Cadastro de recompensa no celular](qa-images/qg-erro-mobile-2026-12-13.jpg)

![Texto ampliado no QG](qa-images/qg-erro-texto200-2026-12-13.jpg)

![Configurações no celular](qa-images/configuracoes-texto100-2026-12-13.jpg)

Prova: `qg-configuracoes-prova-2026-12-13.json`.

## Escopo e limites

O lote modifica somente feedback de campos de recompensa e sua rolagem de foco. Configurações não recebeu alteração de código. Os testes automáticos cobrem, entre outros, preservação de alvo/histórico, editor desatualizado, isolamento e erros da Agenda.

O cenário tinha campanha inicial, nenhuma medalha obtida, nenhum resgate e nenhum histórico de campanha; recompensas/alvo foram preenchidos pela interface. Coleções completas, campanhas antigas e gráficos com histórico extenso não foram homologados novamente. A cobertura descrita não é aprovação irrestrita de todos os estados do aplicativo.

Conexões e Backups foram abertos para conferir navegação/layout; não foram acionados login externo, autorizações, exportação ou restauração. Zoom integral, leitor de tela e ícones externos não homologados. Backup completo e integrações continuam pendentes, assim como os estados adicionais não descritos na matriz.
