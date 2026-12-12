# Discord Guard — Bot de segurança

Bot Discord em Node.js + discord.js v14, com painel privado `/configbot`.

## Recursos

- `/configbot`: painel de configuração **ephemeral** (só quem executou vê).
- Cria automaticamente o canal `🔒・segurança`, bloqueia mensagens de `@everyone` e publica o aviso de canal exclusivo para registros.
- Ativar/desativar expulsão automática de bots recém-adicionados.
- Lista de permissão para bots: `/permitirbot bot:@Bot`.
- Ativar/desativar filtro de contas recentes, com limite de 3, 7 ou 14 dias.
- Registros de ações no canal de segurança.
- Configurações separadas por servidor.

## Limites importantes

O Discord não fornece um sinal confiável que diga se uma conta foi roubada ou é "fake". Idade da conta é somente um indicador e pode gerar falsos positivos. O filtro de contas recentes vem **desativado** por padrão. Bots legítimos que forem entrar devem ser autorizados com `/permitirbot` antes de ativar a expulsão automática. Bots que já estavam no servidor não são removidos automaticamente.

## 1. Criar a aplicação e o bot

1. Acesse https://discord.com/developers/applications
2. Crie uma aplicação e abra a aba **Bot**.
3. Copie o token do bot. Nunca publique o token no GitHub, em prints ou mensagens.
4. Em **Bot > Privileged Gateway Intents**, ative **Server Members Intent**.
5. Em **OAuth2 > URL Generator**, marque `bot` e `applications.commands`.
6. Permissões recomendadas: `View Channels`, `Send Messages`, `Embed Links`, `Read Message History`, `Manage Channels` e `Kick Members`.
7. Use o link gerado para adicionar o bot ao seu servidor.

## 2. Configurar no GitHub

1. Crie um repositório e envie todos os arquivos desta pasta.
2. Não envie seu `.env` nem o token.
3. No painel de hospedagem, configure as variáveis:
   - `DISCORD_TOKEN`: token do bot.
   - `CLIENT_ID`: Application ID da aplicação.
   - `GUILD_ID`: ID do servidor (opcional; recomendado para testes rápidos).

## 3. Hospedar na Railway

1. Crie um projeto na Railway e conecte o repositório GitHub.
2. Em **Variables**, adicione as variáveis acima.
3. O comando de inicialização é `npm start`.
4. Antes do primeiro uso, execute uma vez `npm run register` pelo terminal da Railway. Se a plataforma não oferecer execução manual, use temporariamente o comando de inicialização `npm run register && npm start`, aguarde o registro e depois volte para `npm start`.
5. Para manter as configurações entre novos deploys, adicione um **Volume** montado em `/app/data` (confirme o diretório de trabalho do serviço).

## 4. Usar

- Execute `/configbot` com uma conta que tenha **Gerenciar servidor**.
- O bot cria o canal de segurança e mostra um painel privado.
- Autorize bots conhecidos com `/permitirbot`.
- Só depois ative a opção de expulsar bots novos.
- Ative o filtro de contas recentes somente se aceitar o risco de expulsar usuários legítimos com contas novas.

## Diagnóstico

- Se não aparecer `/configbot`, confira `CLIENT_ID`, `GUILD_ID` e execute `npm run register`.
- Se o bot não detectar entradas, confira o **Server Members Intent** no Developer Portal e se o bot tem `Kick Members`.
- Se não criar o canal, confira `Manage Channels`.
- Se não conseguir expulsar, confira `Kick Members` e a posição do cargo do bot: o cargo do bot precisa ficar acima do cargo do membro que será expulso.

## Segurança do token

Se o token for exposto, redefina-o imediatamente na aba **Bot** do Developer Portal. Nunca coloque o token diretamente no código.
