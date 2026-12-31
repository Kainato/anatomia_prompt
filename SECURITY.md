# Política de Segurança

## Versões com suporte

Só a versão mais recente, publicada a partir da branch `main` em https://kainato.github.io/anatomia_prompt/, recebe correções de segurança.

## Escopo

O Anatomia do Prompt roda 100% no navegador. Não há backend, login, banco de dados nem envio de dados a servidores. Prompts, biblioteca, histórico e rascunhos ficam só no `localStorage` do seu navegador.

Por isso, os riscos que mais importam aqui são:

- XSS ou injeção de HTML/script por meio de prompts, modelos, variáveis `{{variavel}}` ou rascunhos compartilhados por link
- Vazamento de dados do `localStorage` para terceiros
- Vulnerabilidades em dependências (React, Vite, Tailwind etc.)
- Problemas no workflow de publicação (`.github/workflows/deploy.yml`)

Ficam fora do escopo:

- Problemas na infraestrutura do GitHub Pages ou do próprio GitHub
- Ataques que exigem acesso físico ao dispositivo ou um navegador já comprometido
- Conteúdo que a própria pessoa usuária cola nos campos e que fica salvo só no navegador dela

## Como relatar uma vulnerabilidade

**Não abra uma issue pública.** Use o relato privado do GitHub:

1. Acesse a aba **Security** do repositório
2. Clique em **Report a vulnerability**
3. Descreva o problema, os passos para reproduzir, o impacto e, se possível, uma prova de conceito

## O que esperar

Este é um projeto pessoal, mantido no tempo livre e sem prazos de resposta garantidos. Todo relato será lido. Problemas confirmados são corrigidos assim que possível, e você recebe crédito no aviso de segurança, se quiser.

Se a falha for grave e você não tiver retorno, fique à vontade para publicá-la de forma responsável depois de um tempo razoável. Assim, quem usa o app fica sabendo.

Obrigado por ajudar a manter o projeto seguro. 🔒
