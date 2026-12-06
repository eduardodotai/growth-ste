# Pendências do Maná (para resolver de manhã)

Ordem pela importância. Cada item diz o que é, por que importa e o que preciso de você.

## 0. ~~Abrir o site para a Ste~~ (feito em 06/12)
- O login da equipe da Netlify foi desligado **só no site mana-estudos** (era o único site da equipe; a regra da conta continua valendo para sites novos). Qualquer pessoa com o link vê a tela de entrar; os dados continuam fechados por conta.

## 1. Trocar os dois tokens que vieram no chat
- **O que é:** o token do Supabase (`sbp_…`) e o da Netlify (`nfp_…`) foram colados na conversa.
- **Por que importa:** quem tiver esses tokens controla a conta inteira (todos os projetos, não só o Maná).
- **O que preciso:** você revoga os dois e cria novos se quiser que eu continue publicando.
  - Supabase: supabase.com/dashboard/account/tokens
  - Netlify: app.netlify.com/user/applications#personal-access-tokens
- Eles não estão em nenhum arquivo do projeto; ficaram só numa pasta temporária desta sessão.

## 2. ~~Conta da Ste~~ (feito em 06/12)
- Conta criada com o e-mail da Ste (já confirmada). A senha é ela quem cria: o e-mail "Reset Password" do Supabase foi enviado às 19h44 de 06/12 e o link vale 1 hora. Se expirar, ela toca em "Esqueci a senha" no app.
- O e-mail chega porque o endereço dela é a dona da organização no Supabase (o servidor grátis só entrega para quem é da organização). Pode cair no lixo eletrônico do Hotmail.
- Cadastro de contas novas fechado no Supabase ("Sou nova aqui" não cria mais conta).

## 4. Conferir no iPhone da Ste
- Abrir o link no Safari → Compartilhar → "Adicionar à Tela de Início". Abre em tela cheia, com o ícone do Maná.
- O link de "esqueci a senha" abre no Safari, não no app instalado. Ela troca a senha no Safari e depois entra no app normalmente.

## 5. Dados vindos do plano original
- Se a Ste já marcou algo no plano antigo (o artifact), ela pode baixar o backup lá e restaurar no Maná (primeiro acesso ou Ajustes → Seus dados). Testado com backups das versões 2 e 3 do plano.

## 6. Limpeza de design (sem pressa, não afeta a Ste)
- O verificador de design aponta 91 avisos leves: tamanhos de letra, cores e raios escritos direto no código que ainda não estão na escala do `DESIGN.md`. Nada quebrado; é arrumar a casa para mudanças futuras ficarem consistentes.
- O `DESIGN.md` também registra 3 diferenças com a direção original: a aula não "voa" até o novo dia ao remarcar (só a data vira letra por letra), a aba ativa é lilás e não preta, e o concluir é pílula e não botão redondo.

## Coisas que decidi sozinho (você pediu autonomia)
- **Nome:** Maná, "Uma porção por dia". Fácil de trocar em `src/lib/brand.ts`.
- **Recuperação:** por padrão a aula perdida vai para o próximo dia de respiro; quando é ela que avisa "hoje não vai dar", o app mostra lado a lado a opção de porção dobrada no sábado (no máximo 2 aulas, ajustável para 1 ou 3).
- **Tela Hoje como "set list":** o card preto mostra uma peça por vez (aula → Bíblia → livro). Ao marcar "Feito" ou "Lido", a próxima sobe. A fileira de baixo do card mostra a ordem do dia: tocar numa peça traz ela para o palco (dá para ler antes da aula, ou desmarcar algo).
- **Login com senha** em vez de link mágico: no iPhone o link mágico abre no Safari e não no app instalado.
- **Datas simuladas para teste:** `?hoje=2026-12-16` no fim do link simula um dia (só nesta aba; `?hoje=real` volta ao normal). Útil para você ver como fica no meio do plano.
