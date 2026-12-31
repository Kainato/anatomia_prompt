# Como contribuir

Obrigado pelo interesse em melhorar o Anatomia do Prompt! Sugestões, correções de texto, novos modelos de prompt e melhorias de código são bem-vindos.

> Este é um projeto pessoal mantido no tempo livre. As respostas podem demorar, mas toda contribuição será lida.

## Formas de contribuir

- **Relatar um bug:** abra uma [issue](https://github.com/Kainato/anatomia_prompt/issues) com os passos para reproduzir, o que você esperava e o que aconteceu. Diga também qual navegador usou.
- **Sugerir uma ideia:** abra uma issue explicando o problema que a ideia resolve.
- **Melhorar o conteúdo:** guia, pilares, modelos e regras do humanizador ficam em `src/data/` e `src/utils/`.
- **Enviar código:** veja o passo a passo abaixo.

Encontrou uma falha de segurança? **Não abra uma issue pública.** Siga a [Política de Segurança](SECURITY.md).

## Rodando localmente

Requisito: Node.js 18 ou superior.

```bash
git clone https://github.com/Kainato/anatomia_prompt.git
cd anatomia_prompt
npm install
npm run dev
```

O app abre em `http://localhost:3000`.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | Checa os tipos com `tsc --noEmit` |

## Enviando um pull request

1. Faça um fork e crie uma branch a partir da `main`, por exemplo `feat/novo-modelo` ou `fix/contador-tokens`
2. Faça as alterações e rode `npm run lint` e `npm run build` antes de enviar
3. Abra o pull request explicando **o que** mudou e **por quê**. Para mudanças visuais, inclua prints

### Mensagens de commit

O projeto segue o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/):

- `feat:` nova funcionalidade
- `fix:` correção de bug
- `docs:` documentação
- `refactor:` mudança de código sem alterar comportamento
- `chore:` manutenção, dependências e configuração

## Princípios do projeto

Antes de propor uma mudança, confira se ela respeita estes pontos:

- **Nada sai do navegador.** Não adicione backend, login, analytics, rastreadores nem chamadas a APIs externas com dados da pessoa usuária.
- **Separação clara:** interface em `src/components/`, lógica em `src/utils/` e conteúdo em `src/data/`.
- **TypeScript estrito:** evite `any` e mantenha os tipos explícitos.
- **Acessibilidade:** tudo precisa funcionar pelo teclado e nos temas claro e escuro.
- **Português claro:** textos da interface em português, diretos e sem jargão desnecessário.

## Código de conduta

Ao participar, você concorda em seguir o [Código de Conduta](CODE_OF_CONDUCT.md).
