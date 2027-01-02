// Textos e opções do site que o painel pode mudar. Aqui fica o texto original; o que for
// mudado no painel vem do banco (tabela conteudo) e entra por cima.
const Textos = (() => {
  const cfg = window.MPO_CONFIG || {}, esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const BLOCOS = 'Comece o título com # e deixe uma linha em branco entre os parágrafos.', LISTA = 'Uma opção por linha.';
  const DEF = {
    cadastro: { grupo: 'Geral', nome: 'Novos cadastros', tipo: 'escolha', opcoes: { aberto: 'Abertos', fechado: 'Fechados' }, padrao: 'aberto', ajuda: 'Fechado, ninguém cria conta. Quem já tem continua entrando.' },
    aviso: { grupo: 'Geral', nome: 'Aviso no topo do site', padrao: '', max: 200, ajuda: 'Aparece em uma faixa na página inicial. Vazio, a faixa some.' },
    contato: { grupo: 'Geral', nome: 'E-mail de contato', tipo: 'email', padrao: cfg.contato || '', max: 120, ajuda: 'Aparece na capa e na página de privacidade.' },
    capa_titulo: { grupo: 'Página inicial', nome: 'Título da capa', padrao: 'Mapa de Palco Online', max: 60 },
    capa_texto: { grupo: 'Página inicial', nome: 'Texto da capa', tipo: 'texto', padrao: 'Monte o palco da sua banda e saia com o mapa, a lista de canais e o rider em um PDF só.', max: 300 },
    recursos_titulo: { grupo: 'Página inicial', nome: 'Título dos recursos', padrao: 'Colocou no palco, entrou na lista', max: 80 },
    recursos_texto: { grupo: 'Página inicial', nome: 'Texto dos recursos', tipo: 'texto', padrao: 'A bateria já chega com os canais dela, o retorno já abre uma mandada. Se você tira o item do palco, as linhas dele saem junto. O número preto ao lado de cada item é o canal.', max: 500 },
    modelos_titulo: { grupo: 'Página inicial', nome: 'Título dos modelos', padrao: 'Comece por um palco pronto', max: 80 },
    modelos_texto: { grupo: 'Página inicial', nome: 'Texto dos modelos', tipo: 'texto', padrao: 'Escolha o formato mais parecido com o seu show e ajuste o que for diferente.', max: 500 },
    duvidas: { grupo: 'Página inicial', nome: 'Dúvidas', tipo: 'longo', ajuda: 'Comece cada pergunta com # e escreva a resposta embaixo.', padrao: `# Onde ficam os meus mapas?
Na sua conta, que é grátis. Entre com o mesmo e-mail em qualquer navegador e todos os seus mapas estarão lá.

# Preciso instalar alguma coisa?
Não. O editor abre no navegador do computador, do tablet e do celular.

# O que é direita e esquerda do palco?
É a direita e a esquerda de quem está no palco olhando para o público. No desenho, com o público embaixo, a direita do palco fica do lado esquerdo da folha.

# Posso mudar os microfones sugeridos?
Pode. Cada canal chega com uma sugestão comum de microfone e pedestal. Microfone, suporte, phantom, observação e ordem são editáveis.` },
    rodape: { grupo: 'Página inicial', nome: 'Rodapé', padrao: 'Mapa de Palco Online, uma ferramenta da Casa do Roadie.', max: 200 },
    privacidade: { grupo: 'Privacidade', nome: 'Página de privacidade', tipo: 'longo', ajuda: BLOCOS + ' {contato} vira o e-mail de contato.', padrao: `O Mapa de Palco Online é uma ferramenta da Casa do Roadie. Esta página diz o que guardamos e para quê.

# O que guardamos
As respostas do cadastro (nome, nascimento, cidade, estado, mercado, profissão, e-mail, WhatsApp e como conheceu o site), sua senha em forma cifrada e os mapas que você cria.

# Para que usamos
Para manter sua conta, salvar seus mapas e entender o perfil de quem usa o site. Só enviamos atualizações e mensagens se você marcar a autorização, que é opcional e pode ser retirada quando quiser em Minha conta.

# Onde fica
Em um banco de dados na nuvem, no serviço Supabase. Outras pessoas não acessam os seus mapas. A equipe da Casa do Roadie que administra o site tem acesso ao cadastro e à lista de mapas, com nome e data, e pode corrigir ou bloquear contas. Uma cópia dos mapas fica no navegador enquanto você está com a conta aberta.

# Seus direitos
Você pode ver, corrigir e apagar seus dados em Minha conta. Excluir a conta apaga o cadastro e os mapas do banco do site.

Para outros pedidos sobre seus dados, escreva para {contato}.` },
    aceite: { grupo: 'Privacidade', nome: 'Autorização de mensagens', tipo: 'texto', padrao: 'Autorizo a Casa do Roadie a me enviar atualizações e mensagens por e-mail e WhatsApp.', max: 400, ajuda: 'Frase ao lado da caixa de marcar. Guardamos a frase que cada pessoa leu ao autorizar.' },
    mercados: { grupo: 'Formulário de cadastro', nome: 'Mercados de atuação', tipo: 'lista', ajuda: LISTA + ' "Outros" entra sozinho no fim.', padrao: 'Eventos corporativos\nEventos sociais\nShows\nAudiovisual\nIgreja' },
    profissoes: { grupo: 'Formulário de cadastro', nome: 'Profissões', tipo: 'longo', ajuda: LISTA + ' Comece com # para abrir um grupo. "Outra" entra sozinho no fim.', padrao: `# Palco
Roadie
Roadie de bateria
Roadie de cordas
Roadie de teclas
Stage manager
Diretor(a) de palco
Montador(a)
Carregador(a)
Rigger
Cenotécnico(a)
# Som
Técnico(a) de PA
Técnico(a) de monitor
Assistente de som / microfonista
Técnico(a) de sistema
Técnico(a) de RF
Técnico(a) de gravação / som direto
Técnico(a) de transmissão
# Luz e vídeo
Iluminador(a) / lighting designer
Operador(a) de luz
Técnico(a) de luz
Técnico(a) de LED
Operador(a) de vídeo / VJ
Cinegrafista
Eletricista / geradorista
# Produção
Produtor(a)
Produtor(a) técnico(a)
Coordenador(a) técnico(a)
Tour manager
Contratante / promotor(a) de eventos
Dono(a) de locadora
# Artistas
Músico / musicista
Cantor(a)
DJ
Diretor(a) musical
# Outras
Voluntário(a) de igreja
Estudante` },
    origens: { grupo: 'Formulário de cadastro', nome: 'Como conheceu o site', tipo: 'lista', ajuda: LISTA + ' "Outros" entra sozinho no fim.', padrao: 'Google\nIndicação\nFacebook\nInstagram\nYouTube\nPela Casa do Roadie' },
  };
  let V = {}; try { V = JSON.parse(localStorage.getItem('mpo-textos')) || {}; } catch (e) { }
  const get = k => typeof V[k] === 'string' ? V[k] : DEF[k].padrao;
  const linhas = t => [...new Set(t.split('\n').map(q => q.trim()).filter(Boolean))];
  const lista = (k, fim) => linhas(get(k)).filter(q => q !== fim && q[0] !== '#').concat(fim);
  // { grupo: [opções] }, sempre terminando em "Outra"
  function grupos() { const o = {}; let g = 'Funções'; for (const q of linhas(get('profissoes'))) { if (q[0] === '#') g = q.replace(/^#+\s*/, '') || g; else if (q !== 'Outra') (o[g] ??= []).push(q); } const u = Object.keys(o).pop() || g; (o[u] ??= []).push('Outra'); return o; }
  // Texto simples vira página: tudo é escapado, só # título, parágrafos e e-mails ganham forma
  const linha = t => esc(t).replace(/[^\s@<>&;()]+@[^\s@<>&;()]+\.[a-z]{2,}/gi, m => `<a href="mailto:${m}">${m}</a>`);
  function blocos(t) { const o = []; let p = []; const fecha = () => { if (p.length) o.push(['p', p.join('<br>')]); p = []; }; for (const q of t.replace(/\{contato\}/g, get('contato')).split('\n')) { const l = q.trim(); if (!l) fecha(); else if (l[0] === '#') { fecha(); o.push(['h2', linha(l.replace(/^#+\s*/, ''))]); } else p.push(linha(l)); } fecha(); return o; }
  const html = t => blocos(t).map(([a, b]) => `<${a}>${b}</${a}>`).join('');
  function aplica() {
    for (const el of document.querySelectorAll('[data-t]')) {
      const k = el.dataset.t, v = get(k);
      if (k === 'aviso') { el.textContent = v; el.hidden = !v; }
      else if (k === 'contato') { el.textContent = v; el.href = 'mailto:' + v; el.closest('.fale').hidden = !v; }
      else if (k === 'duvidas') { if (typeof V[k] === 'string') { let o = '', n = 0; for (const [a, b] of blocos(v)) o += a === 'h2' ? `${n ? '</details>' : ''}<details ${n++ ? '' : 'open'}><summary>${b}</summary>` : `<p>${b}</p>`; el.innerHTML = o + (n ? '</details>' : ''); } }
      else el.textContent = v;
    }
  }
  async function carrega() {
    if (!cfg.url || !cfg.chave) return;
    try { const r = await fetch(cfg.url + '/rest/v1/conteudo?select=chave,valor', { headers: { apikey: cfg.chave } }); if (!r.ok) return; const o = {}; for (const q of await r.json()) if (DEF[q.chave]) o[q.chave] = q.valor; if (JSON.stringify(o) === JSON.stringify(V)) return; V = o; try { localStorage.setItem('mpo-textos', JSON.stringify(V)); } catch (e) { } aplica(); dispatchEvent(new Event('textos')); } catch (e) { }
  }
  return { DEF, get, lista, grupos, html, esc, aplica, carrega };
})();
