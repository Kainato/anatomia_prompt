# Anatomia do Prompt

Guia interativo e montador prático em português sobre o que uma IA precisa hoje para fazer exatamente o trabalho pedido — e como humanizar textos gerados por máquina.

## Como publicar o link pronto no GitHub Pages

Este projeto já inclui o workflow `.github/workflows/deploy.yml` e ajuste automático de caminhos (`vite.config.ts`) para funcionar direto no GitHub Pages.

1. Envie esta versão atualizada para a branch `main` (ou `master`) do seu repositório no GitHub.
2. No GitHub, abra o repositório e vá em **Settings** → **Pages**.
3. Em **Build and deployment → Source**, selecione **GitHub Actions**.
4. Vá na aba **Actions**, aguarde o workflow **Deploy para GitHub Pages** terminar (ou clique em **Run workflow** se quiser disparar manualmente).
5. Quando concluir, o link público aparecerá no topo de **Settings → Pages** e no próprio log do deploy:

   `https://<seu-usuario>.github.io/<nome-do-repositorio>/`

> Dica: os prompts salvos na **Biblioteca** ficam guardados apenas no navegador de quem acessa (`localStorage`).

## Rodando localmente

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
```
