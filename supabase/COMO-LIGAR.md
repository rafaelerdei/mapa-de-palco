# Como ligar o login

Cadastros e mapas ficam em um lugar só: o banco do Supabase.

1. Crie uma conta em https://supabase.com e um projeto novo. Região sugerida: South America (São Paulo). Guarde a senha do banco com você.
2. Em **SQL Editor**, abra uma consulta nova, cole todo o conteúdo de `banco.sql` e toque em **Run**.
3. Em **Authentication > URL Configuration**, coloque o endereço do site (com a barra no final) em **Site URL** e em **Redirect URLs**.
4. Para testar, desligue **Confirm email** em **Authentication > Sign In / Providers > Email**. Sem isso, o cadastro depende de um e-mail que o Supabase ainda não entrega ao público.
5. Copie a **Project URL** e a **Publishable key** (começa com `sb_publishable_`) para `js/config.js`. As duas são públicas. A chave secreta (`sb_secret_` ou `service_role`) nunca entra no site.

## Antes de divulgar

- Configure um **SMTP próprio** em Authentication (o e-mail da Casa do Roadie ou um serviço de envio). O envio padrão só atende a equipe do projeto e tem limite muito baixo, então "Esqueci a senha" não funciona para o público sem isso: https://supabase.com/docs/guides/auth/auth-smtp
- Depois do SMTP, ligue **Confirm email** de novo, para ter só e-mails verdadeiros.
- Preencha `contato` em `js/config.js` e revise o texto da página de privacidade (em `js/conta.js`).

## Ver os leads

No **SQL Editor**, rode:

    select * from interno.leads;

O resultado pode ser baixado em CSV. Para mandar mensagens, use só quem autorizou:

    select * from interno.leads where aceita_mensagens;
