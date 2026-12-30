# Anatomia do Prompt

Guia interativo e montador prático em português sobre o que uma IA precisa hoje para fazer exatamente o trabalho pedido — e como humanizar textos gerados por máquina.

## Como publicar no GitHub Pages (sem fila de Actions)

A versão pronta para publicação já está compilada dentro da pasta `/docs` (com caminhos relativos `./` e `.nojekyll`).

1. Envie estas alterações para a branch `main` no GitHub.
2. Abra o repositório e vá em **Settings** → **Pages**.
3. Em **Build and deployment → Source**, mude para **Deploy from a branch**.
4. Selecione a branch **`main`** e a pasta **`/docs`**, depois clique em **Save**.
5. Em menos de 1 minuto seu link estará no ar em:

   `https://kainato.github.io/anatomia_prompt/`

> Quando fizer novas alterações no código, basta rodar `npm run build:pages` para atualizar a pasta `/docs` antes do push. Os prompts salvos na **Biblioteca** ficam guardados no navegador de cada pessoa (`localStorage`).

## Rodando localmente

```bash
npm install
npm run dev
```
