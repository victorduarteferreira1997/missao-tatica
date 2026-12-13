# Recarga — estados, erros e texto ampliado

Rodada isolada de 13/12/2026, preparação v1.9.114 sobre a publicada v1.9.113. Autenticação e Firebase simulados; CSP bloqueia conexões externas. Dados inteiramente fictícios. Nenhum acesso à conta principal ou restauração de backup.

## Defeitos reproduzidos e corrigidos

1. Duração `2.5` era salva como `2`, sem informar a conversão. O cadastro usava `parseInt` e limitava valores fora da faixa silenciosamente. Agora exige duração inteira 1–240, HP inteiro 1–100 e XP inteiro 0–100; XP opcional vazio continua 0. Valores inválidos não criam ações nem mudam saldos.
2. Nome vazio abria alerta separado. Agora nome, duração, HP e XP têm mensagem junto ao campo, `aria-invalid`, descrição associada e foco no primeiro erro. Corrigir o campo remove a mensagem sem apagar o rascunho. Mensagens ficam fora do label para manter o nome acessível estável.
3. Em 390 px com raiz tipográfica a 200%, bateria, filtros e histórico ultrapassavam a área útil: 375 px de conteúdo para 309 px disponíveis. A quebra de linha e o formulário em uma coluna corrigem o corte. Cabeçalho, botão Fechar e preenchimentos locais preservam espaço útil com texto ampliado.

## Interface e persistência

- Bateria completa: opções de registro desabilitadas e explicação visível.
- Histórico vazio: orientação de ausência de registros e filtros acessíveis.
- Nome vazio, duração fracionada, HP 101 e XP fracionado: erro e foco no campo correto; zero gravações e nove ações originais preservadas.
- Cadastro válido: `QA Pausa de leitura`, 7 minutos, 10 HP e XP vazio → 0. A ação aparece ao escolher Todas.
- Registrar a pausa: um registro de 7 minutos e +10 HP. Bateria fictícia 45 → 55; XP e moedas permaneceram 0.
- Recarregar: documento inteiro salvo idêntico ao recarregado, incluindo ações, histórico e demais módulos.
- Tab após o erro no nome alcança Quando usar. Fonte computada Inter nos seis cenários.

| Largura | Texto | Área útil / conteúdo após correção |
| --- | --- | --- |
| 390 | 100% | 341 / 341 px |
| 390 | 200% | 309 / 309 px |
| 768 | 100% | 704 / 704 px |
| 768 | 200% | 672 / 672 px |
| 1280 | 100% | 879 / 879 px |
| 1280 | 200% | 1184 / 1184 px |

Nos seis cenários, formulário com erro e histórico preenchido abertos, sem rolagem horizontal no corpo do diálogo. Histórico vazio foi conferido nas seis combinações antes da criação. A medição final foi repetida após os ajustes de cabeçalho.

![Erro no celular](qa-images/recarga-erro-mobile-2026-12-13.jpg)

![Texto ampliado no celular](qa-images/recarga-erro-texto200-2026-12-13.jpg)

Prova: `recarga-prova-2026-12-13.json`. Testes de regressão verificam ausência de mutação/gravação com entrada inválida e salvamento dos limites válidos com XP opcional.

## Limites e continuidade

Escala da raiz tipográfica, não zoom integral do navegador. Ícones externos simulados, sem homologação de CDN ou leitor de tela. Não cobre integralmente arquivamento/restauração/paginação da Recarga, já existentes e sem mudança de regra nesta rodada. A revisão de Rituais e dos demais módulos, o ciclo completo de backup e as integrações continuam pendentes. Nenhum destes itens foi declarado aprovado por esta evidência.
