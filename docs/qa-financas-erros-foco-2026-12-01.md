# QA de erros e foco em Finanças — 01/12/2026

Versão resultante: **v1.9.108**. Continuação da revisão de estados de erro, formulários preenchidos e navegação por teclado. Esta evidência cobre Finanças; não encerra os estados pendentes dos demais módulos.

## Problema observado

No cadastro de gasto da v1.9.107, enviar sem descrição abria um alerta genérico. Após fechar o alerta, o foco voltava ao botão Registrar gasto, sem indicar o campo a corrigir. O mesmo padrão era utilizado para valores inválidos, origem de receita, nome da conta e descrição do diário. A revisão de compra preservava os dados ao voltar, mas o foco terminava no botão de fechar Finanças.

## Correção

- Mensagem aparece junto ao campo inválido, com borda de erro e foco nesse campo, sem abrir outra janela.
- A associação usa `aria-invalid`, `aria-describedby` e uma mensagem com `role="alert"`. Os campos obrigatórios também recebem `required`; a validação do aplicativo continua controlando o envio com `novalidate`.
- Ao editar, o aviso daquele campo é removido; os demais campos e suas seleções são preservados. A validade é conferida novamente ao enviar.
- A mensagem fica fora do rótulo do campo. Textos são atribuídos com `textContent`, sem interpretar HTML.
- O tratamento não renderiza novamente a aplicação, não grava dados e não altera saldos ou recompensas. Se o campo ou seu contêiner de erro não existe, mantém o alerta como alternativa de orientação.
- Voltar da revisão de compra devolve o foco ao valor do gasto e conserva descrição, valor, categoria e contexto.

O tratamento visual compartilhado foi acrescentado a `ui/form_dialogs.v3.js` e `ui/mission_feedback.v1.css`. Nesta rodada, somente os quatro formulários financeiros passaram a utilizá-lo. A versão de cache dos dois arquivos foi atualizada em `app.html`.

## Método

Aplicação atual servida localmente, com fonte Inter e estilos da aplicação. Fixtures derivadas de `browser_radar.mjs`; dados financeiros fictícios, data fixa 22/10/2026 e serviços de autenticação/persistência simulados. A instrumentação local apresenta os dados de teste e bloqueia conexões externas. Não foi utilizado login real nem alterado qualquer registro pessoal.

A ampliação de texto usa raiz CSS de 16 → 32 px (`font-size: 200%`). Não equivale ao zoom completo do navegador e não representa certificação WCAG. A inicialização externa dos ícones continua simulada; essa evidência não homologa o CDN real.

## Cenários de interface

| Cenário | Evidência observada |
| --- | --- |
| Gasto sem descrição | Mensagem Informe a descrição do gasto junto ao campo, foco em `var-desc`, `aria-invalid=true`, sem alerta sobreposto. |
| Gasto com valor zero | Mensagem de valor mínimo R$ 0,01, foco em `var-amount`; descrição preenchida mantida e aviso anterior removido após edição. |
| Receita sem origem | Mensagem junto a `inc-desc`, com foco no campo. |
| Receita com valor negativo | Mensagem junto a `inc-amount`, com foco no valor e origem mantida. |
| Conta fixa sem nome | Mensagem junto a `fix-desc`, com foco no campo. |
| Diário sem descrição do acontecimento | Mensagem junto a `mj-event`, com foco no campo. |
| Corrigir e enviar por Enter | Gasto fictício de R$ 12,34 apareceu uma vez no histórico. Formulário continuou aberto, campos enviados limpos e seleções preservadas. |
| Tab no último controle | Exportar planilha → Fechar Finanças, permanecendo dentro da janela. |
| Shift+Tab no primeiro controle | Fechar Finanças → Exportar planilha, permanecendo dentro da janela. |
| Esc | Finanças fechou; foco voltou ao menu Módulos. |
| Revisão de compra de R$ 180 | Janela de revisão abriu; Voltar ao formulário preservou descrição, R$ 180, Educação e Planejado, sem criar gasto; foco final no valor após a correção. |

A gravação acima foi confirmada na interface do ambiente simulado. Não comprova transporte ou persistência no Firestore real. Os testes de código também verificam que tentativas inválidas não gravam nem alteram os dados financeiros ou do jogo.

## Layout do estado de erro

O estado de erro no formulário de gasto foi conferido nas seis combinações abaixo. Em todas, o foco chegou ao campo correspondente e não houve corte horizontal detectado nos botões ou na mensagem de erro.

| Largura | Raiz de texto | Diálogo clientWidth / scrollWidth | Área de conteúdo clientWidth / scrollWidth |
| --- | --- | --- | --- |
| 390 px | 16 px | 388 / 388 | 373 / 373 |
| 390 px | 32 px | 388 / 388 | 373 / 373 |
| 768 px | 16 px | 719 / 719 | 704 / 704 |
| 768 px | 32 px | 687 / 687 | 672 / 672 |
| 1280 px | 16 px | 894 / 894 | 879 / 879 |
| 1280 px | 32 px | 1199 / 1199 | 1184 / 1184 |

A revisão da compra com raiz ampliada também coube em 325/325 px, sem corte horizontal nos botões. O conteúdo usa rolagem vertical quando necessário. Não foi executada a mesma matriz completa para cada formulário financeiro.

![Gasto com erro junto ao campo — celular e dados fictícios](qa-images/financas-erros-mobile-2026-12-01.jpg)

As margens externas pertencem à página de teste.

## Verificação de código

`npm test`: **672 testes passaram**, zero falhas, cancelados ou ignorados. Quatro regressões novas cobrem: campos obrigatórios sem efeitos colaterais, valores inválidos preservando o rascunho, limpeza isolada do aviso e cadastro único após correção. A regressão existente de Voltar ao formulário passou a conferir o foco no valor. `git diff --check`: sem erros.

A conferência de integridade foi atualizada para a versão de cache do módulo compartilhado e para reconhecer seus handlers instalados no objeto `target`. A engine parcial de Finanças passou a instalar o mesmo tratamento de campo usado na aplicação. Não foram alteradas regras de cálculo, arredondamento, classificação de compras, bônus, autenticação ou backend.

## Pendências preservadas

Estados de erro/foco dos demais módulos continuam em revisão. Arraste físico e o ciclo de baixar/reimportar exatamente o backup recebido continuam sem homologação; esta rodada não os repetiu nem os declarou concluídos. A política de competência histórica das despesas fixas permanece fora deste ajuste.
