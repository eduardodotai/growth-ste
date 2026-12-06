# Product

<!-- impeccable:product-schema 1 -->

> Escrito em 06/12/2026 sem entrevista: o Eduardo pediu o trabalho de forma autônoma antes de dormir. Tudo marcado com *(inferido)* saiu do pedido e do plano original da Ste, não de uma resposta dele.

## Platform

web

(PWA instalável, pensada primeiro para celular e tablet.)

## Stack

delegated, com dois pontos fixos dados pelo Eduardo: banco e login no Supabase (projeto GROWTH) e publicação na Netlify. Escolha: Vite + React + TypeScript, SPA estática servida pela Netlify, Supabase JS no cliente, `motion` para animação, PWA com service worker. Motivo: deploy estático simples, funciona offline, e o motor de reajuste roda igual no navegador e numa futura Edge Function.

## Users

- **Stefanny (Ste)**, aluna da BSSM Português (Bethel School of Supernatural Ministry), revisando o 1º ano inteiro entre 14/12/2026 e 14/07/2027. Abre o app no celular ou tablet uma vez por dia, no "momento de estudo": vê o que é hoje, assiste uma aula ou gravação na plataforma da BSSM, lê a Bíblia e algumas páginas do livro, marca o que fez.
- **Eduardo**, quem montou e mantém; quer integrar o progresso dela ao assistente de IA dele numa v2 *(inferido do pedido de webhook/API)*.

## Product Purpose

Transformar o plano de revisão (que hoje é uma página do Claude) num app diário que se reajusta sozinho:
- leu mais páginas ou capítulos num dia inspirado → as metas dos próximos dias ficam mais leves;
- perdeu uma aula → ela vai para o próximo dia de respiro; se não houver, entra no sábado, com no máximo 2 aulas no sábado;
- tudo sem passar da data final.

Sucesso: a Ste termina a revisão no prazo sem precisar recalcular nada na mão, e sente que o app cuida do plano por ela.

## Positioning

Não é um planner genérico de hábitos: o plano é a revisão real da BSSM (64 aulas, 42 Papos de Mesa, 46 Sessões Principais divididas em partes, 7 livros com 1.571 páginas, trilha bíblica), já auditado item por item, e o reajuste respeita as regras dela (um vídeo por dia de segunda a sábado, domingo livre, dias de respiro, no máximo 2 aulas no sábado).

## Operating Context

- Os vídeos ficam na plataforma da BSSM (dashboard.bssm.net); o app só aponta o link e o trecho (ex.: "assista de 1:00 até 2:13").
- A Bíblia e os livros são físicos ou em outro app; o app só registra até onde ela leu.
- Uso de 1 a 3 minutos por dia, de manhã ou à noite, no celular; às vezes no tablet.
- O plano original salva progresso no Claude e permite baixar um backup JSON; o app importa esse backup.

## Capabilities and Constraints

- Conteúdo do plano copiado do artifact original (dados coletados na plataforma em dez/2026): aulas, Papos de Mesa, Sessões Principais, livros, trilhas bíblicas, gravações opcionais.
- Regras do plano: início 14/12/2026, término 14/07/2027 (editáveis); um vídeo por dia seg–sáb; domingo livre ou só livro; Natal e Ano-novo sem aula; ~1 dia de respiro a cada 6 semanas; Sessões Principais longas sem a 1ª hora de louvor.
- Regra nova pedida: sábado recebe no máximo 2 aulas para tirar atraso *(limite configurável, padrão 2)*.
- E-mail do Supabase no padrão: 2 e-mails por hora, só para membros do time do projeto. Login principal por e-mail e senha; código de 6 dígitos como alternativa.
- Indefinido: integração com assistente de IA (v2), lembretes por notificação (v2).

## Brand Commitments

- Referência visual dada pelo Eduardo e tratada como vinculante: Dribbble "Content Management Platform" (Awsmd). O que ele disse gostar: limpo, minimalista e moderno, e a paleta (lilás e rosa sobre cinza-claro e branco, preto como contraste).
- Português do Brasil em tudo.
- O Eduardo é exigente com front: UI/UX é marketing. Sem tela sóbria por preguiça.

## Evidence on Hand

- Plano original: `research/plano-original/` (HTML, JS com os dados, CSS).
- Referência visual: `research/referencia-dribbble.png`.
- Não há fotos, depoimentos nem números de uso. Não inventar.

## Product Principles

1. O plano cuida da conta; a Ste só diz o que fez.
2. Hoje primeiro: abrir o app = ver a porção de hoje e marcar em um toque.
3. Todo reajuste se explica: mostrar o que mudou de lugar e por quê, com desfazer.
4. Nunca passar da data final em silêncio; se não couber, avisar e oferecer saída.
5. Funciona offline e no celular, como app.

## Accessibility & Inclusion

Alvos de toque de 44 px, contraste AA, respeito a `prefers-reduced-motion`, textos legíveis no celular sem zoom *(inferido)*.
