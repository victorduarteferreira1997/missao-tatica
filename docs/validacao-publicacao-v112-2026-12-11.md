# Validação do lote v1.9.109–v1.9.112

Em 11/12/2026, o usuário autorizou publicar somente os ajustes aprovados e independentes das pendências. As rodadas anteriores foram mantidas locais porque estavam limitadas a validação sem publicação. Isso não significava que as versões tivessem entrado no ar.

## Base e comparação

Antes da publicação, `main` apontava para `6751fa241f291f787267d576366264757fb17f93` (PR #56). Seu conteúdo corresponde exatamente à base local `99e7fcd`: árvore `7eed2dd4331424eaa6b83756f868d98493b8068f`. Uma leitura HTTP pública, sem executar o aplicativo ou autenticar, confirmou `v1.9.108-form-field-feedback` no site.

O candidato de código é `ec365d0`, versão `v1.9.112`. O lote reúne os quatro commits locais posteriores à v1.9.108 e esta documentação de liberação.

| Área | v1.9.108 | Lote aprovado v1.9.112 |
| --- | --- | --- |
| Estudos e Corpo | Alertas separados de vários campos. | Erros junto ao campo, foco, rótulos persistentes e grades que acomodam texto ampliado. |
| Planejamento de estudo | Duração ajustada/truncada silenciosamente. | Rejeição de valor inválido antes de gravar, preservando o rascunho. |
| Ciclos/trilhas | Meta decimal truncada; zero da trilha virava 60. | Meta de 1,5 hora e meta zero preservadas; validação de duplicatas e referências. |
| Caderno de erros | Reenvio repetia registro/XP; perda de rascunho e exclusão imediata. | Limpeza após sucesso, continuidade de rascunho e confirmação de exclusão. |
| Revisões | Possibilidade de recompensa repetida; lista de hoje divergente dos contadores. | Conclusão única para o registro atual, dia local consistente e histórico preservado. |
| Progresso | Confiança ausente entrava como zero. | Pares válidos entram na média, mantendo zero explicitamente informado. |
| Identificadores de novos registros | IDs baseados apenas em instante em alguns caminhos. | IDs com componente aleatório para trilhas, erros e revisões; argumentos seguros nos botões. |

Não há alteração de regras Firestore, autenticação, permissões, contratos de backup ou migração em massa de dados. Os arquivos de produção modificados são `app.html`, dois módulos de interface e dois estilos; os demais arquivos são testes e evidências/documentação. Registros antigos não são reescritos para corrigir IDs duplicados.

## Validação repetida para publicação

- Base v1.9.108 em checkout separado: **672 testes passaram**.
- Candidato v1.9.112: **702 testes passaram**, zero falhas ou ignorados.
- Regras Firestore em projeto demonstrativo `demo-missao-tatica-phase1`: **12 testes passaram**. Nenhum banco real foi usado.
- `git diff --check`: passou.
- Interface local com proprietário fictício novo `qa-release112-20261211`, Firebase/autenticação simulados e solicitações externas bloqueadas: meta inválida mostrou erro; meta zero foi gravada; ciclo de 1,5 hora foi preservado; revisão de hoje concluída como Médio gerou uma única próxima etapa e retirou seu botão de conclusão; formulário de medidas vazio apontou o campo e, após corrigir para 70,5 kg fictícios, gravou cintura ausente como `null`.
- Após salvar e recarregar, os documentos relevantes de Estudos e Corpo e os saldos permaneceram idênticos: seis revisões, meta da trilha 0, ciclo 1,5 e medida 70,5. XP 635 antes/depois (200 iniciais + 35 da revisão + quatro bônus de medalha de 100 já previstos no jogo).
- Nova conferência de progresso em 390 px/texto 100% e 200%, e 1280 px/texto 100%: sem transbordamento horizontal ou cortes nos controles/indicadores medidos, após confirmar a renderização da aba. A matriz mais ampla anterior permanece nos relatórios de cada rodada.

[Comprovante resumido](evidencias-publicacao-v112-2026-12-11.json).

![Teste isolado do lote de publicação](qa-images/publicacao-v112-2026-12-11.jpg)

## Decisão e limites

**Lote aprovado para publicação como v1.9.112.** As pendências de arraste, estados adicionais da auditoria e exportar/baixar/reimportar o mesmo backup não são dependências dos arquivos alterados. Não há mudança nessas funcionalidades neste lote; elas continuam pendentes, sem alegação de homologação integral.

Publicar o código não exige acessar ou alterar a conta principal. A verificação de implantação deve usar o commit do GitHub Pages e uma leitura HTTP pública do arquivo e dos cinco recursos alterados, sem executar o aplicativo com sessão real. Uma eventual falha dessa implantação deve ser relatada como bloqueio, sem confundir merge com versão já servida.
