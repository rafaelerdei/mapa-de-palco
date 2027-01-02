# Login: como está ligado

Cadastros e mapas ficam em um lugar só: o banco do Supabase (projeto `mapa-de-palco`, São Paulo).

Para montar do zero: crie um projeto, rode `banco.sql` no **SQL Editor** e copie a **Project URL** e a **Publishable key** para `js/config.js`. As duas são públicas. A chave secreta (`sb_secret_` ou `service_role`) nunca entra no site.

## Envio de e-mails (obrigatório para recuperar senha e barrar e-mail falso)

Faça nesta ordem. Se a confirmação for ligada antes do envio, ninguém consegue se cadastrar.

1. **Authentication > Emails > SMTP Settings**: ligue o SMTP próprio e preencha remetente, servidor, porta, usuário e senha do e-mail que vai enviar.
2. **Authentication > Emails > Templates**:
   - **Confirm signup**: assunto `Seu código do Mapa de Palco Online` e o conteúdo de `emails/confirmar-cadastro.html`
   - **Reset password**: assunto `Código para criar outra senha` e o conteúdo de `emails/recuperar-senha.html`
3. Teste "Esqueci a senha" no site.
4. **Authentication > Sign In / Providers > Email**: ligue **Confirm email**.

O site usa o código do e-mail, não links. Por isso os modelos precisam ter `{{ .Token }}`.

## Ver os leads

No **SQL Editor**, rode `select * from interno.leads;` (só aparecem e-mails confirmados) e baixe em CSV. Para mandar mensagens, use só quem autorizou: `select * from interno.leads where aceita_mensagens;`

Quem se cadastrou enquanto a confirmação estava desligada aparece como confirmado, mas o e-mail não foi verificado.
