# Estudos e Corpo: erros, foco e formulários — 09/12/2026

**Preparação local v1.9.109. Não publicada.** Continuação direta do desenvolvimento neste Work, após suspender a etapa manual do backup. A restrição de não publicar foi mantida.

## O que mudou

Estudos e Corpo usavam alertas genéricos para orientar correções de campos. Agora o erro aparece junto ao campo, com `aria-invalid`, mensagem associada por `aria-describedby` e foco no controle correspondente. Se estiver dentro de uma seção recolhida, a seção abre. O tratamento já usado em Finanças foi reaproveitado, sem renderizar novamente a aplicação durante o erro.

No registro de estudo, a leitura por `parseInt` podia truncar decimais e converter valores inválidos de questões em zero pelo fallback `|| 0`. A validação agora exige duração inteira a partir de 5 minutos, contagens inteiras não negativas e acertos até o total. Confiança exige inteiro entre 0 e 5. A disciplina precisa corresponder a um cadastro existente. As entradas inválidas são rejeitadas antes de gravar sessões, revisões ou recompensas; as fórmulas para registros válidos continuam iguais.

O registro de estudo passou a usar um formulário com envio por Enter. Rótulos receberam tamanho e peso consistentes, com menos estilização em caixa alta. Os pares de campos usam colunas adaptáveis ao espaço e ao tamanho do texto. Na largura móvel padrão, o tipo de estudo passou de aproximadamente 140 px para 297 px úteis, permitindo ler “Leitura passiva” por inteiro.

Em Corpo, duração de treino, modalidade, intensidade, medidas e check-in indicam o campo a corrigir. A leitura de campos opcionais para na primeira falha, evitando que um segundo campo inválido roube o foco. Medidas vazias continuam ausentes; zero não passa a ser inventado. Check-in continua aceitando zero informado para sono e água, respeitando os limites existentes. Editar medidas ou check-in limpa os avisos do respectivo grupo; isso também se aplica ao par total/acertos de Estudos, sem limpar erros de outro formulário.

## Evidência pela interface

Ambiente local com conta artificial `qa-study-health-20261209`, dados fictícios, fontes e estilos da aplicação. SDKs e persistência simulados; conexões externas bloqueadas por CSP e pela instrumentação. Nenhum login real, registro pessoal, publicação ou participação de dot foi usado. Data fixa da fixture: 22/10/2026.

| Cenário | Resultado observado |
| --- | --- |
| Estudo sem disciplina | Erro junto à disciplina, foco no seletor, sem alerta sobreposto. |
| Duração 5,5 | Rejeitada com orientação de duração inteira; tópico e disciplina preservados. |
| 11 acertos para 10 questões | Foco em Acertos e abertura automática de Questões após recolher a seção. |
| Confiança depois = 6 | Foco no campo e abertura automática do contexto recolhido. |
| Corrigir e enviar por Enter | Uma sessão de leitura com 25 minutos, 10 questões e 8 acertos, mais três revisões vinculadas. |
| Tab e Shift+Tab | Circulação entre Registrar sessão e Fechar Estudos, mantendo o foco dentro do diálogo. |
| Treino com duração zero | Erro na duração; anotação e seleções preservadas. Corrigir para 30 e enviar por Enter criou um treino com a anotação. |
| Medidas vazias | Orientação junto ao peso. Preencher somente cintura removeu o aviso do grupo e registrou 90,5 cm com peso ausente (`null`). |
| Sono = 25 | Bloqueado com foco em Sono. Corrigir sono e água para zero registrou ambos como zero. |
| Recarregar | Permaneceram uma sessão, três revisões, um treino, uma medida e um check-in no banco simulado. |

Foi necessário conferir o comprovante após concluir a gravação assíncrona; uma leitura imediata ainda mostrava um snapshot anterior. A atualização posterior e a recarga confirmaram os três registros de Corpo.

Os ganhos por registro foram 43 XP na sessão de leitura, 40 no treino leve e 20 no check-in. O total final de 403 XP inclui também 300 XP de conquistas existentes: `estudante_tatico`, `operador_1_7_30` e `corpo_em_movimento`. Energia final: 82, após os efeitos de -8 e -10 dos registros válidos. Esses bônus não foram tratados como duplicação ou defeito. Os testes de código conferem separadamente ausência de efeitos nas tentativas inválidas.

## Layout e texto ampliado

Doze combinações: Estudos e Corpo em 390, 768 e 1280 px, com raiz CSS de 16 e 32 px. O estado de erro usado foi duração inválida. Em todas as combinações, `clientWidth` e `scrollWidth` do diálogo foram iguais, o foco chegou ao campo certo e não houve corte horizontal detectado nos botões, título ou mensagem de erro.

| Largura | Raiz | Estudos | Corpo |
| --- | --- | --- | --- |
| 390 px | 16 px | 388 / 388 | 388 / 388 |
| 390 px | 32 px | 388 / 388 | 388 / 388 |
| 768 px | 16 px | 719 / 719 | 719 / 719 |
| 768 px | 32 px | 687 / 687 | 687 / 687 |
| 1280 px | 16 px | 1022 / 1022 | 894 / 894 |
| 1280 px | 32 px | 1199 / 1199 | 1199 / 1199 |

Após ampliar o espaço mínimo das colunas, Estudos foi reconferido no celular com as duas raízes: uma coluna, larguras do diálogo ainda 388/388 px e foco correto. A seleção nativa pode abreviar opções extensas quando o texto é ampliado; não foi homologada leitura integral de todas as opções nesse estado.

Essa ampliação da raiz não é zoom completo do navegador nem certificação WCAG. A inicialização externa dos ícones continua simulada. Não foram homologados leitores de tela, todos os navegadores, integrações externas ou todos os demais formulários de Estudos.

![Estudos no celular, erro junto à duração, com dados fictícios](qa-images/estudos-erros-mobile-2026-12-09.jpg)

## Verificação de código

`npm test`: **679 passaram**, zero falhas, cancelados ou ignorados. Sete regressões novas cobrem erros sem efeitos colaterais, correção e vínculos de revisão, treino inválido com dados preservados, medidas opcionais, check-in com limites/zeros, limpeza de avisos relacionados e abertura de seção recolhida. `git diff --check`: sem erros.

A engine parcial de Corpo passou a instalar o mesmo tratamento de erros da aplicação. A verificação de integridade foi atualizada para a nova versão de cache do módulo compartilhado. Não houve alteração nas fórmulas de recompensa, regras de backend, OAuth ou Firestore.

## Limites restantes

O ciclo completo do backup permanece pendente, com o diagnóstico anterior preservado. A participação manual foi interrompida a pedido do usuário; não foi declarada conclusão do download/reimportação. Permanecem também a revisão de outros formulários de Estudos, estados adicionais dos módulos e arraste físico. As alterações desta rodada estão somente no checkout local e não foram enviadas ou publicadas.
