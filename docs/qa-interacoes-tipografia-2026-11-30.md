# QA de interações e ampliação de texto — 30/11/2026

Versão resultante: **v1.9.107**. Esta rodada corrige problemas de adaptação tipográfica e acrescenta evidência manual de dependências. Não encerra integralmente os 12 roteiros de interface.

## Método e alcance

Código atual em ambiente local isolado, fonte Inter local, CSS da aplicação e utilitários compilados. Fixture derivada de `browser_radar.mjs`, com quatro missões, quatro demandas e duas subtarefas concluídas com identificadores e campos adicionais. Serviços de autenticação, persistência e ícones externos simulados; nenhum login nem registro real foi utilizado. Data fixa da fixture: 22/10/2026.

A ampliação usa `html { font-size: 200% }`, passando a raiz de 16 para 32 px. **Não é zoom completo do navegador nem certificação WCAG.** Foram conferidas geometria dos diálogos, rolagem horizontal e cortes em botões/títulos visíveis. Não foram cobertos todos os estados preenchidos, de erro e de foco de cada módulo. A inicialização simulada de ícones não homologa os ícones reais do CDN em produção.

## Defeitos encontrados e correções

| Área | Antes | Correção e resultado |
| --- | --- | --- |
| Tipografia dos estilos atuais | Títulos e partes em `rem` cresciam, enquanto textos e controles com tamanho fixo em `px` permaneciam pequenos. | Tamanhos de fonte e entrelinhas fixas convertidos para `rem` em nove folhas carregadas, preservando o tamanho equivalente com raiz de 16 px. A família continua Inter; hierarquia de tamanhos foi preservada. |
| Configurações | Com texto ampliado, Conexões precisava de 146 px dentro de uma aba de 101 px; Backups precisava de 129 px. Havia sobreposição. | Grade adapta a quantidade de colunas ao espaço disponível e rótulos podem quebrar. No celular com raiz ampliada, as três abas passam a linhas próprias, com 304 px úteis cada, sem sobreposição. |
| Estudos | Botão de revisões tinha conteúdo de 295 px em uma área de 241 px. | Rótulo pode encolher e quebrar, enquanto o ícone conserva espaço. Resultado: largura de conteúdo e área iguais a 241 px. |
| Rotina diária | Com raiz ampliada, um seletor de status ultrapassava a tela, levando a largura do documento a 482 px para 375 px úteis; Concluídas também excedia sua área. | Conteúdo do cartão pode passar à linha seguinte; seletores respeitam a largura disponível, e cabeçalhos/subtarefas quebram linha. Documento final: 375/375 px, inclusive com concluídas e subtarefas abertas. |
| Quartel General | Abas, requisitos de patente e cartões fixos geravam excesso de largura; o diálogo chegou a 687 px de conteúdo em 341 px disponíveis. | Abas e métricas usam colunas adaptáveis; nomes, requisitos e botões quebram; blocos flexíveis podem passar à linha seguinte. As quatro áreas ficaram com 341/341 px no celular com texto ampliado. |

As mudanças de marcação em `app.html` acrescentam classes semânticas para esses ajustes. Não alteram regras de recompensas ou gravação de dados. Os endereços das folhas modificadas receberam a versão 1.9.107 para atualização do cache. A folha histórica `experience.v1.css`, não carregada por essa página, foi preservada.

## Revisão móvel final — 390 × 844 px

Valores abaixo são `clientWidth / scrollWidth` do diálogo, em px, após as correções. A igualdade significa ausência de excesso horizontal nessa medição, não aprovação de todos os elementos e estados do módulo.

| Módulo | Raiz 16 px | Raiz 32 px | Botões e títulos visíveis |
| --- | --- | --- | --- |
| Estudos | 388 / 388 | 388 / 388 | Sem cortes horizontais detectados |
| Biblioteca | 388 / 388 | 388 / 388 | Sem cortes horizontais detectados |
| Finanças | 388 / 388 | 388 / 388 | Sem cortes horizontais detectados |
| Corpo | 388 / 388 | 388 / 388 | Sem cortes horizontais detectados |
| Rituais | 356 / 356 | 324 / 324 | Sem cortes horizontais detectados |
| Recarga | 356 / 356 | 324 / 324 | Sem cortes horizontais detectados |
| Quartel General | 357 / 357 | 341 / 341 | Sem cortes horizontais detectados |
| Configurações | 368 / 368 | 368 / 368 | Sem cortes horizontais detectados |

Progressão, Coleção, Desempenho e Recompensas foram selecionados individualmente por teclado no Quartel General com raiz de 32 px. Cada área terminou com 341/341 px e sem cortes horizontais nos botões/títulos. Os textos podem ocupar mais linhas; por exemplo, o título Configurações quebra na tela estreita com texto ampliado. O conteúdo continua acessível por rolagem vertical.

## Tablet e desktop

Em 768 e 1280 px de largura, com raízes de 16 e 32 px, foram conferidas as telas iniciais de Configurações, Quartel General, Estudos e Finanças: **16 combinações**. Em todas, `scrollWidth` do diálogo foi igual ao `clientWidth`, sem cortes detectados nos botões/títulos visíveis e sem excesso horizontal no documento. Não foi percorrida cada aba de cada módulo nessas larguras.

## Interações de dependência

1. A missão B recebeu A como pré-requisito e a edição foi salva.
2. Ao tentar adicionar B como pré-requisito de A, a interface bloqueou o ciclo e exibiu a mensagem específica de dependência cíclica. A edição inválida foi descartada; A permaneceu sem dependências.
3. Tentar concluir B antes de A mostrou o aviso de pré-requisito pendente.
4. Depois de concluir A, B pôde ser concluída. Comprovante persistido: ambas concluídas, dependências de A vazias e dependência de B apontando para A.

Esse cenário fecha a evidência manual do bloqueio de ciclo e da liberação após conclusão do pré-requisito. Não demonstra todos os ramos recorrentes ou estados obsoletos do roteiro.

## Limitações ainda abertas

- **Arraste:** as tentativas não reordenaram as subtarefas, mas a captura do desktop mostrou outra aba em primeiro plano. A seleção visível da aba e entrada nativa ficaram indisponíveis neste ambiente. Não há evidência suficiente para atribuir a falha ao aplicativo. A reordenação pelas setas já foi validada na rodada anterior; arraste físico continua pendente.
- **Download:** um link estático de controle para JSON fictício, independente do exportador do aplicativo, também terminou sem evento de download observável. Isso limita a investigação, mas não prova a causa. Continua pendente baixar pelo aplicativo e restaurar exatamente o arquivo recebido; os testes de restauração anteriores não substituem esse ciclo.
- **Cobertura visual:** não foram homologados todos os estados de todos os módulos, ícones externos reais, zoom integral, leitores de tela ou navegadores diferentes.

## Verificação de código

`npm test`: **668 testes passaram**, zero falhas, cancelados ou ignorados. `git diff --check`: sem erros de espaço. Os ajustes foram examinados no diff para restringir a conversão às propriedades tipográficas e às regras de adaptação descritas. Nenhuma regra de backend, OAuth ou Firestore foi alterada. A rotina diária também foi reconferida na escala padrão: documento 375/375 px e cartão 357/357 px.

## Evidência visual

Configurações no celular com escala padrão:

![Configurações — 390 px, texto padrão](qa-images/configuracoes-mobile-2026-11-30.jpg)

Configurações no mesmo celular com raiz de texto ampliada para 200%:

![Configurações — 390 px, texto ampliado](qa-images/configuracoes-texto200-2026-11-30.jpg)

As margens externas pertencem à página de teste. Os dados exibidos são fictícios.
