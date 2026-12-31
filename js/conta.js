// Conta: cadastro, entrada, perfil e sincronização dos mapas com o Supabase.
const Conta = (() => {
  const cfg = window.MPO_CONFIG || {}, on = !!(cfg.url && cfg.chave), $ = q => document.querySelector(q);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  let sb = null, user = null, perfil = null, known = !on, H = null, recovering = false, frag = '';

  /* ---------- opções do formulário ---------- */
  const MERCADOS = ['Eventos corporativos', 'Eventos sociais', 'Shows', 'Audiovisual', 'Igreja', 'Outros'];
  const PROF = {
    'Palco': ['Roadie', 'Roadie de bateria', 'Roadie de cordas', 'Roadie de teclas', 'Stage manager', 'Diretor(a) de palco', 'Montador(a)', 'Carregador(a)', 'Rigger', 'Cenotécnico(a)'],
    'Som': ['Técnico(a) de PA', 'Técnico(a) de monitor', 'Assistente de som / microfonista', 'Técnico(a) de sistema', 'Técnico(a) de RF', 'Técnico(a) de gravação / som direto', 'Técnico(a) de transmissão'],
    'Luz e vídeo': ['Iluminador(a) / lighting designer', 'Operador(a) de luz', 'Técnico(a) de luz', 'Técnico(a) de LED', 'Operador(a) de vídeo / VJ', 'Cinegrafista', 'Eletricista / geradorista'],
    'Produção': ['Produtor(a)', 'Produtor(a) técnico(a)', 'Coordenador(a) técnico(a)', 'Tour manager', 'Contratante / promotor(a) de eventos', 'Dono(a) de locadora'],
    'Artistas': ['Músico / musicista', 'Cantor(a)', 'DJ', 'Diretor(a) musical'],
    'Outras': ['Voluntário(a) de igreja', 'Estudante', 'Outra'],
  };
  const ORIGENS = ['Google', 'Indicação', 'Facebook', 'Instagram', 'YouTube', 'Pela Casa do Roadie', 'Outros'];
  const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
  const ACEITE = 'Autorizo a Casa do Roadie a me enviar atualizações e mensagens por e-mail e WhatsApp.';

  const opts = (a, v) => a.map(q => `<option ${q === v ? 'selected' : ''}>${q}</option>`).join('');
  const err = id => `<small class="er" id="${id}-er"></small>`;
  const inp = (id, lb, x, v = '') => `<label for="${id}"><span>${lb}</span><input id="${id}" name="${id}" value="${esc(v)}" aria-describedby="${id}-er" ${x}>${err(id)}</label>`;
  const outro = (id, lb, v, show) => `<label for="${id}" class="outro" id="${id}-box" ${show ? '' : 'hidden'}><span>${lb}</span><input id="${id}" name="${id}" maxlength="80" value="${esc(v)}" aria-describedby="${id}-er">${err(id)}</label>`;
  const foneBR = v => { if (/^\s*\+/.test(v) && !/^\s*\+55/.test(v)) return v; const d = v.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11); return d.length < 3 ? d : `(${d.slice(0, 2)}) ` + (d.length > 10 ? d.slice(2, 7) + '-' + d.slice(7) : d.length > 6 ? d.slice(2, 6) + '-' + d.slice(6) : d.slice(2)); };
  // `p` são letras que deixam os ids únicos em cada formulário
  function campos(p, d = {}, novo) {
    const ms = d.mercados || [];
    return `<div class="g2">${inp(p + 'nome', 'Nome completo', 'autocomplete="name" maxlength="120"', d.nome)}${inp(p + 'nascimento', 'Nascimento', 'type="date" autocomplete="bday" min="1920-01-01"', d.nascimento)}
    <label for="${p}uf"><span>Estado</span><select id="${p}uf" name="uf" autocomplete="address-level1" aria-describedby="${p}uf-er"><option value="">Escolha</option>${opts(UFS, d.uf)}<option value="EX" ${d.uf === 'EX' ? 'selected' : ''}>Fora do Brasil</option></select>${err(p + 'uf')}</label>
    ${inp(p + 'cidade', 'Cidade', `autocomplete="address-level2" maxlength="80" list="${p}cids"`, d.cidade)}<datalist id="${p}cids"></datalist></div>
    <fieldset id="${p}mercados" aria-describedby="${p}mercados-er"><legend>Mercado de atuação <i>(marque um ou mais)</i></legend><div class="chips">${MERCADOS.map((m, i) => `<label for="${p}m${i}"><input type="checkbox" id="${p}m${i}" value="${m}" ${ms.includes(m) ? 'checked' : ''}><span>${m}</span></label>`).join('')}</div>${err(p + 'mercados')}</fieldset>
    ${outro(p + 'mercado_outro', 'Qual mercado?', d.mercado_outro, ms.includes('Outros'))}
    <div class="g2"><label for="${p}profissao"><span>Profissão</span><select id="${p}profissao" aria-describedby="${p}profissao-er"><option value="">Escolha sua função principal</option>${Object.keys(PROF).map(k => `<optgroup label="${k}">${opts(PROF[k], d.profissao)}</optgroup>`).join('')}</select>${err(p + 'profissao')}</label>
    ${inp(p + 'whatsapp', 'WhatsApp', 'type="tel" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="(11) 98888-7777"', d.whatsapp ? foneBR(d.whatsapp) : '')}</div>
    ${outro(p + 'profissao_outra', 'Qual profissão?', d.profissao_outra, d.profissao === 'Outra')}
    ${novo ? `<div class="g2">${inp(p + 'email', 'E-mail', 'type="email" autocomplete="email" inputmode="email" autocapitalize="none" maxlength="200"')}${senha(p + 'senha', 'Crie uma senha', 'new-password', '8 caracteres ou mais')}</div>` : ''}
    <div class="g2"><label for="${p}origem"><span>Como conheceu o site?</span><select id="${p}origem" aria-describedby="${p}origem-er"><option value="">Escolha</option>${opts(ORIGENS, d.origem)}</select>${err(p + 'origem')}</label>${outro(p + 'origem_outra', 'Conte onde', d.origem_outra, d.origem === 'Outros')}</div>
    <label class="aceite" for="${p}aceite"><input type="checkbox" id="${p}aceite" ${d.aceita_mensagens ? 'checked' : ''}><span>${ACEITE} <i>Opcional. Você pode mudar isso em Minha conta.</i></span></label>`;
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
    let email, pass; if (novo) { email = v('email').toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'Confira o e-mail.'; pass = $('#' + p + 'senha').value; if (pass.length < 8) e.senha = 'Use 8 caracteres ou mais.'; }
    return mostra(p, e, ['nome', 'nascimento', 'uf', 'cidade', 'mercados', 'mercado_outro', 'profissao', 'whatsapp', 'profissao_outra', 'email', 'senha', 'origem', 'origem_outra']) ? null : { d, email, pass };
  }
  // Escreve os erros ao lado dos campos e leva o foco ao primeiro
  function mostra(p, e, ks) { let f; for (const k of ks) { const el = $('#' + p + k), m = $(`#${p + k}-er`); if (!el || !m) continue; m.textContent = e[k] || ''; el.setAttribute('aria-invalid', !!e[k]); if (e[k] && !f) f = el; } if (f) { (f.matches('fieldset') ? f.querySelector('input') : f).focus(); } return !!f; }

  /* ---------- telas ---------- */
  const T = {
    espera: () => '<h1>Abrindo sua conta</h1><p role="status">Só um instante.</p>',
    cadastro: () => `<h1>Crie sua conta grátis</h1><p>Seus mapas ficam salvos na conta e abrem em qualquer aparelho. Já tem conta? <a href="#entrar">Entrar</a></p><form id="f-cadastro" novalidate>${campos('c-', {}, 1)}<p class="msg" role="alert"></p><button class="cta">Criar conta</button><p class="fine">Usamos seus dados para manter a conta e entender quem usa o site. Veja a <a href="#privacidade">privacidade</a>.</p></form>`,
    entrar: () => `<h1>Entrar</h1><p>Ainda não tem conta? <a href="#cadastro">Criar conta grátis</a></p><form id="f-entrar" class="curto" novalidate>${inp('e-email', 'E-mail', 'type="email" autocomplete="username" inputmode="email" autocapitalize="none"')}${senha('e-senha', 'Senha', 'current-password')}<p class="msg" role="alert"></p><button class="cta">Entrar</button><a href="#recuperar">Esqueci a senha</a></form>`,
    recuperar: () => `<h1>Recuperar senha</h1><p>Enviamos um link para você criar outra senha.</p><form id="f-recuperar" class="curto" novalidate>${inp('r-email', 'E-mail da conta', 'type="email" autocomplete="username" inputmode="email" autocapitalize="none"')}<p class="msg" role="alert"></p><button class="cta">Enviar link</button><a href="#entrar">Voltar</a></form>`,
    'nova-senha': () => `<h1>Crie outra senha</h1><form id="f-nova" class="curto" novalidate>${senha('n-senha', 'Nova senha', 'new-password', '8 caracteres ou mais')}<p class="msg" role="alert"></p><button class="cta">Salvar senha</button></form>`,
    conta: () => perfil ? `<h1>Minha conta</h1><p>${esc(user.email)}</p><div class="btns"><a class="cta" href="#editor">Abrir meus mapas</a><button type="button" id="b-sair">Sair</button></div><h2>Meus dados</h2><form id="f-perfil" novalidate>${campos('p-', perfil)}<p class="msg" role="alert"></p><button class="cta">Salvar dados</button></form><h2>Excluir conta</h2><p>Apaga seus dados e todos os seus mapas. Não dá para desfazer.</p><button type="button" id="b-excluir">Excluir minha conta</button><p class="msg" id="m-excluir" role="alert"></p>` : `<h1>Minha conta</h1><p>Não foi possível carregar seus dados agora.</p><div class="btns"><button type="button" id="b-tentar" class="cta">Tentar de novo</button><button type="button" id="b-sair">Sair</button></div>`,
    privacidade: () => `<h1>Privacidade</h1><div class="txt"><p>O Mapa de Palco Online é uma ferramenta da Casa do Roadie. Esta página diz o que guardamos e para quê.</p><h2>O que guardamos</h2><p>As respostas do cadastro (nome, nascimento, cidade, estado, mercado, profissão, e-mail, WhatsApp e como conheceu o site), sua senha em forma cifrada e os mapas que você cria.</p><h2>Para que usamos</h2><p>Para manter sua conta, salvar seus mapas e entender o perfil de quem usa o site. Só enviamos atualizações e mensagens se você marcar a autorização, que é opcional e pode ser retirada quando quiser em Minha conta.</p><h2>Onde fica</h2><p>Em um banco de dados na nuvem, no serviço Supabase. Cada pessoa só acessa os próprios mapas. A equipe da Casa do Roadie que administra o site tem acesso ao cadastro. Uma cópia dos mapas fica no navegador enquanto você está com a conta aberta.</p><h2>Seus direitos</h2><p>Você pode ver, corrigir e apagar seus dados em Minha conta. Excluir a conta apaga o cadastro e os mapas do banco do site.</p>${cfg.contato ? `<p>Para outros pedidos sobre seus dados, escreva para <a href="mailto:${esc(cfg.contato)}">${esc(cfg.contato)}</a>.</p>` : ''}</div>`,
  };
  const VIEWS = Object.keys(T); let shown = '';
  // O que mostrar para um endereço (#cadastro, #conta...). null: não é uma tela de conta.
  function tela(h) {
    if (!on || !VIEWS.includes(h) || h === 'espera') return null;
    if (h === 'privacidade') return h; if (!known) return 'espera';
    if (h === 'nova-senha') return user ? h : 'entrar'; if (h === 'conta') return user ? h : 'entrar'; return user ? 'conta' : h;
  }
  function desenha(v, force) { if (v === shown && !force) return; shown = v; $('#cbox').innerHTML = T[v](); document.body.dataset.conta = v; if (v === 'conta' && perfil) cidades('p-'); const f = v === 'entrar' && $('#e-email'); if (f && matchMedia('(pointer:fine)').matches) f.focus(); scrollTo(0, 0); }
  let CID = null; async function cidades(p) { const uf = $(`#${p}uf`)?.value; if (!uf) return; CID ??= new Promise(ok => { const q = document.createElement('script'); q.src = 'js/cidades.js'; q.onload = () => ok(window.MPO_CIDADES || {}); q.onerror = () => { CID = null; ok({}); }; document.head.append(q); }); const a = (await CID)[uf] || [], el = $(`#${p}cids`); if (el && $(`#${p}uf`).value === uf) el.innerHTML = a.map(q => `<option value="${esc(q)}">`).join(''); }

  const ERR = { invalid_credentials: 'E-mail ou senha não conferem.', user_already_exists: 'Este e-mail já tem conta. Use Entrar.', email_exists: 'Este e-mail já tem conta. Use Entrar.', email_not_confirmed: 'Confirme o e-mail pelo link que enviamos e entre de novo.', weak_password: 'Escolha uma senha mais forte.', same_password: 'Use uma senha diferente da atual.', over_email_send_rate_limit: 'Muitos envios de e-mail agora. Tente mais tarde.', over_request_rate_limit: 'Muitas tentativas. Espere um pouco.', email_address_not_authorized: 'O envio de e-mails do site ainda não está ligado. Fale com a Casa do Roadie.', email_address_invalid: 'Confira o e-mail.', signup_disabled: 'O cadastro está fechado no momento.' };
  const dizer = e => ERR[e.code] || (e.name === 'AuthRetryableFetchError' || /fetch|network|load failed/i.test(e.message || '') ? 'Sem conexão. Confira a internet e tente de novo.' : 'Não deu certo. Tente de novo em instantes.');
  const site = () => location.origin + location.pathname;
  const FORM = {
    async 'f-cadastro'(say) {
      const q = ler('c-', 1); if (!q) return; const { data, error } = await sb.auth.signUp({ email: q.email, password: q.pass, options: { data: q.d, emailRedirectTo: site() } }); if (error) throw error;
      if (data.user && data.user.identities && !data.user.identities.length) return say('Este e-mail já tem conta. Use Entrar.');
      if (!data.session) { $('#cbox').innerHTML = `<h1>Confirme seu e-mail</h1><p>Enviamos um link para <b>${esc(q.email)}</b>. Abra a mensagem e toque no link para ativar a conta. Se não achar, olhe no spam.</p><a class="cta" href="#entrar">Já confirmei</a>`; shown = ''; scrollTo(0, 0); }
    },
    async 'f-entrar'() { const email = $('#e-email').value.trim().toLowerCase(), pass = $('#e-senha').value; if (mostra('e-', { email: email ? '' : 'Informe o e-mail.', senha: pass ? '' : 'Informe a senha.' }, ['email', 'senha'])) return; const { error } = await sb.auth.signInWithPassword({ email, password: pass }); if (error) throw error; },
    async 'f-recuperar'(say) { const email = $('#r-email').value.trim().toLowerCase(); if (mostra('r-', { email: email ? '' : 'Informe o e-mail.' }, ['email'])) return; const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: site() }); if (error) throw error; say('Se este e-mail tiver conta, o link chega em alguns minutos. Olhe também no spam.', 1); },
    async 'f-nova'() { const pass = $('#n-senha').value; if (mostra('n-', { senha: pass.length < 8 ? 'Use 8 caracteres ou mais.' : '' }, ['senha'])) return; const { error } = await sb.auth.updateUser({ password: pass }); if (error) throw error; recovering = false; H.toast('Senha alterada'); H.go('editor'); },
    async 'f-perfil'(say) { const q = ler('p-'); if (!q) return; const { data, error } = await sb.from('perfis').update(q.d).eq('id', user.id).select().single(); if (error) throw error; perfil = data; say('Dados salvos.', 1); },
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
      if (b.id === 'b-tentar') { await lerPerfil(); desenha('conta', 1); }
      if (b.id === 'b-sair') sair();
      if (b.id === 'b-excluir') { if (Date.now() - arm > 8000) { arm = Date.now(); b.textContent = 'Toque de novo para confirmar'; setTimeout(() => { if (b.isConnected) b.textContent = 'Excluir minha conta'; }, 8000); return; } b.disabled = true; const { error } = await sb.rpc('excluir_conta'); if (error) { b.disabled = false; $('#m-excluir').textContent = dizer(error); return; } const id = user.id; saiu(); H.limpar(id); await sb.auth.signOut({ scope: 'local' }).catch(() => { }); H.toast('Conta excluída'); }
    });
  }
  async function sair() {
    await sync(); const S = H.store(), falta = pend(S);
    if (falta && !sair.ok) { sair.ok = 1; setTimeout(() => sair.ok = 0, 8000); return H.toast('Há mapas ainda não enviados. Toque em Sair de novo para sair mesmo assim.'); }
    const id = user && user.id; if (!id) return; saiu(); H.limpar(id); await sb.auth.signOut({ scope: 'local' }).catch(() => { });
  }
  function saiu() { if (!user) return; user = perfil = null; clearTimeout(timer); document.body.classList.remove('logado'); shown = ''; H.saiu(); }
  async function lerPerfil() { const { data } = await sb.from('perfis').select('*').eq('id', user.id).maybeSingle(); if (data) perfil = data; if (perfil) $('#uini').textContent = perfil.nome[0].toUpperCase(); }

  /* ---------- sincronização ---------- */
  let timer = 0, fila = Promise.resolve(), estado = 'Salvo na sua conta', lastPull = 0;
  const pend = S => S.dels.length || Object.values(S.meta).some(m => m.dirty);
  const st = t => { estado = t; H.status(t); };
  const agenda = ms => { clearTimeout(timer); timer = setTimeout(sync, ms); };
  function touch(id) { if (!user) return; const M = H.store().meta; (M[id] ??= { rev: 0, dirty: 0 }).dirty++; st('Salvando…'); agenda(1200); }
  function apagou(id) { if (!user) return; const S = H.store(), m = S.meta[id]; delete S.meta[id]; if (m) S.dels.push(id); st('Salvando…'); agenda(300); }
  const sync = () => fila = fila.then(rodada, rodada);
  async function rodada() {
    if (!user) return; const dono = user.id, S = H.store(), meu = () => user && user.id === dono; clearTimeout(timer);
    try {
      const ok = r => { if (r.error) throw r.error; return r.data; };
      for (const id of [...S.dels]) { ok(await sb.from('mapas').delete().eq('id', id)); if (!meu()) return; S.dels = S.dels.filter(q => q !== id); }
      for (const id of Object.keys(S.meta)) {
        const m = S.meta[id]; if (!m.dirty || !S.list[id]) continue; const n = m.dirty, q = JSON.parse(JSON.stringify(S.list[id])), rev = ok(await sb.rpc('salvar_mapa', { p_id: id, p_nome: q.name, p_dados: q, p_rev: m.rev || 0 })); if (!meu()) return;
        if (rev === -1) { const r = ok(await sb.from('mapas').select('dados,rev').eq('id', id).maybeSingle()); if (!meu()) return; if (!r) { m.rev = 0; continue; } H.conflito(id, r.dados); S.meta[id] = { rev: r.rev, dirty: 0 }; } else { m.rev = rev; m.dirty -= n; }
      }
      if (Date.now() - lastPull > 20000) {
        const rem = ok(await sb.from('mapas').select('id,rev')); if (!meu()) return; const R = new Map(rem.map(q => [q.id, q.rev])), sujo = id => S.meta[id]?.dirty || S.dels.includes(id), novos = rem.filter(q => !sujo(q.id) && (!S.list[q.id] || S.meta[q.id]?.rev !== q.rev)).map(q => q.id), muda = [];
        for (let i = 0; i < novos.length; i += 40) for (const q of ok(await sb.from('mapas').select('id,dados,rev').in('id', novos.slice(i, i + 40)))) { if (!meu()) return; if (sujo(q.id)) continue; if (H.recebe(q.id, q.dados)) { S.meta[q.id] = { rev: q.rev, dirty: 0 }; muda.push(q.id); } }
        for (const id of Object.keys(S.list)) if (!R.has(id) && S.meta[id]?.rev && !sujo(id)) { delete S.list[id]; delete S.meta[id]; muda.push(id); }
        lastPull = Date.now(); if (muda.length) H.mudou(muda);
      }
      H.grava(); if (pend(S)) agenda(800); else st('Salvo na sua conta');
    } catch (e) {
      if (!meu()) return; console.error(e); H.grava(); if (e.code === 'P0001') return st(e.message); if (e.code === '23514') return st('Mapa grande demais para salvar na conta'); st(pend(S) ? 'Sem conexão: salvo neste aparelho' : 'Sem conexão com a conta'); agenda(15000);
    }
  }

  /* ---------- partida ---------- */
  async function entrou(u) {
    if (user && user.id === u.id) return; user = u; known = true; lastPull = 0; document.body.classList.add('logado'); $('#uini').textContent = (u.email || '?')[0].toUpperCase(); try { localStorage.setItem('mpo-ja-entrou', '1'); } catch (e) { }
    const vazio = H.carrega(u.id); const t = Promise.all([sync(), lerPerfil().catch(() => { })]); if (vazio) await Promise.race([t, new Promise(r => setTimeout(r, 8000))]); if (!user) return; if (recovering) return H.go('nova-senha'); H.entrou(/type=signup/.test(frag)); t.then(() => { if (document.body.dataset.conta === 'conta' && shown === 'conta') desenha('conta', 1); });
  }
  function init(h) {
    H = h; if (!on) return; frag = location.hash; eventos();
    sb = supabase.createClient(cfg.url, cfg.chave, { auth: { flowType: 'implicit' } });
    // chamadas ao Supabase dentro deste aviso travariam a biblioteca: por isso o setTimeout
    sb.auth.onAuthStateChange((ev, s) => setTimeout(() => {
      if (ev === 'PASSWORD_RECOVERY') { recovering = true; if (user) H.go('nova-senha'); }
      if (s && s.user) entrou(s.user); else if (user) { H.toast('Sua sessão terminou. Entre de novo.'); saiu(); }
      if (!s) { const era = known; known = true; if (!era) { if (/error_code=|error=/.test(frag)) { H.toast(/otp_expired/.test(frag) ? 'Este link venceu. Peça outro.' : 'O link não funcionou. Peça outro.'); H.go('entrar'); } else H.rota(); } }
    }, 0));
    addEventListener('online', () => user && sync()); document.addEventListener('visibilitychange', () => { if (user) sync(); });
    addEventListener('beforeunload', e => { if (user && pend(H.store())) { sync(); e.preventDefault(); } });
  }
  const jaEntrou = () => { try { return !!localStorage.getItem('mpo-ja-entrou'); } catch (e) { return false; } };
  return { on, init, tela, desenha, touch, apagou, jaEntrou, get user() { return user; }, get known() { return known; }, get estado() { return estado; } };
})();
