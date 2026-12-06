# Maná v2: o que vem depois

A v1 resolve o dia a dia: hoje, plano, leituras, progresso, conta e reajuste automático. A v2 junta o Maná aos seus assistentes e tira a Ste da obrigação de abrir o app para tudo.

## 1. API e webhook para os assistentes (Muse, grokbot e os outros)

**Objetivo:** a Ste fala "terminei a aula de hoje" ou "li até a página 80" no assistente, e o Maná atualiza o plano. O assistente também pode perguntar "o que tenho hoje?".

**Como:**
- Uma Edge Function no Supabase (`/functions/v1/mana`) que reaproveita o mesmo motor do app (`src/engine`, já é TypeScript puro, sem tela).
- Tabela `api_tokens` (hash do token, dono, nome do assistente, escopos, último uso). A Ste gera um token em Ajustes → Assistentes, com um nome ("Muse") e pode revogar quando quiser.
- Rotas:
  - `GET /hoje` → peça do dia, leitura do dia, status ("tudo em dia", "1 peça remarcada").
  - `POST /aula/feita` → marca a peça de hoje (ou uma específica).
  - `POST /leitura` → `{ "livro": { "pagina": 80 } }` ou `{ "biblia": { "capitulos": 3 } }`.
  - `POST /nao-vou-conseguir` → `{ "dia": "2026-12-16", "escopo": "aula" | "dia", "recuperar": "respiro" | "sabado" }`, devolve as opções e o que muda antes de confirmar.
  - `GET /semana` → resumo da semana para um "bom dia" do assistente.
- Toda escrita usa a mesma função `save_study_state` (com revisão), então app e assistente nunca se atropelam. O histórico marca "pelo assistente" (o campo `source = 'api'` já existe na tabela `activity`).
- **Webhook de saída:** o Maná avisa o assistente quando algo muda (ex.: "a aula de amanhã é dobrada"), assinado com HMAC para o assistente conferir que veio do Maná.
- Formato pronto para virar ferramenta MCP depois: as mesmas rotas descritas como tools.

## 2. Lembretes
- Notificação no celular no horário que ela escolher ("hora da porção"), via Web Push (funciona no iPhone com o app instalado na tela inicial, iOS 16.4+).
- Resumo de domingo à noite: o que vem na semana e se tem porção dobrada.

## 3. E-mail próprio
- SMTP próprio (Resend) para os e-mails saírem em português, com a marca, e sem o limite de 2 por hora. Modelos já prontos em `supabase/emails/`.

## 4. Melhorias no plano
- Anotações por aula (o que marcou, versículo, frase), com busca.
- Marcar o minuto em que parou num vídeo longo.
- Relatórios dos livros: lembrete com prazo quando ela termina um livro.
- Exportar o plano para o calendário (arquivo .ics) com as peças do mês.

## 5. Para a equipe
- Painel simples para você ver o andamento dela (só leitura, com permissão dela).
- Testes automáticos rodando a cada publicação (já existem 17 testes do motor e 2 fluxos completos no navegador).

## Ordem sugerida
1. API + token + rotas `GET /hoje` e `POST /aula/feita` (o que mais economiza toque).
2. Lembrete diário.
3. SMTP próprio.
4. O resto conforme o uso real dela.
