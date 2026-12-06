---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface brief: app Maná (todas as telas autenticadas + login)

Escopo: PWA da Ste para a revisão do 1º ano da BSSM. Modo: Operate. Telas: Hoje (primeira), Semana/Plano, Leituras (Bíblia e livros), Progresso, Ajustes, Entrar/Criar conta, Boas-vindas.
Tarefa: ver a porção do dia, marcar o que fez em um toque, registrar leitura a mais, dizer que perdeu uma aula e ver o reajuste explicado, com desfazer.
Restrições vinculantes do brief: referência Dribbble "Content Management Platform" (cinza-claro, cards brancos de raio grande, pílula preta, lilás e rosa, formas iridescentes, números grandes). Decisão tomada sem página de escolha: o Eduardo pediu autonomia total antes de dormir.

## Direction contract

THESIS: O dia é um set list de culto e o app é a tela de palco: o que tocar AGORA em letra grande no card preto, o que vem A SEGUIR menor, etiquetas de seção coloridas por tipo (Aula, Papo de Mesa, Sessão Principal, Bíblia, Livro). Recusa o tracker de hábitos com chamas, anéis e lista de checkbox cinza.

OWN-WORLD: Fundo cinza-névoa #EEEDF2, cards brancos raio 28, um card preto "palco" #141316 por tela, lilás #C9BEF5 como luz principal, rosa #F6C9E4 como luz secundária, feixe iridescente animado (luz de palco) atrás do número do dia. Etiquetas de seção em pílula com cor própria. Números grandes tabulares. Pílula preta para navegação e seleção.

STORY: Ela abre, vê "Agora: Aula 23 · O Poder da Mente Renovada, 47 min", toca em feito e o set anda para a próxima peça. Leu mais? Registra e vê as metas seguintes ficarem leves. Perdeu? O app mostra para onde a aula foi (respiro ou porção dobrada de sábado) antes de confirmar.

FIRST VIEWPORT: Topo com data grande e faixa da semana seg–dom em pílulas (hoje em pílula preta). Abaixo, card palco preto ocupando ~45% da altura: etiqueta da seção, título da peça em 28–32px, trecho a assistir, botão Abrir na BSSM e botão redondo de concluir; luz iridescente atrás. Depois, "A seguir" com Bíblia e Livro como cards brancos com progresso da meta. Barra de abas em pílula preta flutuante embaixo.

FORM: Set list e tela de palco de culto (ProPresenter stage display), item 3 da lista ordenada, seed 79933c81. Raises dos desafiantes recusados: régua de um pixel e marcas de estado impressas (centre-rail); número grande como interface, sem cromo (metro); numeração em sequência estrita, "23/64" (catálogo Saville); foco que acende e o resto escurece (parede de streaming); diâmetro do ponto como hierarquia no calendário (atlas); data que vira letra a letra ao remarcar (split-flap).

Interação assinatura: concluir a peça avança o slide (a próxima sobe para o palco com transição de mola) e a luz iridescente cresce com o progresso do dia; remarcar mostra a aula voando até o novo dia e a data virando como placa de estação.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
