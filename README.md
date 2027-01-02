# Mapa de Palco Online

Site estático, sem etapa de build. Para publicar, envie a pasta inteira a qualquer hospedagem de arquivos.

- `index.html`, `css/style.css`: site e editor
- `js/items.js`: biblioteca de itens e modelos de palco. Um item novo entra com uma linha `add(...)` e já aparece em 2D, 3D e nas listas
- `js/view3d.js`: vista 3D (three.js)
- `js/app.js`: editor, listas, favoritos, projetos e exportação (jsPDF)

- `js/conta.js`: cadastro, entrada, perfil e sincronização dos mapas com o Supabase
- `js/config.js`: endereço e chave pública do Supabase. Vazio, o site funciona sem login e os projetos ficam só no navegador
- `js/textos.js`: textos e opções que o painel pode mudar, com o texto original de cada um
- `admin.html`, `js/admin.js`, `css/admin.css`: painel administrativo. As permissões ficam em `supabase/painel.sql`
- `supabase/banco.sql`: tabelas e regras de segurança. `supabase/COMO-LIGAR.md`: passo a passo para ligar o login e ver os leads

Marca: logo, cores e elementos seguem o manual da Casa do Roadie (amarelo #FFCA06, preto, branco, apoio #7850B3 e #7C7C7C; Bebas Neue e Montserrat). O logo não aparece com menos de 4,9 cm de largura.
