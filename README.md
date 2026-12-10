# Portfólio — José Alberto Viana da Silva

Portfólio profissional de Desenvolvedor Full Stack construído com **React, TypeScript, Vite e Tailwind CSS**, preparado para deploy estático no **GitHub Pages**.

## Como rodar localmente

```bash
npm install
npm run dev
```

## Build estático

```bash
npm run build
npm run preview
```

## Como atualizar experiências, projetos ou serviços

Todo o conteúdo (perfil, sobre, habilidades, experiências, projetos e serviços) está centralizado e tipado em [`src/data/portfolio.ts`](src/data/portfolio.ts).

## Deploy no GitHub Pages

O repositório já inclui o workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) e `base: './'` no `vite.config.ts` (compatível tanto com `albertosilv.github.io` quanto com qualquer repositório em subcaminho).

1. Crie o repositório no GitHub (ex.: `albertosilv.github.io` ou `portfolio`) e envie a branch `main`.
2. Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions**.
3. O site será publicado automaticamente a cada push na `main`.
