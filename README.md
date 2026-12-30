# Anatomia do Prompt

Guia interativo e montador prático em português sobre o que uma IA precisa hoje para fazer exatamente o trabalho pedido — e como humanizar textos gerados por máquina.

## Como publicar no GitHub Pages via GitHub Actions

O projeto inclui o workflow `.github/workflows/deploy.yml`, que compila e publica o site automaticamente a cada `push` na branch `main` (ou `master`).

1. Envie as alterações para a branch `main` do repositório no GitHub.
2. Abra o repositório e vá em **Settings** → **Pages**.
3. Em **Build and deployment → Source**, selecione **GitHub Actions**.
4. Na aba **Actions**, acompanhe o workflow **Deploy para GitHub Pages** (ou clique em **Run workflow** para disparar manualmente).
5. Quando concluir, o link público estará disponível em:

   `https://kainato.github.io/anatomia_prompt/`

> Os prompts salvos na **Biblioteca** ficam guardados apenas no navegador de cada pessoa (`localStorage`).

## Rodando localmente

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
```
