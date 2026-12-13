# Rituais — cadastro, estados e persistência

Rodada de 13/12/2026. Preparação v1.9.115 sobre a publicada v1.9.114. Autenticação e Firebase simulados; CSP bloqueia conexões externas. Apenas dados fictícios, sem acesso à conta principal ou restauração de backup.

## Defeito e correção

Na interface anterior, cadastrar `2.5` XP gerou ritual com `2` XP, sem aviso. O cadastro usava `parseInt`, valores padrão para entradas vazias e limitação silenciosa de faixas.

Agora o cadastro exige nome, período válido, XP inteiro 0–100 e variação de HP inteira -100–100. Os valores iniciais continuam 10 XP e 0 HP; limpar um campo numérico exige corrigi-lo antes de salvar. Não muda rituais já cadastrados nem as regras de recompensa.

Erros ficam junto ao campo, com descrição associada, `aria-invalid` e foco no primeiro inválido. Editar remove a mensagem daquele campo; usar uma sugestão preenche e limpa erros sem criar o ritual. O label permanece estável. Cabeçalho, controles e preenchimentos locais preservam espaço com texto ampliado. Formulário numérico em uma coluna no celular; linhas de gestão e filtros do histórico permitem quebra.

## Interface

- Estado sem rituais, cadastro vazio e histórico vazio verificados nas seis combinações abaixo.
- Nome vazio, XP fracionado/101 e HP fracionado/-101: mensagem e foco no campo correto, zero gravações, nenhum ritual criado e bateria 45 preservada.
- Sugestão Beber água preenche nome, período, 10 XP e 5 HP, sem cadastrar automaticamente.
- Cadastro válido: QA Ritual noturno, Noite, 0 XP e -5 HP. Conclusão criou um único registro e reduziu a bateria 45 → 40; XP/moedas permaneceram 0.
- Cancelar arquivamento manteve Feito hoje desabilitado. Confirmar arquivamento e restaurar preservou o histórico e a conclusão diária; Feito hoje continuou desabilitado.
- Após recarregar, documento inteiro salvo idêntico ao recarregado, incluindo demais módulos.
- Tab após o erro de nome alcança Período. Fonte computada Inter em todos os cenários.

| Largura | Texto | Área útil / conteúdo |
| --- | --- | --- |
| 390 | 100% | 341 / 341 px |
| 390 | 200% | 309 / 309 px |
| 768 | 100% | 704 / 704 px |
| 768 | 200% | 672 / 672 px |
| 1280 | 100% | 879 / 879 px |
| 1280 | 200% | 1184 / 1184 px |

As seis combinações foram percorridas sem registros e depois com ritual concluído, histórico e gestão abertos, além do formulário com erro. Sem rolagem horizontal no corpo do diálogo.

![Erro no celular](qa-images/rituais-erro-texto100-2026-12-13.jpg)

![Texto ampliado no celular](qa-images/rituais-erro-texto200-2026-12-13.jpg)

Prova: `rituais-prova-2026-12-13.json`. As regressões verificam entradas inválidas sem mutação, limites válidos, XP zero, consumo de HP e conclusão diária única. O teste antigo de limitação silenciosa foi atualizado para exigir correção explícita antes do cadastro.

## Limites

A escala de 200% amplia a raiz tipográfica; não representa zoom integral do navegador. Leitor de tela e ícones externos não homologados. Não cobre todos os ramos de paginação, contas concorrentes ou integrações. Os demais estados visuais, backup completo e integrações continuam pendentes. O compartilhamento de quebra de linha no histórico conserva o comportamento da Recarga validado na v1.9.114.
