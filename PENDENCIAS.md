# Pendências do Maná (para resolver de manhã)

Ordem pela importância. Cada item diz o que é, por que importa e o que preciso de você.

## 0. Abrir o site para a Ste (hoje ele pede login da Netlify)
- **O que é:** a conta da Netlify (time "stefanny-borges") está com a proteção "login da equipe" ligada para **todos** os sites. O Maná já está publicado, mas quem abre o link vê "This site is private" e precisa entrar com uma conta da Netlify convidada.
- **Por que importa:** a Ste (ou qualquer pessoa) não consegue usar o app pelo link enquanto isso estiver ligado.
- **Por que não mexi:** é uma regra de segurança da conta inteira, não só deste site. Não desligo proteção sem o seu ok.
- **O que preciso:** o seu ok para eu deixar só o Maná público, ou você mesmo faz: Netlify → projeto mana-estudos → Project configuration → Access & security → Visitor access → desligar "Netlify team login" (ou deixar público só este site).

## 1. Trocar os dois tokens que vieram no chat
- **O que é:** o token do Supabase (`sbp_…`) e o da Netlify (`nfp_…`) foram colados na conversa.
- **Por que importa:** quem tiver esses tokens controla a conta inteira (todos os projetos, não só o Maná).
- **O que preciso:** você revoga os dois e cria novos se quiser que eu continue publicando.
  - Supabase: supabase.com/dashboard/account/tokens
  - Netlify: app.netlify.com/user/applications#personal-access-tokens
- Eles não estão em nenhum arquivo do projeto; ficaram só numa pasta temporária desta sessão.

## 2. E-mail de confirmação da conta da Ste
- **O que é:** o Supabase no plano grátis usa o servidor de e-mail dele, que **só entrega para quem é da equipe da organização** e no máximo 2 e-mails por hora.
- **Por que importa:** se a Ste criar a conta com o e-mail dela, o link de confirmação pode não chegar, e ela não consegue entrar.
- **Caminhos (escolha um):**
  1. **Mais simples:** no painel do Supabase, em Authentication → Sign In / Providers → Email, desligar "Confirm email". Ela cria a conta e já entra. (O app já trata os dois casos.)
  2. Convidar o e-mail dela como membro da organização no Supabase (aí o e-mail chega).
  3. Ligar um SMTP próprio (Resend, por exemplo). Aí também dá para usar os e-mails em português que deixei prontos em `supabase/emails/` (o plano grátis não deixa trocar o modelo sem SMTP próprio).
- **Enquanto isso:** o botão "Usar sem conta neste aparelho" funciona sem nada disso. Quando a conta existir, o progresso feito sem conta vai junto.

## 3. Fechar o cadastro depois que a Ste entrar
- **O que é:** hoje qualquer pessoa com o link pode criar conta (cada uma só vê os próprios dados; o banco está fechado por usuário).
- **Por que importa:** não é falha de segurança, mas não há motivo para deixar aberto.
- **O que preciso:** depois que a Ste criar a conta, desligar "Allow new users to sign up" no Supabase (Authentication → Sign In / Providers). Posso fazer por você com um token novo.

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
