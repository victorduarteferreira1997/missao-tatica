# QA de cadastro editado pela IA e reinício — 30/11/2026

Versão preparada: **v1.9.106**. Fecha o primeiro ponto da matriz de conclusão, com os limites de simulação abaixo.

## Defeito reproduzido e correção

Na v1.9.105, editar o título de uma proposta e acionar “Voltar à fila” apagava os ajustes sem confirmação. Reabrir a revisão mostrava novamente o título original. Fechar o diálogo e trocar o filtro também podiam remover a revisão.

Na v1.9.106, sair de uma revisão pendente modificada exige confirmação. Cancelar mantém os campos. Troca de filtro, nova revisão e recusa pela lista ficam bloqueadas enquanto há um editor aberto. Uma confirmação antiga é invalidada pelo reset de sessão.

Valores já reservados não são tratados como rascunho descartável. Fechar após uma confirmação perdida continua permitindo retomar o cadastro sem uma confirmação falsa de descarte.

O foco da confirmação permanece no diálogo superior, em “Cancelar”, em vez de ser redirecionado ao campo coberto pelo diálogo.

## Ajuste de interface

No celular, o botão “Confirmar e cadastrar” tinha 37 px de altura. Os controles da revisão agora seguem o mínimo de 44 px usado no aplicativo. Os campos usam o estilo compartilhado dos formulários: Inter, 16 px no viewport móvel observado. Fechar, voltar e confirmar foram medidos com 44 px de altura. A lista e o filtro receberam o mesmo mínimo de área de interação.

Frame de 390 × 844 px: documento com 390 px de largura; diálogo com largura interna e largura de conteúdo iguais, 349 px. Nenhuma rolagem horizontal observada. Cancelar o descarte preservou “Rascunho móvel preservado”.

![Revisão móvel após cancelar o descarte](qa-images/ia-cadastro-mobile-2026-11-30.jpg)

A captura está na posição de rolagem mantida após o retorno ao editor. Uma primeira captura coincidiu com a animação de fechamento da confirmação e foi substituída pela captura estável, após conferir que a confirmação já não estava no DOM.

## Método

Aplicação real, fixtures fictícias e serviços de autenticação/Firebase/IA simulados; CSP bloqueando conexões externas. A reserva e a confirmação da proposta foram simuladas conforme o contrato do cliente, enquanto o formulário, a criação da missão, a persistência transacional local simulada, a limpeza e a verificação dos recibos usaram os handlers reais da aplicação.

Não se trata de homologação HTTP com o Worker de produção, nem de acesso à conta real do usuário. Os ícones externos também foram simulados. A rodada anterior e os testes de código continuam sendo evidência separada para os contratos do Worker.

## Cadastro editado e persistência

| Verificação | Resultado observado |
| --- | --- |
| Descartar ajustes | Voltar e Esc abriram a confirmação. Cancelar preservou os campos; foco inicial em `confirmation-cancel`. |
| Controles da lista | Filtro e botão de revisar a proposta ficaram desabilitados enquanto o editor estava aberto. |
| Duração inválida | Zero foi rejeitado, com explicação de 5 a 240 minutos. Nenhuma reserva foi gerada por essa tentativa. |
| Valores finais | Título aparado “Missão editada no navegador”, categoria Trabalho, semana de 26/10 e terça-feira 27/10. |
| Horários sincronizados | Duração 60 levou o fim a 10h a partir das 9h; início 10h levou o fim a 11h; fim 11h15 ajustou a duração para 75 minutos. |
| Subtarefas | Duas linhas com espaços e uma linha vazia viraram “Primeiro passo” e “Segundo passo”, sem subtarefa vazia. |
| Reserva | Uma requisição de reserva, contendo os valores finais normalizados. |
| Confirmação perdida | Missão salva, revisão bloqueada e botão “Retomar cadastro”. Fechar não pediu descartar os campos já reservados. |
| Documento persistido | Duas missões no total, incluindo a anterior. Nova missão com 75 min, 10h–11h15, categoria e data corretas, duas subtarefas e comprovante da aplicação. |
| Módulos independentes | Estudos, Biblioteca, Finanças e Corpo iguais à referência normalizada. |
| Recarregar | Ao navegar para terça 27/10, a missão editada continuou visível. |

## Reinício e retomada após a limpeza

1. Gerenciar dados → Selecionar tudo → Revisar limpeza apresentou a confirmação de reinício integral. A conta e todos os registros são fictícios.
2. Após confirmar, a interface só anunciou o reinício depois da gravação e pediu configuração de perfil.
3. Perfil “Novo proprietário fictício”, linguagem masculina e campanha Grega foram salvos. Zero missões no documento da nuvem.
4. Os dois comprovantes permaneceram: o inicial `fixtureProof` e o comprovante da proposta aplicada. O identificador da missão apagada permaneceu no recibo, sem recriar a missão.
5. Depois de recarregar, a proposta continuou em “Cadastro a concluir”, com os valores finais reservados.
6. “Retomar cadastro” reconheceu o comprovante: “Cadastro já confirmado. Nenhuma missão duplicada.” Continuaram zero missões, comprovantes e perfil preservados.
7. Nova recarga manteve as missões antigas ausentes e não reabriu a configuração do perfil.

O cenário foi intencionalmente encadeado com uma resposta de confirmação perdida: havia uma proposta legítima ainda em `applying` para retomar depois da limpeza, sem alterar artificialmente uma proposta aceita para pendente.

## Testes e roteiro

- Seis novos testes em `ai/proposals_draft_ui.test.mjs`. Antes da correção, quatro falharam e dois passaram. Depois, todos passaram.
- Cobrem revisão inalterada; descarte explícito; campos inválidos/gravação inicial falha; bloqueio de ações da lista; valores reservados após confirmação perdida; invalidação de uma confirmação antiga.
- `npm test`: **668 passaram**, nenhum falhou ou foi ignorado, após os ajustes finais de interface.
- `test-support/browser_radar.mjs` agora cancela e confirma explicitamente o descarte após mudar o dia da proposta. `node --check` passou; isso não é uma execução integral do roteiro.

## Próximos pontos

O primeiro ponto da matriz foi concluído neste ambiente isolado. Restam: fechar os outros ramos de interação da matriz, concluir a revisão visual representativa e confirmar o arquivo exportado. O download não foi repetido nesta rodada; sua limitação continua registrada no relatório de restauração.
