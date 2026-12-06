# Maná

App (PWA) de acompanhamento da revisão do 1º ano da BSSM da Ste: uma porção por dia, com aula, Bíblia e livro, e o plano se reajustando ao que ela fez.

- No ar: https://mana-estudos.netlify.app
- Pendências: [PENDENCIAS.md](PENDENCIAS.md) · Próximos passos: [PLANO-V2.md](PLANO-V2.md) · Produto: [PRODUCT.md](PRODUCT.md)

## Como roda

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testes do motor do plano (17)
npm run test:e2e   # fluxos completos no navegador (usa o Chrome instalado)
npm run build
```

Para testar sem banco e num dia qualquer: `http://localhost:5173/?semnuvem&hoje=2026-12-16`.

`.env.local` precisa de `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (chave pública) e `VITE_SITE_URL`.

## Onde está cada coisa
- `src/engine/`: o motor do plano (porte fiel do plano original, com testes que comparam os dois) e as regras novas: sábado com no máximo N aulas, avisos de "não vou conseguir", vaga extra, ordem de recuperação.
- `src/store/study.ts`: estado do app, salvamento local e na nuvem (com revisão para dois aparelhos não se atropelarem).
- `src/screens/`: Hoje, Plano, Leituras, Progresso, Ajustes, Entrar, Boas-vindas, Nova senha.
- `supabase/migrations/`: tabelas, regras de acesso por usuário (RLS) e a função de salvar.
- `scripts/`: extração dos dados do plano original, ícones e SQL.

## Publicar
```bash
npm run build && npx netlify deploy --prod --dir dist --site 8571492a-16cf-4980-b612-68ea601696c5
```
(com `NETLIFY_AUTH_TOKEN` no ambiente).
