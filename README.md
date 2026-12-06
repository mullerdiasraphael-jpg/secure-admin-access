# Secure Admin Access

## CONFIGURAÇÃO DO ÚNICO ADMINISTRADOR

Configure o sistema para que somente o seguinte e-mail possa possuir privilégios de administrador:

**williamgpjunior@gmail.com**

Regras obrigatórias:

1. Esse será o único administrador autorizado da plataforma.
2. Não permitir que nenhum outro e-mail receba a role `admin`.
3. Não permitir alteração da própria role pelo navegador ou por usuários comuns.
4. Não criar cadastro público de administradores.
5. Provisionar essa conta manualmente pelo Supabase Auth, usando convite administrativo ou script seguro no servidor.
6. A role deve ser validada no backend em todas as rotas e ações administrativas.
7. Exigir autenticação de dois fatores TOTP.
8. Impedir que outros administradores sejam criados por qualquer interface.
9. Criar uma verificação de segurança que rejeite qualquer tentativa de promover outro usuário a administrador.
10. Não colocar senhas ou credenciais reais no código.

O e-mail autorizado deve ser configurado no servidor como variável de ambiente `ADMIN_EMAIL=williamgpjunior@gmail.com`.

Não inventar uma senha. Criar a conta por procedimento seguro de provisionamento e permitir que o proprietário defina sua própria senha.

Se o Supabase ainda não estiver conectado, preparar a configuração, mas não afirmar que a conta já foi criada.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e62efa4f-3166-4fd0-88c7-3889a9022c98).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
