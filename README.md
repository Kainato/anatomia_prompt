# 🧠 Anatomia do Prompt

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub_Pages-222?logo=github)

Guia interativo e montador prático, em português, sobre o que uma IA precisa hoje para fazer exatamente o trabalho pedido. Também ensina a humanizar textos gerados por máquina.

A fase dos truques de frase ficou para trás. Hoje, uma IA faz o trabalho certo quando entende o contexto real, sabe onde parar e recebe referências claras de tom. Aqui você estuda os pilares, testa o ritmo do texto e monta prompts prontos para usar.

🔗 **Acesse:** [kainato.github.io/anatomia_prompt](https://kainato.github.io/anatomia_prompt/)

> 🔒 Nenhum dado sai do navegador. A biblioteca e os rascunhos ficam só no `localStorage` de cada pessoa, sem login e sem servidor.

---

## ✨ Funcionalidades

### 📚 Guia e estudo
- **Mitos e contexto:** o que mudou na forma de escrever prompts
- **Pilares do prompt:** os fundamentos, com exemplos práticos
- **Laboratório de anatomia:** mostra, por partes, o que compõe um bom prompt

### 🧩 Montador de prompts
Você monta o prompt por camadas, e cada uma pode ser ligada ou desligada:

| # | Camada | Para que serve |
|---|--------|----------------|
| 01 | **Objetivo observável** | Define com clareza o resultado esperado |
| 02 | **Contexto curado** | Dá as premissas que a IA não adivinharia sozinha |
| — | **Papel técnico** *(opcional)* | Diz quem a IA deve ser |
| 03 | **Restrições e anti-objetivos** | Fixa limites concretos e proibições explícitas |
| 04 | **Dados de entrada** | Separa os dados das instruções |
| 05 | **Exemplos de calibração** | Usa 1 ou 2 exemplos reais (few-shot) |
| 06 | **Contrato de saída** | Especifica o formato da entrega |
| 07 | **Verificação e incerteza** | Diz o que fazer quando faltar informação |

Recursos do montador:
- Modelos prontos: **Revisão de código**, **Humanizar texto** e **Extração JSON**
- Delimitadores em **tags XML** ou **Markdown limpo**
- Tipo de modelo: **Padrão**, **Raciocínio** ou **Agente**
- Regras de humanização anexadas automaticamente
- Prévia por camadas com contagem de palavras e estimativa de tokens
- **Checklist estrutural** e alerta de placeholders esquecidos
- Variáveis reutilizáveis com `{{variavel}}`
- Exportação em `.md` ou `.txt`, ou cópia direta (`Ctrl/Cmd + Enter`)

### ✍️ Humanizador de texto
- Corta clichês e conectores robóticos
- Compara o antes e o depois
- Lê o texto em voz alta para testar o ritmo
- Faz a limpeza em um clique

### 🗂️ Biblioteca e histórico
- Prompts salvos com nome e tags pessoais
- Modelos com variáveis
- Histórico dos últimos prompts copiados
- Rascunhos compartilháveis

### 🎨 Interface
- Bancada inicial com atalhos para cada ferramenta
- Tema **Sistema**, **Claro** ou **Escuro**
- Link "Pular para o conteúdo" para quem navega pelo teclado

---

## 📁 Estrutura do Projeto

```
.
├── .github/workflows/
│   └── deploy.yml                # Build e publicação no GitHub Pages
├── public/                       # Arquivos estáticos
├── src/
│   ├── main.tsx                  # Inicialização do React
│   ├── App.tsx                   # Estado global e navegação
│   ├── components/
│   │   ├── MythsAndContext.tsx   # Mitos e contexto
│   │   ├── PillarsSection.tsx    # Pilares do prompt
│   │   ├── AnatomyLab.tsx        # Laboratório de anatomia
│   │   ├── PromptBuilder.tsx     # Montador de prompt
│   │   ├── HumanizerLab.tsx      # Humanizador de texto
│   │   ├── LibrarySection.tsx    # Biblioteca de prompts
│   │   └── WorkspaceBar.tsx      # Barra de trabalho (rascunhos)
│   ├── data/
│   │   └── promptStudyData.ts    # Conteúdo de estudo e modelos
│   └── utils/
│       ├── promptAnalyzer.ts     # Análise, composição e codificação de rascunhos
│       ├── humanizerAnalyzer.ts  # Regras do humanizador
│       └── theme.ts              # Tema visual
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

### 🔄 Como as partes se conectam

```mermaid
flowchart LR
    U[Pessoa usuária] --> App[App.tsx]
    App --> Guia[Mitos · Pilares · Laboratório]
    App --> PB[PromptBuilder]
    App --> HL[HumanizerLab]
    App --> LIB[LibrarySection]
    PB --> PA[promptAnalyzer]
    HL --> HA[humanizerAnalyzer]
    PB --> DATA[promptStudyData]
    LIB --> LS[(localStorage)]
    WB[WorkspaceBar] --> LS
```

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/kainato/anatomia_prompt?utm_source=readme&utm_medium=badge)

---

## 🚀 Como Executar

### 1. Clone o repositório

```bash
git clone https://github.com/Kainato/anatomia_prompt.git
```

### 2. Entre na pasta

```bash
cd anatomia_prompt
```

### 3. Instale as dependências e rode

```bash
npm install
npm run dev
```

O app abre em `http://localhost:3000`.

### Outros scripts

| Comando | O que faz |
|---------|-----------|
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | Checa os tipos com `tsc --noEmit` |

---

## 🌐 Publicação no GitHub Pages

O workflow `.github/workflows/deploy.yml` compila e publica o site a cada `push` na branch `main` (ou `master`).

1. Envie as alterações para a `main`
2. Vá em **Settings → Pages**
3. Em **Build and deployment → Source**, selecione **GitHub Actions**
4. Na aba **Actions**, acompanhe o workflow **Deploy para GitHub Pages** (ou clique em **Run workflow** para disparar manualmente)
5. O site fica em `https://kainato.github.io/anatomia_prompt/`

---

## 📌 Boas Práticas Adotadas

- **100% client-side:** sem backend; os dados ficam no navegador
- **Separação clara:** componentes de interface em `components/`, lógica de análise em `utils/` e conteúdo em `data/`
- **Tipagem estrita:** TypeScript em todo o projeto
- **Acessibilidade:** navegação por teclado e respeito ao tema do sistema

---

## 🤝 Contribuindo

Sugestões, issues e pull requests são bem-vindos em [github.com/Kainato/anatomia_prompt](https://github.com/Kainato/anatomia_prompt).
