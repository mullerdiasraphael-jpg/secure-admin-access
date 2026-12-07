# Acesso administrativo — Adega Boca Seca

Único administrador autorizado: o e-mail definido no segredo de servidor `ADMIN_EMAIL`
(williamgpjunior@gmail.com). Nenhuma senha está no código.

## Provisionar a primeira conta
1. Confirme que o segredo `ADMIN_EMAIL` está configurado no servidor.
2. Abra `/admin/login` e clique em **Primeiro acesso / esqueci a senha**.
   O servidor envia um convite somente para `ADMIN_EMAIL` (o navegador não escolhe o destinatário).
3. O proprietário abre o convite e define a senha em `/admin/definir-senha` (mín. 12 caracteres).
4. Ao confirmar o e-mail, o gatilho `grant_owner_admin` atribui a permissão `admin` no banco.
   O gatilho `guard_admin_role` recusa qualquer outro e-mail; só pode existir um admin.
5. Em `/admin/mfa`, o proprietário lê o QR code no app autenticador e confirma o código TOTP.
6. Acesso liberado em `/admin/dashboard`.

## Recuperação de senha
Mesmo botão da tela de login: envia link de redefinição ao `ADMIN_EMAIL`.

## Garantias
- Cadastro público desativado; nenhuma tela cria administradores ou altera funções.
- Toda ação admin valida no servidor: e-mail = `ADMIN_EMAIL`, papel `admin` e sessão com 2FA (aal2).
- Usuários comuns que acessam `/admin/*` são desconectados e levados ao login.
