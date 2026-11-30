# QA de importação de catálogo e contas — 30/11/2026

## Resultado e correção

Versão preparada: **v1.9.104**. Ao editar uma parte do catálogo, reservar seus valores, salvar os livros e perder a resposta de confirmação, voltar à fila ou fechar a importação exibia uma confirmação para descartar ajustes. Os campos já estavam preservados no servidor, mas eram tratados como rascunho local.

`ui/library_import.v1.js` agora considera ajustes descartáveis somente enquanto a parte está `pending`. Em `applying`, os valores reservados continuam bloqueados e recuperáveis pela fila. A retomada mantém a proteção contra duplicação. Rascunhos cuja gravação inicial falhou continuam exigindo confirmação para descarte.

Um teste novo reproduziu a falha antes da alteração (5 passaram, 1 falhou). Após a correção, foram acrescentadas três regressões: fechar/voltar após perda da confirmação, preservar confirmação de descarte antes da reserva e retomar valores reservados quando a transação do catálogo falha.

## Método e limites

- Código atual da aplicação e seus módulos, CSS compilado e fonte local, em prévia isolada.
- Interface operada pelo navegador; contas, Firebase e transporte HTTP da IA simulados. CSP com `connect-src 'none'`; nenhum cadastro ou login real foi usado nesta rodada.
- As duas partes iniciais do catálogo foram produzidas pelo Worker real com SQLite em memória. No navegador, as respostas de reserva/confirmação foram simuladas segundo o contrato; isto **não** comprova a integração HTTP com o Worker de produção.
- Prova visível dos documentos fictícios persistidos, separada da interface da aplicação. O cenário foi salvo e normalizado antes de comparar saldos e módulos.
- Na prova de duas abas, o armazenamento local e os eventos `storage` foram os nativos do navegador. Somente os serviços de autenticação e nuvem foram substituídos.

## Importação: interface e persistência

| Cenário | Evidência observada |
| --- | --- |
| Livro já na estante | Desmarcado e bloqueado; observação antiga preservada. |
| Formato ausente | Registro inicialmente bloqueado; escolha de Kindle e conferência liberam a seleção. |
| Edição final | Título `Título final <teste>` apresentado como texto; edição física de 321 páginas preservada. |
| Histórico explícito | Uma leitura anterior, sem data de conclusão inventada (`completedOn: null`). |
| Resposta de confirmação perdida | Cadastro persistido, botão “Retomar cadastro”; voltar à fila não oferece descartar os valores reservados. |
| Recarregar e retomar | A parte em “Cadastro iniciado” foi concluída sem novos livros ou novo histórico. |
| Segunda parte | Livro repetido da primeira parte bloqueado; apenas o quarto livro cadastrado. |
| Rascunho móvel | Cancelar o descarte manteve `Último livro revisado`. |
| Tela móvel | Viewport 390 × 844, largura do documento 390; botão de cadastro com limite inferior em 797,23 px, dentro da tela. Fonte computada do botão: Inter, 14 px. |
| Resultado final | Quatro livros, dois recibos de importação e uma leitura histórica. Biblioteca permaneceu aberta; ambas as partes na fila de concluídas. |
| Regressões de outros módulos | Nove missões, estudos, XP, moedas, combo e energia iguais à referência normalizada. |
| Conta secundária | Estante vazia própria; nenhum botão “Importar com IA”; tentativa direta pela ação de teste não abriu o diálogo nem gerou requisição à IA. Catálogo do proprietário preservado. |

## Contas independentes

- Conta não autorizada: mensagem com o UID fictício, conteúdo pessoal oculto.
- Conta secundária nova: formulário de perfil, nome “Sara fictícia”, linguagem feminina e campanha Marinha. Prévia “Aprendiz de Marinheira”.
- Uma missão própria cadastrada e salva. Estudos, Finanças, Corpo e Rituais abriram e fecharam pelos controles reais da interface.
- Troca para o proprietário: somente sua missão exclusiva apareceu. Retorno à conta secundária após recarregar: missão, nome e tema `navy` persistiram sem repetir a configuração do perfil.
- Segunda aba entrou na conta secundária enquanto a primeira mostrava o proprietário: a primeira ocultou o contêiner pessoal, esvaziou `#app` e apresentou “A conta mudou em outra aba. Entre novamente para continuar.”
- Prova dos documentos fictícios: missões e perfis separados; nenhuma requisição da conta secundária aos endpoints da IA nesta rodada.

## Recuperação

Com cinco cópias preservadas e uma versão local diferente da nuvem, o carregamento foi bloqueado com explicação do limite. “Limpar cópias após baixar” abriu uma confirmação explícita. Cancelar manteve as cinco cópias e os documentos de ambas as contas intactos.

O controle “Baixar cópia 1” foi acionado, mas a espera pelo arquivo terminou por limite do ambiente de automação, sem caminho de arquivo confirmado. Portanto **download, conteúdo do arquivo, limpeza confirmada e restauração não estão validados nesta rodada**. A inspeção alternativa da página interna de downloads foi recusada pela política do navegador e não foi contornada.

## Verificações de código

- `node --test ai/library_ui.test.mjs ai/library_import.test.mjs`: **14 passaram**. Inclui Worker/SQLite real para permissões, idempotência, reserva, transação/recibo, revogação, paginação e expiração; interface testada em memória para erros e troca de conta.
- `node --check test-support/browser_catalog_import.mjs`: passou. O roteiro recebeu a regressão de voltar à fila após confirmação perdida.
- `npm test`: **660 passaram**, nenhum falhou ou foi ignorado.
- Não houve alteração nas regras do Firestore ou nas permissões de acesso. O emulador de regras não foi repetido nesta rodada.

## Pendências para encerrar a auditoria

As interações acima não equivalem à execução integral dos 12 roteiros automatizados de navegador. Ainda faltam o fechamento dessa matriz, download/restauração de backup com arquivo confirmado e a revisão visual final nas larguras e estados restantes. A mudança de competência mensal de despesas fixas também continua dependendo da definição de comportamento registrada nas rodadas anteriores.
