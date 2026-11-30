# QA de restauração e retorno de erros — 30/11/2026

Continuação de `qa-importacao-contas-2026-11-30.md`. Versão preparada: **v1.9.105**.

## Correções

Um arquivo JSON quebrado abria o alerta com a mensagem do parser em inglês, por exemplo `Expected property name or '}' in JSON at position 2`. O aplicativo agora explica em português que é necessário selecionar um JSON válido exportado pelo Missão Tática e que os dados atuais foram mantidos.

A leitura do arquivo também não possuía tratamento de `FileReader.onerror`. Agora esse caso orienta selecionar novamente o arquivo ou tentar outra cópia. O retorno tardio respeita a sessão e não abre alertas na conta seguinte.

As verificações de titularidade, confirmação de substituição, cópias de recuperação e comprovantes de IA foram preservadas. Não houve mudança de regras ou permissões.

## Método

Código real da aplicação em prévia isolada, com Firebase e transporte de IA simulados e conexões externas bloqueadas. Os arquivos de upload são JSONs fictícios controlados, não arquivos baixados da conta do usuário. As ações de restauração foram realizadas pelo seletor de arquivos e botões reais da interface. Prova visível dos documentos fictícios permitiu comparar os dados persistidos.

## Resultados no navegador

| Cenário | Resultado observado |
| --- | --- |
| Cancelar restauração | Missões e Biblioteca idênticas à referência; nenhuma gravação adicional. |
| Confirmar backup próprio | Nove missões restauradas, incluindo “Missão recuperada do backup”; Biblioteca, XP, moedas, combo e energia preservados conforme o arquivo. |
| Recarregar após restaurar | Missão restaurada continuou visível. Uma cópia anterior ficou disponível para recuperação. |
| Backup de outra conta | Alerta de titularidade; dados da nuvem inalterados. |
| JSON quebrado | Mensagem em português validada após a correção, em desktop e em 390 px. Nenhuma confirmação de substituição. |
| Backup antigo sem titular | Confirmação específica adicional. Cancelar manteve a nuvem inalterada. Confirmar restaurou “Backup legado confirmado”. |
| Comprovantes de IA | O comprovante anterior `backupProof: 42` permaneceu junto de `legacyProof: 8`, vindo do backup antigo. |
| Falha fictícia de rede | Alerta de que a restauração ficou local e não foi confirmada na nuvem. Documento da nuvem anterior permaneceu intacto. |
| Recarregar após a falha | Aplicativo voltou ao documento da nuvem e ofereceu uma cópia de recuperação da alteração não sincronizada. |
| Tela móvel 390 × 844 | Sem rolagem horizontal; Configurações com 370 px de largura, dentro da tela. Botões principais com pelo menos 44 px de altura e fonte computada Inter, 14 px. |
| Fechar o alerta móvel | Foco retornou ao botão “Restaurar backup”. |

![Configurações e Backups em viewport móvel, com dados fictícios](qa-images/backup-mobile-2026-11-30.jpg)

## Verificações de código

Os dois testes novos falharam antes da correção: o primeiro encontrou a mensagem técnica em inglês; o segundo encontrou ausência de tratamento de falha de leitura.

- `node --test multiuser.test.mjs settings_workspace.test.mjs data_cleanup.test.mjs`: **60 passaram**. Inclui as regressões de arquivo inválido, falha de leitura e invalidação por troca de conta.
- `npm test`: **662 passaram**, nenhum falhou ou foi ignorado.
- A falha de leitura do sistema de arquivos foi simulada nos testes de código. No navegador foram testados arquivos próprios, estrangeiros, antigos e JSON inválido, além da falha de gravação na nuvem.

## Limites e pendências

O botão “Exportar backup” foi acionado, mas o navegador não forneceu um evento de download nem um caminho de arquivo dentro de seis segundos. Não houve mensagem visível de erro no aplicativo. Não se concluiu se a causa está no produto ou na automação. O teste de restauração usa arquivos fictícios preparados separadamente: **não representa uma validação completa de exportar e reimportar o mesmo arquivo baixado**.

A captura completa da tela móvel foi salva. Uma captura adicional com recorte do alerta terminou por limite interno do navegador; ela não foi usada como evidência gráfica.

A restauração e seus estados acima deixam de estar pendentes. Continuam pendentes a confirmação do arquivo exportado, o fechamento integral dos 12 roteiros de navegador e a revisão visual dos módulos e estados restantes. Não foi repetido login real nem acesso à conta de produção nesta rodada.
