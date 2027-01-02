// Conta: cadastro, entrada, perfil e sincronização dos mapas com o Supabase.
const Conta = (() => {
  const cfg = window.MPO_CONFIG || {}, on = !!(cfg.url && cfg.chave), $ = q => document.querySelector(q);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  let sb = null, user = null, perfil = null, known = !on, H = null, recovering = false, chegou = null, espera = null; // espera: cadastro ou senha aguardando o código do e-mail (só na memória)

  /* ---------- opções do formulário ---------- */
  // Mercados, profissões e origens vêm de js/textos.js e podem ser mudados no painel
  let MERCADOS = [], PROF = {}, ORIGENS = [], ACEITE = ''; const opcoes = () => { MERCADOS = Textos.lista('mercados', 'Outros'); PROF = Textos.grupos(); ORIGENS = Textos.lista('origens', 'Outros'); ACEITE = Textos.get('aceite'); };
  const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');

  const opts = (a, v) => a.map(q => `<option ${q === v ? 'selected' : ''}>${esc(q)}</option>`).join('');
  const err = id => `<small class="er" id="${id}-er"></small>`;
  const inp = (id, lb, x, v = '') => `<label for="${id}"><span>${lb}</span><input id="${id}" name="${id}" value="${esc(v)}" aria-describedby="${id}-er" ${x}>${err(id)}</label>`;
  const outro = (id, lb, v, show) => `<label for="${id}" class="outro" id="${id}-box" ${show ? '' : 'hidden'}><span>${lb}</span><input id="${id}" name="${id}" maxlength="80" value="${esc(v)}" aria-describedby="${id}-er">${err(id)}</label>`;
  const foneBR = v => { if (/^\s*\+/.test(v) && !/^\s*\+55/.test(v)) return v; const d = v.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11); return d.length < 3 ? d : `(${d.slice(0, 2)}) ` + (d.length > 10 ? d.slice(2, 7) + '-' + d.slice(7) : d.length > 6 ? d.slice(2, 6) + '-' + d.slice(6) : d.slice(2)); };
  // `p` são letras que deixam os ids únicos em cada formulário
  function campos(p, d = {}, novo) {
    opcoes(); const ms = d.mercados || [], fora = (a, v) => v && !a.includes(v) ? [v, ...a] : a; // opção antiga, já tirada da lista, continua valendo para quem a escolheu
    MERCADOS = [...ms.filter(m => !MERCADOS.includes(m)), ...MERCADOS];
    return `<div class="g2">${inp(p + 'nome', 'Nome completo', 'autocomplete="name" maxlength="120"', d.nome)}${inp(p + 'nascimento', 'Nascimento', 'type="date" autocomplete="bday" min="1920-01-01"', d.nascimento)}
    <label for="${p}uf"><span>Estado</span><select id="${p}uf" name="uf" autocomplete="address-level1" aria-describedby="${p}uf-er"><option value="">Escolha</option>${opts(UFS, d.uf)}<option value="EX" ${d.uf === 'EX' ? 'selected' : ''}>Fora do Brasil</option></select>${err(p + 'uf')}</label>
    ${inp(p + 'cidade', 'Cidade', `autocomplete="address-level2" maxlength="80" list="${p}cids"`, d.cidade)}<datalist id="${p}cids"></datalist></div>
    <fieldset id="${p}mercados" aria-describedby="${p}mercados-er"><legend>Mercado de atuação <i>(marque um ou mais)</i></legend><div class="chips">${MERCADOS.map((m, i) => `<label for="${p}m${i}"><input type="checkbox" id="${p}m${i}" value="${esc(m)}" ${ms.includes(m) ? 'checked' : ''}><span>${esc(m)}</span></label>`).join('')}</div>${err(p + 'mercados')}</fieldset>
    ${outro(p + 'mercado_outro', 'Qual mercado?', d.mercado_outro, ms.includes('Outros'))}
    <div class="g2"><label for="${p}profissao"><span>Profissão</span><select id="${p}profissao" aria-describedby="${p}profissao-er"><option value="">Escolha sua função principal</option>${d.profissao && !Object.values(PROF).flat().includes(d.profissao) ? opts([d.profissao], d.profissao) : ''}${Object.keys(PROF).map(k => `<optgroup label="${esc(k)}">${opts(PROF[k], d.profissao)}</optgroup>`).join('')}</select>${err(p + 'profissao')}</label>
    ${inp(p + 'whatsapp', 'WhatsApp', 'type="tel" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="(11) 98888-7777"', d.whatsapp ? foneBR(d.whatsapp) : '')}</div>
    ${outro(p + 'profissao_outra', 'Qual profissão?', d.profissao_outra, d.profissao === 'Outra')}
    ${novo ? `<div class="g2">${inp(p + 'email', 'E-mail', 'type="email" autocomplete="email" inputmode="email" autocapitalize="none" maxlength="200"')}${senha(p + 'senha', 'Crie uma senha', 'new-password', '8 caracteres ou mais')}</div>` : ''}
    <div class="g2"><label for="${p}origem"><span>Como conheceu o site?</span><select id="${p}origem" aria-describedby="${p}origem-er"><option value="">Escolha</option>${opts(fora(ORIGENS, d.origem), d.origem)}</select>${err(p + 'origem')}</label>${outro(p + 'origem_outra', 'Conte onde', d.origem_outra, d.origem === 'Outros')}</div>
    <label class="aceite" for="${p}aceite"><input type="checkbox" id="${p}aceite" ${d.aceita_mensagens ? 'checked' : ''}><span>${esc(ACEITE)} <i>Opcional. Você pode mudar isso em Minha conta.</i></span></label>`;
  }
  const senha = (id, lb, ac, ph = '') => `<label for="${id}"><span>${lb}</span><span class="pw"><input id="${id}" type="password" autocomplete="${ac}" maxlength="72" placeholder="${ph}" aria-describedby="${id}-er"><button type="button" data-olho="${id}">Mostrar</button></span>${err(id)}</label>`;

  function ler(p, novo) {
    const v = k => $('#' + p + k).value.trim(), e = {}, d = {};
    d.nome = v('nome').replace(/\s+/g, ' '); if (!/^\S{2,}.*\s\S+/.test(d.nome)) e.nome = 'Escreva nome e sobrenome.';
    d.nascimento = v('nascimento'); const t = new Date(d.nascimento + 'T12:00'), a = (Date.now() - t) / 31557600000; if (!(a >= 12 && a < 106)) e.nascimento = a < 12 && a > 0 ? 'O cadastro é para maiores de 12 anos.' : 'Informe a data de nascimento.';
    d.uf = v('uf'); if (!d.uf) e.uf = 'Escolha o estado.'; d.cidade = v('cidade'); if (d.cidade.length < 2) e.cidade = 'Informe a cidade.';
    d.mercados = MERCADOS.filter((m, i) => $(`#${p}m${i}`).checked); if (!d.mercados.length) e.mercados = 'Marque pelo menos um mercado.';
    d.profissao = v('profissao'); if (!d.profissao) e.profissao = 'Escolha sua função principal.'; d.origem = v('origem'); if (!d.origem) e.origem = 'Escolha uma opção.';
    d.mercado_outro = d.mercados.includes('Outros') ? v('mercado_outro') : null; if (d.mercado_outro === '') e.mercado_outro = 'Conte qual é o mercado.';
    d.profissao_outra = d.profissao === 'Outra' ? v('profissao_outra') : null; if (d.profissao_outra === '') e.profissao_outra = 'Conte qual é a profissão.';
    d.origem_outra = d.origem === 'Outros' ? v('origem_outra') || null : null;
    const w = v('whatsapp'), n = w.replace(/\D/g, ''), br = n.replace(/^55(?=\d{10,11}$)/, ''); if (/^\+/.test(w) && !/^\+55/.test(w)) { d.whatsapp = '+' + n; if (n.length < 8 || n.length > 15) e.whatsapp = 'Confira o número com o código do país.'; } else { d.whatsapp = '+55' + br; if (!/^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(br)) e.whatsapp = 'Informe o número com DDD.'; }
    d.aceita_mensagens = $('#' + p + 'aceite').checked; d.aceite_texto = d.aceita_mensagens ? ACEITE : null;
    let email, pass; if (novo) { email = v('email').toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'Confira o e-mail.'; pass = $('#' + p + 'senha').value; const f = fraca(pass, email, d.nome); if (f) e.senha = f; }
    return mostra(p, e, ['nome', 'nascimento', 'uf', 'cidade', 'mercados', 'mercado_outro', 'profissao', 'whatsapp', 'profissao_outra', 'email', 'senha', 'origem', 'origem_outra']) ? null : { d, email, pass };
  }
  const fraca = (s, ...eu) => { const q = s.toLowerCase(); return s.length < 8 ? 'Use 8 caracteres ou mais.' : /^(.)\1+$/.test(q) || /^(0?123456789?0?|87654321|senha\d*|password\d*|qwerty\w*|abcd?1234\w*|mudar123|casadoroadie)$/.test(q) || eu.some(t => t && (q === t.toLowerCase() || q === t.toLowerCase().split('@')[0])) ? 'Essa senha é fácil de adivinhar. Escolha outra.' : ''; };
  // Escreve os erros ao lado dos campos e leva o foco ao primeiro
  function mostra(p, e, ks) { let f; for (const k of ks) { const el = $('#' + p + k), m = $(`#${p + k}-er`); if (!el || !m) continue; m.textContent = e[k] || ''; el.setAttribute('aria-invalid', !!e[k]); if (e[k] && !f) f = el; } if (f) { (f.matches('fieldset') ? f.querySelector('input') : f).focus(); } return !!f; }

  /* ---------- quem está na conta ---------- */
  // Sessão guardada neste navegador: serve só para a página já abrir com o nome certo. Quem confirma é o Supabase.
  const guardada = () => { try { const k = Object.keys(localStorage).find(q => /^sb-.+-auth-token$/.test(q)), q = k && JSON.parse(localStorage.getItem(k)); return q && q.user || null; } catch (e) { return null; } };
  const nomeTodo = () => { const u = user || (known ? null : guardada()); return String(perfil && perfil.nome || u && u.user_metadata && u.user_metadata.nome || '').trim(); };
  const nome = () => nomeTodo().split(/\s+/)[0].slice(0, 24), inicial = () => (nome() || (user || guardada() || {}).email || '?')[0].toUpperCase();
  function eu() { const q = !!(user || !known && guardada()); document.body.classList.toggle('logado', q); if (!q) return; document.querySelectorAll('[data-eu]').forEach(e => e.textContent = nome()); document.querySelectorAll('[data-ini]').forEach(e => e.textContent = inicial()); }

  /* ---------- telas ---------- */
  const T = {
    espera: () => '<h1>Abrindo sua conta</h1><p role="status">Só um instante.</p>',
    cadastro: () => Textos.get('cadastro') === 'fechado' ? '<h1>Cadastro fechado</h1><p>Não estamos criando contas novas no momento. Já tem conta? <a href="#entrar">Entrar</a></p>' : `<h1>Crie sua conta grátis</h1><p>Seus mapas ficam salvos na conta e abrem em qualquer aparelho. Já tem conta? <a href="#entrar">Entrar</a></p><form id="f-cadastro" novalidate>${campos('c-', {}, 1)}<p class="msg" role="alert"></p><button class="cta">Criar conta</button><p class="fine">Usamos seus dados para manter a conta e entender quem usa o site. Veja a <a href="#privacidade">privacidade</a>.</p></form>`,
    entrar: () => `<h1>Entrar</h1><p>Ainda não tem conta? <a href="#cadastro">Criar conta grátis</a></p><form id="f-entrar" class="curto" novalidate>${inp('e-email', 'E-mail', 'type="email" autocomplete="username" inputmode="email" autocapitalize="none"')}${senha('e-senha', 'Senha', 'current-password')}<p class="msg" role="alert"></p><button class="cta">Entrar</button><a href="#recuperar">Esqueci a senha</a></form>`,
    recuperar: () => `<h1>Recuperar senha</h1><p>Enviamos um código para o seu e-mail. Com ele você cria outra senha.</p><form id="f-recuperar" class="curto" novalidate>${inp('r-email', 'E-mail da conta', 'type="email" autocomplete="username" inputmode="email" autocapitalize="none"')}<p class="msg" role="alert"></p><button class="cta">Enviar código</button><button type="button" id="b-tenho">Já tenho um código</button><a href="#entrar">Voltar</a></form>`,
    codigo: () => espera.tipo === 'recovery' ? `<h1>Crie outra senha</h1><p>Se <b>${esc(espera.email)}</b> tiver conta, o código chega em alguns minutos. Se não achar, olhe no spam.</p><form id="f-troca" class="curto" novalidate>${inp('k-codigo', 'Código do e-mail', 'inputmode="numeric" autocomplete="one-time-code" maxlength="12"')}${senha('k-senha', 'Nova senha', 'new-password', '8 caracteres ou mais')}<p class="msg" role="alert"></p><button class="cta">Salvar senha</button><button type="button" id="b-reenviar">Enviar outro código</button><a href="#entrar">Voltar</a></form>`
      : `<h1>Confirme seu e-mail</h1><p>Enviamos um código para <b>${esc(espera.email)}</b>. Se não achar, olhe no spam.</p><form id="f-confirma" class="curto" novalidate>${inp('k-codigo', 'Código do e-mail', 'inputmode="numeric" autocomplete="one-time-code" maxlength="12"')}<p class="msg" role="alert"></p><button class="cta">Confirmar e entrar</button><button type="button" id="b-reenviar">Enviar outro código</button><a href="#cadastro">O e-mail está errado</a></form>`,
    'nova-senha': () => `<h1>Crie outra senha</h1><form id="f-nova" class="curto" novalidate>${senha('n-senha', 'Nova senha', 'new-password', '8 caracteres ou mais')}<p class="msg" role="alert"></p><button class="cta">Salvar senha</button></form>`,
    conta: () => { const n = H.quantos(); return `<div class="ola"><i class="ini">${esc(inicial())}</i><div><h1>Olá${nome() ? ', ' + esc(nome()) : ''}</h1><p>Você está na sua conta: <b>${esc(user.email)}</b></p></div></div><div class="btns">${n ? '<a class="cta" href="#editor">Continuar de onde parei</a>' : '<button type="button" class="cta" data-dlg="dnew">Criar meu primeiro mapa</button>'}<a class="bt" href="#dados">Meus dados e senha</a><button type="button" id="b-sair">Sair da conta</button></div><h2>Meus mapas</h2>${n ? `<div class="tpls">${H.cartoes()}<button type="button" class="tpl novo" data-dlg="dnew"><b>Novo mapa</b><span>Do zero ou de um modelo pronto</span></button></div>` : '<p>Seus mapas vão aparecer aqui, em qualquer aparelho em que você entrar.</p>'}`; },
    dados: () => perfil ? `<p class="volta"><a href="#conta">Voltar para minha conta</a></p><h1>Meus dados e senha</h1><p>Mude só o que precisar. Conta: <b>${esc(user.email)}</b></p><h2>Meus dados</h2><form id="f-perfil" novalidate>${campos('p-', perfil)}<p class="msg" role="alert"></p><button class="cta">Salvar dados</button></form><h2>Trocar senha</h2><form id="f-senha" class="curto" novalidate>${senha('s-atual', 'Senha atual', 'current-password')}${senha('s-senha', 'Nova senha', 'new-password', '8 caracteres ou mais')}<p class="msg" role="alert"></p><button class="cta">Trocar senha</button></form><h2>Excluir conta</h2><p>Apaga seus dados e todos os seus mapas. Não dá para desfazer.</p><button type="button" id="b-excluir">Excluir minha conta</button><p class="msg" id="m-excluir" role="alert"></p>` : `<p class="volta"><a href="#conta">Voltar para minha conta</a></p><h1>Meus dados e senha</h1><p>Não foi possível carregar seus dados agora.</p><div class="btns"><button type="button" id="b-tentar" class="cta">Tentar de novo</button></div>`,
    privacidade: () => `<h1>Privacidade</h1><div class="txt">${Textos.html(Textos.get('privacidade'))}</div>`,
  };
  const VIEWS = Object.keys(T); let shown = '';
  // O que mostrar para um endereço (#cadastro, #conta...). null: não é uma tela de conta.
  function tela(h) {
    if (!on || !VIEWS.includes(h) || h === 'espera') return null;
    if (h === 'privacidade') return h; if (!known) return 'espera';
    if (h === 'nova-senha') return !user ? 'entrar' : recovering ? h : 'conta'; if (h === 'codigo') return espera ? h : user ? 'conta' : 'entrar'; if (h === 'conta' || h === 'dados') return user ? h : 'entrar'; return user ? 'conta' : h;
  }
  function desenha(v, force) { if (v === shown && v !== 'conta' && !force) return; shown = v; $('#cbox').innerHTML = T[v](); document.body.dataset.conta = v; if (v === 'dados' && perfil) cidades('p-'); const f = v === 'entrar' && $('#e-email'); if (f && matchMedia('(pointer:fine)').matches) f.focus(); scrollTo(0, 0); }
  let CID = null; async function cidades(p) { const uf = $(`#${p}uf`)?.value; if (!uf) return; CID ??= new Promise(ok => { const q = document.createElement('script'); q.src = 'js/cidades.js'; q.onload = () => ok(window.MPO_CIDADES || {}); q.onerror = () => { CID = null; ok({}); }; document.head.append(q); }); const a = (await CID)[uf] || [], el = $(`#${p}cids`); if (el && $(`#${p}uf`).value === uf) el.innerHTML = a.map(q => `<option value="${esc(q)}">`).join(''); }

  const ERR = { invalid_credentials: 'E-mail ou senha não conferem.', user_already_exists: 'Este e-mail já tem conta. Use Entrar.', email_exists: 'Este e-mail já tem conta. Use Entrar.', email_not_confirmed: 'Confirme o e-mail para entrar.', otp_expired: 'Código errado ou vencido. Confira ou peça outro.', outra_conta: 'Outra conta foi aberta neste navegador. Recarregue a página.', weak_password: 'Escolha uma senha mais forte.', same_password: 'Use uma senha diferente da atual.', over_email_send_rate_limit: 'Muitos envios de e-mail agora. Tente mais tarde.', over_request_rate_limit: 'Muitas tentativas. Espere um pouco.', email_address_not_authorized: 'O envio de e-mails do site ainda não está ligado. Fale com a Casa do Roadie.', email_address_invalid: 'Confira o e-mail.', user_banned: 'Esta conta está bloqueada. Fale com a Casa do Roadie.', insufficient_aal: 'Falta o código do aplicativo autenticador.', mfa_verification_failed: 'O código do aplicativo autenticador não confere.', signup_disabled: 'O cadastro está fechado no momento.' };
  const dizer = e => ERR[e.code] || (e.name === 'AuthRetryableFetchError' || /fetch|network|load failed/i.test(e.message || '') ? 'Sem conexão. Confira a internet e tente de novo.' : 'Não deu certo. Tente de novo em instantes.');
  // Garante que a conta aberta nesta tela ainda é a deste navegador (outra pessoa pode ter entrado em outra aba)
  async function confere() { const { data, error } = await sb.auth.getSession(); if (error) throw error; const s = data.session; if (!user || !s || s.user.id !== user.id) throw { code: 'outra_conta' }; }
  const codigo = () => $('#k-codigo').value.replace(/\D/g, '');
  // Grava a senha e desconecta os outros aparelhos
  async function trocaSenha(pass) {
    let { error } = await sb.auth.updateUser({ password: pass });
    if (error && error.code === 'insufficient_aal') { // só quem usa o painel tem código do celular
      const { data } = await sb.auth.mfa.listFactors(), f = data && data.totp[0], code = f && prompt('Digite o código do aplicativo autenticador'); if (!code) throw error;
      const r = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: code.replace(/\D/g, '') }); if (r.error) throw r.error; ({ error } = await sb.auth.updateUser({ password: pass }));
    }
    if (error) throw error; await sb.auth.signOut({ scope: 'others' }).catch(() => { }); }
  // true: falta criar a senha. 'indo': código aceito, senha sendo gravada; a conta só abre depois.
  const marca = v => { recovering = v; try { v ? sessionStorage.setItem('mpo-nova-senha', '1') : sessionStorage.removeItem('mpo-nova-senha'); } catch (e) { } };
  async function comCodigo(type, pass, depois) {
    marca('indo'); chegou = null; const { data, error } = await sb.auth.verifyOtp({ email: espera.email, token: codigo(), type }); if (error) { marca(false); throw error; }
    try { await trocaSenha(pass).catch(e => { if (e.code !== 'same_password') throw e; }); if (depois) await depois(data.user.id); } catch (e) { await chegou; marca(true); H.go('nova-senha'); $('#f-nova .msg').textContent = dizer(e); return false; }
    await chegou; espera = null; marca(false); H.entrou(); return true;
  }
  const FORM = {
    async 'f-cadastro'(say) {
      const q = ler('c-', 1); if (!q) return; const { data, error } = await sb.auth.signUp({ email: q.email, password: q.pass, options: { data: q.d } }); if (error) throw error;
      if (data.user && data.user.identities && !data.user.identities.length) return say('Este e-mail já tem conta. Use Entrar.');
      if (!data.session) { espera = { tipo: 'signup', email: q.email, pass: q.pass, d: q.d }; H.go('codigo'); }
    },
    async 'f-entrar'() { const email = $('#e-email').value.trim().toLowerCase(), pass = $('#e-senha').value; if (mostra('e-', { email: email ? '' : 'Informe o e-mail.', senha: pass ? '' : 'Informe a senha.' }, ['email', 'senha'])) return; const { error } = await sb.auth.signInWithPassword({ email, password: pass });
      if (error && error.code === 'email_not_confirmed') { espera = { tipo: 'signup', email, pass }; H.go('codigo'); const r = await sb.auth.resend({ type: 'signup', email }), m = $('#f-confirma .msg'); if (r.error && m) m.textContent = dizer(r.error); return; } if (error) throw error; },
    async 'f-confirma'() {
      if (mostra('k-', { codigo: codigo().length < 6 ? 'Digite o código que chegou no e-mail.' : '' }, ['codigo'])) return;
      // Alguém pode ter usado este e-mail antes sem confirmar: valem a senha e os dados de quem recebeu o código
      const q = espera; await comCodigo('signup', q.pass, q.d && (async id => { const { error } = await sb.from('perfis').update(q.d).eq('id', id); if (error) throw error; if (user) await lerPerfil(); }));
    },
    async 'f-troca'() {
      const pass = $('#k-senha').value; if (mostra('k-', { codigo: codigo().length < 6 ? 'Digite o código que chegou no e-mail.' : '', senha: fraca(pass, espera.email) }, ['codigo', 'senha'])) return;
      if (await comCodigo('recovery', pass)) H.toast('Senha alterada');
    },
    async 'f-senha'(say) {
      const pass = $('#s-senha').value, atual = $('#s-atual').value; if (mostra('s-', { atual: atual ? '' : 'Informe a senha atual.', senha: fraca(pass, user.email, perfil && perfil.nome) }, ['atual', 'senha'])) return;
      await confere(); const { error } = await sb.auth.signInWithPassword({ email: user.email, password: atual }); if (error) { if (error.code === 'invalid_credentials') return say('A senha atual não confere.'); throw error; } await trocaSenha(pass); $('#f-senha').reset(); say('Senha alterada. Os outros aparelhos foram desconectados.', 1);
    },
    async 'f-recuperar'() { const email = $('#r-email').value.trim().toLowerCase(); if (mostra('r-', { email: email ? '' : 'Informe o e-mail.' }, ['email'])) return; const { error } = await sb.auth.resetPasswordForEmail(email); if (error) throw error; espera = { tipo: 'recovery', email }; H.go('codigo'); },
    async 'f-nova'() { const pass = $('#n-senha').value; if (mostra('n-', { senha: fraca(pass, user.email) }, ['senha'])) return; await confere(); await trocaSenha(pass); espera = null; marca(false); H.toast('Senha alterada'); H.go('editor'); },
    async 'f-perfil'(say) { const q = ler('p-'); if (!q) return; await confere(); const { data, error } = await sb.from('perfis').update(q.d).eq('id', user.id).select().single(); if (error) throw error; perfil = data; eu(); say('Dados salvos.', 1); },
  };
  function eventos() {
    const el = $('#cbox');
    el.addEventListener('submit', async e => { e.preventDefault(); const f = e.target, b = f.querySelector('button.cta'), m = f.querySelector('.msg'); if (b.disabled) return; const say = (t, ok) => { m.textContent = t; m.classList.toggle('ok', !!ok); }; say(''); b.disabled = true; try { await FORM[f.id](say); } catch (x) { console.error(x); say(dizer(x)); } b.disabled = false; });
    el.addEventListener('change', e => { const id = e.target.id, p = id.slice(0, 2), show = (k, v) => $(`#${p + k}-box`).hidden = !v; if (id === p + 'uf') { $(`#${p}cidade`).value = ''; cidades(p); } if (id === p + 'profissao') show('profissao_outra', e.target.value === 'Outra'); if (id === p + 'origem') show('origem_outra', e.target.value === 'Outros'); if (e.target.value === 'Outros' && e.target.type === 'checkbox') show('mercado_outro', e.target.checked); });
    // o aviso some assim que a pessoa mexe no campo
    el.addEventListener('input', e => { const c = e.target.closest('fieldset') || e.target, m = $(`#${c.id}-er`); if (m && m.textContent) { m.textContent = ''; c.setAttribute('aria-invalid', 'false'); } });
    el.addEventListener('input', e => { if (/whatsapp$/.test(e.target.id) && e.target.selectionStart === e.target.value.length && !/delete/.test(e.inputType || '')) e.target.value = foneBR(e.target.value); });
    let arm = 0;
    el.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.olho) { const i = $('#' + b.dataset.olho), s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.textContent = s ? 'Ocultar' : 'Mostrar'; }
      if (b.id === 'b-tentar') { await lerPerfil(); desenha('dados', 1); }
      if (b.id === 'b-sair') sair();
      if (b.id === 'b-tenho') { const email = $('#r-email').value.trim().toLowerCase(); if (!mostra('r-', { email: email ? '' : 'Informe o e-mail.' }, ['email'])) { espera = { tipo: 'recovery', email }; H.go('codigo'); } }
      if (b.id === 'b-reenviar' && espera) { const m = el.querySelector('.msg'); b.disabled = true; const { error } = espera.tipo === 'recovery' ? await sb.auth.resetPasswordForEmail(espera.email) : await sb.auth.resend({ type: 'signup', email: espera.email }); m.textContent = error ? dizer(error) : 'Enviamos outro código. Use o mais recente.'; m.classList.toggle('ok', !error); setTimeout(() => b.disabled = false, error ? 5000 : 60000); }
      if (b.id === 'b-excluir') { if (Date.now() - arm > 8000) { arm = Date.now(); b.textContent = 'Toque de novo para confirmar'; setTimeout(() => { if (b.isConnected) b.textContent = 'Excluir minha conta'; }, 8000); return; } b.disabled = true; const { error } = await confere().then(() => sb.rpc('excluir_conta')).catch(e => ({ error: e })); if (error) { b.disabled = false; $('#m-excluir').textContent = dizer(error); return; } const id = user.id; saiu(); H.limpar(id); await sb.auth.signOut({ scope: 'local' }).catch(() => { }); H.toast('Conta excluída'); }
    });
  }
  async function sair() {
    await sync(); const S = H.store(), falta = pend(S);
    if (falta && !sair.ok) { sair.ok = 1; setTimeout(() => sair.ok = 0, 8000); return H.toast('Há mapas ainda não enviados. Toque em Sair de novo para sair mesmo assim.'); }
    const id = user && user.id; if (!id) return; saiu(); H.limpar(id); await sb.auth.signOut({ scope: 'local' }).catch(() => { });
  }
  function saiu() { if (!user) return; user = perfil = null; if (recovering !== 'indo') marca(false); clearTimeout(timer); eu(); shown = ''; H.saiu(); }
  async function lerPerfil() { const id = user.id, { data } = await sb.from('perfis').select('*').eq('id', id).maybeSingle(); if (!user || user.id !== id) return; if (data) perfil = data; eu(); }

  /* ---------- sincronização ---------- */
  let timer = 0, fila = Promise.resolve(), estado = 'Salvo na sua conta', lastPull = 0;
  const pend = S => S.dels.length || Object.values(S.meta).some(m => m.dirty);
  const st = t => { estado = t; H.status(t); };
  const agenda = ms => { clearTimeout(timer); timer = setTimeout(sync, ms); };
  function touch(id) { if (!user) return; const M = H.store().meta; (M[id] ??= { rev: 0, dirty: 0 }).dirty++; st('Salvando…'); agenda(1200); }
  function apagou(id) { if (!user) return; const S = H.store(), m = S.meta[id]; delete S.meta[id]; if (m) S.dels.push(id); st('Salvando…'); agenda(300); }
  // Conta bloqueada ou desconectada pelo painel: sai. Sem internet, fica como está.
  async function valida() { const { error } = await sb.auth.refreshSession(); if (!error) return true; if (error.name !== 'AuthRetryableFetchError') await sb.auth.signOut({ scope: 'local' }).catch(() => { }); return false; }
  const sync = () => fila = fila.then(rodada, rodada);
  async function rodada() {
    if (!user) return; const dono = user.id, S = H.store(), meu = () => user && user.id === dono; clearTimeout(timer);
    try {
      const ok = r => { if (r.error) throw r.error; return r.data; };
      // A conta do navegador pode ter mudado em outra aba. Nunca envia nem recebe nada com a conta errada.
      const mesma = async () => { const { data, error } = await sb.auth.getSession(); if (error) throw error; const s = data.session; if (s && s.user.id !== dono) setTimeout(() => entrou(s.user), 0); return !!s && s.user.id === dono && meu(); };
      if (!await mesma()) return;
      for (const id of [...S.dels]) { ok(await sb.from('mapas').delete().eq('user_id', dono).eq('id', id)); if (!meu()) return; S.dels = S.dels.filter(q => q !== id); }
      for (const id of Object.keys(S.meta)) {
        const m = S.meta[id]; if (!m.dirty || !S.list[id]) continue; const n = m.dirty, q = JSON.parse(JSON.stringify(S.list[id])), rev = ok(await sb.rpc('salvar_mapa', { p_id: id, p_nome: q.name, p_dados: q, p_rev: m.rev || 0, p_dono: dono })); if (!meu()) return;
        if (rev === -1) { const r = ok(await sb.from('mapas').select('dados,rev').eq('user_id', dono).eq('id', id).maybeSingle()); if (!meu()) return; if (!r) { if (!await mesma()) return; m.rev = 0; continue; } H.conflito(id, r.dados); S.meta[id] = { rev: r.rev, dirty: 0 }; } else { m.rev = rev; m.dirty -= n; }
      }
      if (Date.now() - lastPull > 20000) {
        const rem = ok(await sb.from('mapas').select('id,rev').eq('user_id', dono)); if (!await mesma()) return; const R = new Map(rem.map(q => [q.id, q.rev])), sujo = id => S.meta[id]?.dirty || S.dels.includes(id), tinha = !rem.length && Object.values(S.meta).some(m => m.rev), novos = rem.filter(q => !sujo(q.id) && (!S.list[q.id] || S.meta[q.id]?.rev !== q.rev)).map(q => q.id), muda = [];
        for (let i = 0; i < novos.length; i += 40) for (const q of ok(await sb.from('mapas').select('id,dados,rev').eq('user_id', dono).in('id', novos.slice(i, i + 40)))) { if (!meu()) return; if (sujo(q.id)) continue; if (H.recebe(q.id, q.dados)) { S.meta[q.id] = { rev: q.rev, dirty: 0 }; muda.push(q.id); } }
        if (tinha && !await valida()) return;
        for (const id of Object.keys(S.list)) if (!R.has(id) && S.meta[id]?.rev && !sujo(id)) { delete S.list[id]; delete S.meta[id]; muda.push(id); }
        lastPull = Date.now(); if (muda.length) H.mudou(muda);
      }
      H.grava(); if (pend(S)) agenda(800); else st('Salvo na sua conta');
    } catch (e) {
      if (!meu()) return; console.error(e); H.grava(); if (e.code === 'P0001') return st(e.message); if (e.code === '42501') { st('Conta sem acesso'); valida(); return; } if (e.code === '23514') return st('Mapa grande demais para salvar na conta'); st(pend(S) ? 'Sem conexão: salvo neste aparelho' : 'Sem conexão com a conta'); agenda(15000);
    }
  }

  /* ---------- partida ---------- */
  async function entrou(u) {
    if (user && user.id === u.id) return; if (user) saiu(); user = u; known = true; lastPull = 0; eu(); try { localStorage.setItem('mpo-ja-entrou', '1'); } catch (e) { }
    const vazio = H.carrega(u.id); const t = Promise.all([sync(), lerPerfil().catch(() => { })]); if (vazio) await Promise.race([t, new Promise(r => setTimeout(r, 8000))]); if (!user || user.id !== u.id || recovering === 'indo') return; if (recovering) return H.go('nova-senha'); H.entrou(); t.then(() => { if (shown === 'conta' || shown === 'dados') desenha(shown, 1); });
  }
  function init(h) {
    H = h; if (!on) return; eventos(); eu(); try { if (sessionStorage.getItem('mpo-nova-senha')) recovering = true; } catch (e) { }
    if (/access_token=|error_code=/.test(location.hash)) history.replaceState(null, '', '#entrar'); // não há acesso por link, só senha ou código
    sb = supabase.createClient(cfg.url, cfg.chave, { auth: { detectSessionInUrl: false } });
    // chamadas ao Supabase dentro deste aviso travariam a biblioteca: por isso o setTimeout
    sb.auth.onAuthStateChange((ev, s) => setTimeout(() => {
      if (s && s.user) { const q = entrou(s.user); if (ev === 'SIGNED_IN' || !chegou) chegou = q; } else if (user) { H.toast('Sua sessão terminou. Entre de novo.'); saiu(); }
      if (!s) { const era = known; known = true; eu(); if (!era) H.rota(); }
    }, 0));
    addEventListener('textos', () => { if (shown === 'privacidade' || shown === 'cadastro' && !($('#c-nome') || {}).value) desenha(shown, 1); });
    addEventListener('online', () => user && sync()); document.addEventListener('visibilitychange', () => { if (user) sync(); });
    addEventListener('beforeunload', e => { if (user && pend(H.store())) { sync(); e.preventDefault(); } });
  }
  const jaEntrou = () => { try { return !!localStorage.getItem('mpo-ja-entrou'); } catch (e) { return false; } };
  return { on, init, get shown() { return document.body.dataset.view === 'conta' ? shown : ''; }, tela, desenha, touch, apagou, jaEntrou, get user() { return user; }, get known() { return known; }, get estado() { return estado; } };
})();
