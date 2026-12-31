// Conexão com o Supabase (contas e mapas salvos). Os dois valores são públicos por natureza:
// quem protege os dados são as regras do banco, em supabase/banco.sql.
// NUNCA coloque aqui a chave secreta (sb_secret_... ou service_role).
// Com os campos vazios, o site funciona sem login e salva só no navegador.
window.MPO_CONFIG = {
  url: 'https://bzjltvupfzqmzamvsdhl.supabase.co',      // Project URL, ex.: https://abcdefgh.supabase.co
  chave: 'sb_publishable_LQ_VReBCBSHHbtrIDslYtw_piSN8PRO',    // Publishable key, ex.: sb_publishable_...
  contato: 'mapadepalco@casadoroadie.com.br',  // E-mail da Casa do Roadie para pedidos sobre dados pessoais, mostrado na página de privacidade
};
