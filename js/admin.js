// Painel administrativo. Aqui só há telas: quem decide o que cada pessoa pode fazer é o banco (supabase/painel.sql).
(() => {
  const cfg = window.MPO_CONFIG || {}, $ = q => document.querySelector(q), esc = Textos.esc, M = $('#m'), F = $('#ficha');
  const sb = supabase.createClient(cfg.url, cfg.chave, { auth: { detectSessionInUrl: false } });
  const ABAS = { inicio: 'Início', contas: 'Cadastros', textos: 'Textos do site', equipe: 'Equipe', registro: 'Histórico' };
  const dt = (v, h) => v ? new Date(v.length === 10 ? v + 'T12:00' : v).toLocaleString('pt-BR', h ? { dateStyle: 'short', timeStyle: 'short' } : { dateStyle: 'short' }) : '-';
  const fone = v => { const m = /^\+55(\d\d)(\d{4,5})(\d{4})$/.exec(v || ''); return m ? `(${m[1]}) ${m[2]}-${m[3]}` : v; };
  const ERR = { invalid_credentials: 'E-mail ou senha não conferem.', email_not_confirmed: 'Confirme o e-mail no site antes de entrar.', user_banned: 'Esta conta está bloqueada.', mfa_verification_failed: 'Código errado. Espere o próximo e tente de novo.', mfa_challenge_expired: 'O código venceu. Digite o atual.', over_request_rate_limit: 'Muitas tentativas. Espere um pouco.', over_email_send_rate_limit: 'Muitos e-mails agora. Tente mais tarde.' };
  const dizer = e => e.code === 'P0001' ? e.message : e.code === '23514' ? 'Algum campo não foi aceito. Confira os dados.' : e.code === '42501' ? 'Seu acesso ao painel terminou. Entre de novo.' : ERR[e.code] || (/fetch|network|load failed/i.test(e.message || '') ? 'Sem conexão. Tente de novo.' : 'Não deu certo. Tente de novo.');
  let nt; const n = $('#nota'), nota = t => { (F.open ? F : document.body).append(n); n.textContent = t; n.hidden = false; clearTimeout(nt); nt = setTimeout(() => n.hidden = true, 5000); };
  const ok = r => { if (r.error) throw r.error; return r.data; }, rpc = async (f, a) => ok(await sb.rpc('admin_' + f, a));
  const campo = (id, lb, v = '', x = '') => `<label><span>${lb}</span><input id="${id}" value="${esc(v)}" ${x}></label>`;

  /* ---------- entrada: senha e código do celular ---------- */
  const tela = h => { $('#abas').hidden = true; if (F.open) F.close(); M.innerHTML = h; };
  const codigo = '<label><span>Código de 6 números</span><input id="cod" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></label><p class="msg" role="alert"></p>';
  let fator = null;
  async function porta() {
    const { data: { session } } = await sb.auth.getSession(); $('#sair').hidden = !session;
    if (!session) return tela(`<form class="porta" id="f-entrar"><h1>Painel</h1>${campo('em', 'E-mail', '', 'type="email" autocomplete="username" autocapitalize="none" required')}${campo('se', 'Senha', '', 'type="password" autocomplete="current-password" required')}<p class="msg" role="alert"></p><button class="cta">Entrar</button><a href="index.html#recuperar">Esqueci a senha</a></form>`);
    try {
      if (!await rpc('eu')) return tela(`<div class="porta"><h1>Painel</h1><p>A conta ${esc(session.user.email)} não faz parte da equipe do painel.</p><p>Toque em Sair para entrar com outra, ou <a href="index.html">volte ao site</a>.</p></div>`);
      if (ok(await sb.auth.mfa.getAuthenticatorAssuranceLevel()).currentLevel === 'aal2') return abre();
      const L = ok(await sb.auth.mfa.listFactors()); fator = L.totp[0]?.id;
      if (fator) return tela(`<form class="porta" id="f-codigo"><h1>Código do celular</h1><p>Abra o aplicativo autenticador e digite o código do Mapa de Palco.</p>${codigo}<button class="cta">Abrir painel</button></form>`);
      for (const q of L.all) if (q.status !== 'verified') await sb.auth.mfa.unenroll({ factorId: q.id });
      const n = ok(await sb.auth.mfa.enroll({ factorType: 'totp', issuer: 'Mapa de Palco', friendlyName: 'Painel ' + Date.now() })); fator = n.id;
      tela(`<form class="porta" id="f-codigo"><h1>Proteja o painel</h1><p>O painel mostra os dados de todo mundo. Por isso, além da senha, ele pede um código que só o seu celular gera.</p><p>Abra um aplicativo autenticador, como o Google Authenticator ou o app Senhas da Apple, e leia este código:</p><img class="qr" src="${esc(n.totp.qr_code)}" alt="QR code para o aplicativo autenticador"><p>Está no mesmo aparelho? <a href="${esc(n.totp.uri)}">Abrir no autenticador</a> ou digite esta chave nele:</p><code>${esc(n.totp.secret)}</code>${codigo}<button class="cta">Ativar e abrir painel</button></form>`);
    } catch (e) { console.error(e); tela(`<div class="porta"><h1>Painel</h1><p>${esc(dizer(e))}</p><button type="button" data-ac="porta">Tentar de novo</button></div>`); }
  }

  /* ---------- abas ---------- */
  let aba = 'inicio';
  function abre() { $('#abas').hidden = false; ir(ABAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio'); }
  async function ir(a) { aba = a; history.replaceState(null, '', '#' + a); $('#abas').innerHTML = Object.keys(ABAS).map(k => `<button type="button" data-aba="${k}" ${k === a ? 'aria-current="page"' : ''}>${ABAS[k]}</button>`).join(''); M.innerHTML = `<h1>${ABAS[a]}</h1><div id="c"><p role="status">Carregando.</p></div>`; try { await VER[a](); } catch (e) { falhou(e); } }
  function falhou(e) { console.error(e); if (e.code === '42501') { nota(dizer(e)); return porta(); } const c = $('#c'); if (c && /Carregando/.test(c.textContent)) c.innerHTML = `<p>${esc(dizer(e))}</p><button type="button" data-aba="${aba}">Tentar de novo</button>`; else nota(dizer(e)); }
  let busca = { p_busca: '', p_filtro: '', p_pular: 0 }; const POR = 50;
  const FILT = { '': 'Todas as contas', aceitam: 'Aceitam mensagens', sem_confirmar: 'E-mail sem confirmar', bloqueadas: 'Bloqueadas', sem_mapas: 'Sem nenhum mapa', equipe: 'Equipe do painel' };
  const tags = q => (q.equipe ? '<span class="tag sim">Equipe</span> ' : '') + (q.bloqueado ? '<span class="tag ruim">Bloqueada</span> ' : '') + (q.confirmado ? '' : '<span class="tag">Sem confirmar</span>');
  const VER = {
    async inicio() {
      const r = await rpc('resumo'), n = [['contas', 'contas'], ['novas7', 'novas em 7 dias'], ['novas30', 'novas em 30 dias'], ['ativas30', 'entraram em 30 dias'], ['mapas', 'mapas salvos'], ['aceitam', 'aceitam mensagens'], ['sem_confirmar', 'sem confirmar e-mail'], ['bloqueadas', 'bloqueadas']];
      const g = (t, a) => `<section><h3>${t}</h3><ul>${a.map(([k, v]) => `<li><span>${esc(k)}</span><b>${v}</b><i style="width:${Math.max(2, v / a[0][1] * 100)}%"></i></li>`).join('') || '<li>Ainda sem dados.</li>'}</ul></section>`;
      $('#c').innerHTML = `<div class="nums">${n.map(([k, l]) => `<div><b>${r[k]}</b><span>${l}</span></div>`).join('')}</div><div class="graf">${g('Como conheceram', r.origem)}${g('Mercado', r.mercado)}${g('Profissão', r.profissao)}${g('Estado', r.uf)}</div>`;
    },
    async contas() {
      $('#c').innerHTML = `<form class="filtros" id="f-busca"><input id="bq" type="search" aria-label="Buscar" placeholder="Nome, e-mail, cidade ou WhatsApp" value="${esc(busca.p_busca)}"><select id="bf" aria-label="Filtrar">${Object.keys(FILT).map(k => `<option value="${k}" ${k === busca.p_filtro ? 'selected' : ''}>${FILT[k]}</option>`).join('')}</select><button type="button" data-ac="csv">Baixar planilha</button></form><div id="lista"><p role="status">Carregando.</p></div>`; await lista();
    },
    async textos() {
      await Textos.carrega(); let g = '', h = '';
      for (const [k, d] of Object.entries(Textos.DEF)) {
        if (d.grupo !== g) h += `<h2>${g = d.grupo}</h2>`; const v = Textos.get(k), a = `id="t-${k}" aria-describedby="a-${k}" maxlength="${d.max || 20000}"`;
        h += `<form class="txt1" data-texto="${k}"><label><span>${d.nome}</span>${d.tipo === 'escolha' ? `<select ${a}>${Object.entries(d.opcoes).map(([o, n]) => `<option value="${o}" ${o === v ? 'selected' : ''}>${n}</option>`).join('')}</select>` : ['texto', 'lista', 'longo'].includes(d.tipo) ? `<textarea ${a} rows="${{ texto: 3, lista: 8, longo: 14 }[d.tipo]}">${esc(v)}</textarea>` : `<input ${a} type="${d.tipo || 'text'}" value="${esc(v)}">`}</label><small id="a-${k}">${d.ajuda || ''}</small><div class="btns"><button class="cta">Salvar</button><button type="button" data-ac="original">Voltar ao original</button></div></form>`;
      }
      $('#c').innerHTML = h;
    },
    async equipe() { equipe(await rpc('equipe')); },
    async registro() {
      const r = await rpc('registro'); $('#c').innerHTML = `<p>Tudo o que a equipe fez no painel, do mais recente para o mais antigo (até 200).</p><br><div class="tab"><table><thead><tr><th>Quando</th><th>Quem</th><th>O que fez</th><th>Conta</th></tr></thead><tbody>${r.map(q => `<tr><td>${dt(q.em, 1)}</td><td>${esc(q.quem)}</td><td>${esc(q.acao)}${q.detalhe ? `<small>${esc(Textos.DEF[q.detalhe]?.nome || q.detalhe)}</small>` : ''}</td><td>${esc(q.alvo || '-')}</td></tr>`).join('') || '<tr><td colspan="4">Nada ainda.</td></tr>'}</tbody></table></div>`;
    },
  };
  function equipe(a) {
    $('#c').innerHTML = `<p>Quem está aqui vê e muda tudo neste painel. Ponha só quem precisa.</p><br><div class="tab"><table><thead><tr><th>Pessoa</th><th>Desde</th><th>Código do celular</th><th></th></tr></thead><tbody>${a.map(q => `<tr><td>${esc(q.nome || q.email)}<small>${esc(q.email)}</small></td><td>${dt(q.desde)}</td><td>${q.celular ? 'Ativado' : 'Ainda não ativou'}</td><td>${q.eu ? 'Você' : `<button type="button" data-tirar="${esc(q.id)}" data-nome="${esc(q.email)}">Tirar da equipe</button>`}</td></tr>`).join('')}</tbody></table></div><h2>Pôr na equipe</h2><form id="f-equipe" class="lin">${campo('eq', 'E-mail da conta no site', '', 'type="email" autocapitalize="none" required')}<button class="cta">Pôr na equipe</button></form>`;
  }
  let vez = 0;
  async function lista() {
    const n = ++vez, r = await rpc('contas', { ...busca, p_limite: POR }); if (n !== vez || !$('#lista')) return; const de = busca.p_pular;
    $('#lista').innerHTML = `<div class="tab"><table><thead><tr><th>Nome</th><th>WhatsApp</th><th>Cidade</th><th>Profissão</th><th>Mapas</th><th>Mensagens</th><th>Cadastro</th></tr></thead><tbody>${r.itens.map(q => `<tr data-id="${esc(q.id)}"><td><button type="button">${esc(q.nome)}</button><small>${esc(q.email)}</small>${tags(q)}</td><td>${esc(fone(q.whatsapp))}</td><td>${esc(q.cidade)}, ${esc(q.uf)}</td><td>${esc(q.profissao_outra || q.profissao)}</td><td>${q.mapas}</td><td>${q.aceita_mensagens ? 'Aceita' : 'Não'}</td><td>${dt(q.criado_em)}</td></tr>`).join('') || '<tr><td colspan="7">Nenhuma conta encontrada.</td></tr>'}</tbody></table></div><div class="pag"><span>${r.total ? `${de + 1} a ${de + r.itens.length} de ${r.total}` : ''}</span>${de ? '<button type="button" data-pag="-1">Anteriores</button>' : ''}${de + r.itens.length < r.total ? '<button type="button" data-pag="1">Próximas</button>' : ''}</div>`;
  }
  async function csv() {
    const r = await rpc('contas', { ...busca, p_pular: 0, p_limite: 5000 });
    const C = [['Nome', 'nome'], ['E-mail', 'email'], ['WhatsApp', q => fone(q.whatsapp)], ['Cidade', 'cidade'], ['UF', 'uf'], ['Nascimento', q => dt(q.nascimento)], ['Mercados', q => q.mercados.join(', ')], ['Outro mercado', 'mercado_outro'], ['Profissão', 'profissao'], ['Outra profissão', 'profissao_outra'], ['Como conheceu', 'origem'], ['Onde', 'origem_outra'], ['Aceita mensagens', q => q.aceita_mensagens ? 'Sim' : 'Não'], ['Autorizou em', q => q.aceite_em ? dt(q.aceite_em, 1) : ''], ['E-mail confirmado', q => q.confirmado ? 'Sim' : 'Não'], ['Bloqueada', q => q.bloqueado ? 'Sim' : 'Não'], ['Mapas', 'mapas'], ['Último acesso', q => q.ultimo_acesso ? dt(q.ultimo_acesso, 1) : ''], ['Cadastro', q => dt(q.criado_em, 1)]];
    const cel = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }; // texto digitado por alguém nunca vira fórmula
    const t = '\ufeff' + [C.map(c => cel(c[0])), ...r.itens.map(q => C.map(c => cel(typeof c[1] === 'function' ? c[1](q) : q[c[1]])))].map(l => l.join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = `cadastros-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); nota(r.total > r.itens.length ? `Baixadas as ${r.itens.length} mais recentes de ${r.total}` : `${r.itens.length} contas baixadas`);
  }

  /* ---------- ficha de uma conta ---------- */
  let Q = null;
  async function ficha(id) {
    Q = await rpc('conta', { p_id: id }); if (!Q) { if (F.open) F.close(); return nota('Esta conta não existe mais.'); } const profs = Object.values(Textos.grupos()).flat(); if (!profs.includes(Q.profissao)) profs.unshift(Q.profissao);
    F.innerHTML = `<div class="topo"><div><h2>${esc(Q.nome)}</h2><p>${esc(Q.email)} ${tags(Q)}</p></div><button type="button" data-ac="fechar">Fechar</button></div>
    <p><small>Cadastro em ${dt(Q.criado_em, 1)}. Último acesso: ${dt(Q.ultimo_acesso, 1)}. Aparelhos conectados: ${Q.aparelhos}.</small></p>
    <h3>Dados</h3><form id="f-dados"><div class="g2a">${campo('d-nome', 'Nome', Q.nome, 'maxlength="120" required')}${campo('d-whatsapp', 'WhatsApp', fone(Q.whatsapp), 'type="tel" required')}${campo('d-cidade', 'Cidade', Q.cidade, 'maxlength="80" required')}${campo('d-uf', 'UF (EX para fora do Brasil)', Q.uf, 'maxlength="2" required')}${campo('d-nascimento', 'Nascimento', Q.nascimento, 'type="date" required')}<label><span>Profissão</span><select id="d-profissao">${profs.map(q => `<option ${q === Q.profissao ? 'selected' : ''}>${esc(q)}</option>`).join('')}</select></label></div>
    <p><small>Mercado: ${esc(Q.mercados.join(', '))}${Q.mercado_outro ? ` (${esc(Q.mercado_outro)})` : ''}. Conheceu por: ${esc(Q.origem)}${Q.origem_outra ? ` (${esc(Q.origem_outra)})` : ''}.${Q.profissao_outra ? ` Outra profissão: ${esc(Q.profissao_outra)}.` : ''}</small></p>
    ${Q.aceita_mensagens ? `<label class="cx"><input type="checkbox" id="d-aceita" checked><span>Aceita mensagens, desde ${dt(Q.aceite_em, 1)}</span></label>` : '<p><small>Não aceita mensagens. Só a própria pessoa pode autorizar, em Minha conta.</small></p>'}<button class="cta">Salvar dados</button></form>
    <h3>Senha e acesso</h3>${Q.equipe ? '<p>Esta conta é da equipe do painel. Para bloquear, trocar o e-mail ou excluir, tire da equipe antes.</p><br>' : ''}<div class="btns"><button type="button" data-ac="codigo" ${Q.bloqueado ? 'disabled' : ''}>Enviar código para nova senha</button>${Q.equipe ? '' : `<button type="button" data-ac="desconectar">Desconectar aparelhos</button><button type="button" class="${Q.bloqueado ? '' : 'risco'}" data-ac="bloquear">${Q.bloqueado ? 'Desbloquear conta' : 'Bloquear conta'}</button>`}</div>
    ${Q.equipe ? '' : `<h3>Trocar e-mail</h3><form id="f-email"><div class="lin">${campo('d-email', 'E-mail novo', '', 'type="email" autocapitalize="none" required')}<button>Trocar e-mail</button></div><small>A pessoa sai de todos os aparelhos e confirma o e-mail novo com um código ao entrar.</small></form>`}
    <h3>Mapas (${Q.mapas.length})</h3>${Q.mapas.length ? `<ul>${Q.mapas.map(q => `<li>${esc(q.nome)}, ${dt(q.em, 1)}</li>`).join('')}</ul>` : '<p>Nenhum mapa.</p>'}
    <h3>Histórico no painel</h3>${Q.registro.length ? `<ul>${Q.registro.map(q => `<li>${dt(q.em, 1)}: ${esc(q.acao)}${q.detalhe ? ` (${esc(q.detalhe)})` : ''}</li>`).join('')}</ul>` : '<p>Nada ainda.</p>'}
    ${Q.equipe ? '' : '<h3>Excluir</h3><button type="button" class="risco" data-ac="excluir">Excluir conta e mapas</button>'}`;
    if (!n.hidden) F.append(n); if (!F.open) { F.showModal(); F.scrollTop = 0; }
  }
  const volta = async t => { nota(t); await ficha(Q.id); if (aba === 'contas') await lista(); };
  const AC = {
    porta, csv, fechar: () => F.close(),
    async codigo() { const e = await rpc('codigo', { p_id: Q.id }); ok(await sb.auth.resetPasswordForEmail(e)); await volta('Código enviado. A pessoa usa em Entrar > Esqueci a senha > Já tenho um código.'); },
    async desconectar() { if (!confirm(`Desconectar ${Q.nome} de todos os aparelhos?`)) return; await rpc('desconectar', { p_id: Q.id }); await volta('Aparelhos desconectados'); },
    async bloquear() { if (Q.bloqueado) { if (!confirm(`Desbloquear ${Q.nome}?`)) return; await rpc('bloquear', { p_id: Q.id, p_bloquear: false }); return volta('Conta desbloqueada'); } const m = prompt(`Bloquear ${Q.nome}? A pessoa perde o acesso na hora, e os mapas ficam guardados.\n\nMotivo (só a equipe vê):`); if (m === null) return; await rpc('bloquear', { p_id: Q.id, p_bloquear: true, p_motivo: m.trim() || null }); await volta('Conta bloqueada'); },
    async excluir() { const m = prompt(`Excluir ${Q.nome}, com cadastro e ${Q.mapas.length} mapas? Não dá para desfazer.\n\nEscreva EXCLUIR para confirmar:`); if (m === null) return; if (m.trim().toUpperCase() !== 'EXCLUIR') return nota('Nada foi excluído.'); await rpc('excluir', { p_id: Q.id }); F.close(); nota('Conta excluída'); if (aba === 'contas') await lista(); },
    async original(b) { const k = b.closest('form').dataset.texto; if (!confirm(`Voltar "${Textos.DEF[k].nome}" ao texto original?`)) return; await rpc('texto', { p_chave: k, p_valor: null }); await Textos.carrega(); $('#t-' + k).value = Textos.get(k); nota('Texto original de volta'); },
  };
  const ENV = {
    async 'f-entrar'() { ok(await sb.auth.signInWithPassword({ email: $('#em').value.trim().toLowerCase(), password: $('#se').value })); await porta(); },
    async 'f-codigo'() { ok(await sb.auth.mfa.challengeAndVerify({ factorId: fator, code: $('#cod').value.replace(/\D/g, '') })); await porta(); },
    async 'f-busca'() { busca = { p_busca: $('#bq').value, p_filtro: $('#bf').value, p_pular: 0 }; await lista(); },
    async 'f-equipe'() { const e = $('#eq').value.trim(); if (!confirm(`Dar a ${e} acesso total ao painel?`)) return; equipe(await rpc('equipe', { p_email: e })); nota('Pessoa na equipe'); },
    async 'f-email'() { const e = $('#d-email').value.trim().toLowerCase(); if (!confirm(`Trocar o e-mail de ${Q.nome} para ${e}?`)) return; await rpc('email', { p_id: Q.id, p_email: e }); await volta('E-mail trocado'); },
    async 'f-dados'() {
      const v = k => $('#d-' + k).value.trim(), w = v('whatsapp'), n = w.replace(/\D/g, ''), fora = /^\+/.test(w) && !/^\+55/.test(w), br = n.replace(/^55(?=\d{10,11}$)/, ''); if (fora ? n.length < 8 || n.length > 15 : !/^\d{10,11}$/.test(br)) return nota('Confira o WhatsApp, com DDD.'); const uf = v('uf').toUpperCase(); if (!/^[A-Z]{2}$/.test(uf)) return nota('Confira a UF.');
      await rpc('editar', { p_id: Q.id, p_dados: { nome: v('nome'), cidade: v('cidade'), uf, nascimento: v('nascimento'), profissao: v('profissao'), whatsapp: fora ? '+' + n : '+55' + br, ...($('#d-aceita') && !$('#d-aceita').checked ? { aceita_mensagens: false } : {}) } }); await volta('Dados salvos');
    },
    async texto(f) {
      const k = f.dataset.texto, d = Textos.DEF[k], v = $('#t-' + k).value.replace(/\r/g, '').trim(); if (!v && !['aviso', 'contato'].includes(k)) return nota('Este texto não pode ficar vazio. Use Voltar ao original.');
      if (['duvidas', 'profissoes'].includes(k) && !/^#/m.test(v)) return nota('Falta pelo menos uma linha começando com #.');
      await rpc('texto', { p_chave: k, p_valor: v === d.padrao ? null : v }); await Textos.carrega(); nota('Salvo. Já está no site.');
    },
  };
  // Cada botão fica desligado enquanto a ação roda, para não repetir
  async function roda(b, f) { if (b && b.disabled) return; if (b) b.disabled = true; try { await f(); } catch (e) { const m = M.querySelector('.porta .msg'); if (m) { console.error(e); m.textContent = dizer(e); } else falhou(e); } if (b) b.disabled = false; }
  document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; roda(f.querySelector('button.cta,button:not([type])'), () => f.dataset.texto ? ENV.texto(f) : ENV[f.id]()); });
  document.addEventListener('click', e => {
    const b = e.target.closest('button,tr[data-id]'); if (!b) return; const D = b.dataset;
    if (D.aba) ir(D.aba); else if (D.ac) roda(b, () => AC[D.ac](b)); else if (D.pag) { busca.p_pular = Math.max(0, busca.p_pular + D.pag * POR); roda(b, lista); }
    else if (D.tirar) { if (confirm(`Tirar ${D.nome} da equipe?`)) roda(b, async () => equipe(await rpc('equipe', { p_tirar: D.tirar }))); }
    else if (b.id === 'sair') roda(b, async () => { await sb.auth.signOut({ scope: 'local' }); await porta(); });
    else { const r = b.closest('tr[data-id]'); if (r) roda(null, () => ficha(r.dataset.id)); }
  });
  let tb; document.addEventListener('input', e => { if (e.target.id === 'bq') { clearTimeout(tb); tb = setTimeout(() => roda(null, ENV['f-busca']), 350); } });
  document.addEventListener('change', e => { if (e.target.id === 'bf') roda(null, ENV['f-busca']); });
  F.addEventListener('close', () => document.body.append(n)); // a mensagem não some junto com a ficha
  sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') setTimeout(porta, 0); });
  porta();
})();
