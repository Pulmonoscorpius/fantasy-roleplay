# Fantasy Roleplay

Aplicativo web responsivo de RPG narrativo. As campanhas, personagens e mundos são salvos no navegador.

## Publicação no Netlify (com função segura para Gemini)

Este projeto usa uma Netlify Function em `netlify/functions/chat.mjs` para chamar a API Gemini no servidor. A chave não deve ser colocada no JavaScript do navegador nem no repositório.

1. Publique este projeto no Netlify usando um deploy que processe funções (recomendado: conectar um repositório GitHub ao Netlify; o simples arrastar de arquivos estáticos no Drop não é suficiente para publicar a função).
2. No Netlify, abra **Site configuration / Project configuration → Environment variables**.
3. Crie a variável `GEMINI_API_KEY` e cole nela a chave gerada no Google AI Studio.
4. Salve e faça um novo deploy para que a função receba a variável.
5. Abra o site, vá a Configurações e mantenha o modelo `gemini-3.8-flash` (ou outro modelo Gemini disponível para sua chave).
6. Use **Testar conexão**.

A função usa o endpoint Gemini Developer API `generateContent` e o cabeçalho `x-goog-api-key`.

## Importante

- Nunca coloque a chave em `app.js`, `index.html`, `netlify.toml` ou em um repositório público.
- O Google pode aplicar limites/cotas ao plano gratuito.
- Os dados do jogo permanecem no armazenamento local do navegador. Não há sincronização automática entre dispositivos.
