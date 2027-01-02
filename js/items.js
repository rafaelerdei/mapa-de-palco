// Biblioteca de itens: nome, categoria, canais, saídas e o que entra no backline.
// Medidas e fotos vêm de js/fotos.js, que o estúdio (pasta estudio/) gera junto com as imagens.
// Eixos: x = lateral, y = altura, z = profundidade (+z aponta para o público).
const Y = '#ffca06';
const ch = (n, m = '', st = '', ph = 0) => ({ n, mic: m, st, ph });
const par = (n, m = 'DI passiva', st = '', ph = 0) => ({ i: [ch(n + ' L', m, st, ph), ch(n + ' R', m, st, ph)] });
const um = (...a) => ({ i: [ch(...a)] });
const GIR = 'Pedestal girafa', CUR = 'Pedestal curto', RET = 'Pedestal reto';
const clip = n => um(n, 'Clip', '', 1), dia = n => um(n, 'DI ativa', '', 1), dip = n => um(n, 'DI passiva'), m57 = (n, st = GIR) => um(n, 'SM57', st), cond = (n, st = GIR) => um(n, 'SM81', st, 1);
const bl = { bl: 1 }, ac = { ac: 1 }, ba = { bl: 1, ac: 1 }, sz = { sz: 1 }, nl = { nl: 1 };
const caixaIn = [ch('Caixa cima', 'SM57', CUR), ch('Caixa baixo', 'SM57', CUR)], over = [ch('Over L', 'SM81', GIR, 1), ch('Over R', 'SM81', GIR, 1)], hat = ch('Chimbal', 'SM81', GIR, 1), bb = n => ch(n, 'Beta 52A', CUR), tom = n => ch(n, 'e604', 'Garra');

const CATS = ['Bateria', 'Percussão', 'Cordas', 'Amplificadores e pedais', 'Teclados', 'Sopros', 'DJ e computador', 'Microfones e DI', 'Monitores e PA', 'Estrutura', 'Móveis e cases', 'Energia e luz', 'Vídeo e comunicação', 'Pessoas e texto'];
// Cor de cada categoria nas listas
const CATC = ['#ffca06', '#e8743b', '#4fb3a5', '#d9534f', '#6fa8dc', '#c9a227', '#9d7bd0', '#e58ab0', '#7fb069', '#b08968', '#a7845f', '#f2a541', '#5f8fd9', '#9a9a92'];
// add(id, nome, categoria, ...opções): i canais, o saídas, bl backline, ac usa energia, sz redimensionável,
// oco não segura o toque no meio, f fica no chão, por baixo dos outros, nl entra sem nome, txt só texto, k outras palavras para a busca
const ITEMS = {};
const add = (id, n, cat, ...o) => { const F = FOTOS[id], m = F ? F.m : [-30, -12, 30, 12, 30]; ITEMS[id] = Object.assign({ id, n, cat, bb: m.slice(0, 4), w: m[2] - m[0], d: m[3] - m[1], h: m[4] }, ...o); };

add('bateria', 'Bateria 5 peças', 0, { i: [bb('Bumbo'), ...caixaIn, hat, tom('Tom 1'), tom('Tom 2'), tom('Surdo'), ...over] }, bl);
add('bateria4', 'Bateria 4 peças', 0, { i: [bb('Bumbo'), ...caixaIn, hat, tom('Tom'), tom('Surdo'), ...over] }, bl);
add('bateria6', 'Bateria 6 peças', 0, { i: [bb('Bumbo'), ...caixaIn, hat, tom('Tom 1'), tom('Tom 2'), tom('Surdo 1'), tom('Surdo 2'), ...over] }, bl);
add('bateria2b', 'Bateria dois bumbos', 0, { i: [bb('Bumbo 1'), bb('Bumbo 2'), ...caixaIn, hat, tom('Tom 1'), tom('Tom 2'), tom('Surdo'), ...over] }, bl);
add('bateriajazz', 'Bateria jazz', 0, { i: [bb('Bumbo'), caixaIn[0], ...over] }, bl);
add('eletronica', 'Bateria eletrônica', 0, par('Bateria'), ba);
add('caixa', 'Caixa avulsa', 0, m57('Caixa 2', CUR), bl);
add('tomsolo', 'Tom avulso', 0, { i: [tom('Tom extra')] }, bl);
add('surdob', 'Surdo de bateria', 0, { i: [tom('Surdo extra')] }, bl);
add('bumbo', 'Bumbo avulso', 0, { i: [bb('Bumbo 2')] }, bl);
add('chimbal', 'Chimbal', 0, { i: [hat] }, bl);
add('prato', 'Prato no pedestal', 0, bl);
add('banco', 'Banco de bateria', 0, bl);
add('spd', 'Pad de samples', 0, par('Samples'), ba);

add('congas', 'Congas (par)', 1, { i: [ch('Conga', 'SM57', GIR), ch('Tumba', 'SM57', GIR)] }, bl);
add('congas3', 'Congas (trio)', 1, { i: [ch('Quinto', 'SM57', GIR), ch('Conga', 'SM57', GIR), ch('Tumba', 'SM57', GIR)] }, bl);
add('bongo', 'Bongô', 1, m57('Bongô'), bl);
add('timbales', 'Timbales', 1, m57('Timbales'), bl);
add('cajon', 'Cajón', 1, um('Cajón', 'Beta 91A', 'Dentro do cajón', 1), bl);
add('djembe', 'Djembê', 1, m57('Djembê', CUR), bl);
add('surdo', 'Surdo de samba', 1, { i: [bb('Surdo')] }, bl);
add('repique', 'Repique', 1, m57('Repique'), bl);
add('repiquemao', 'Repique de mão', 1, m57('Repique de mão', CUR), bl);
add('tanta', 'Tantã', 1, um('Tantã', 'Beta 98H', 'Clip', 1), bl);
add('rebolo', 'Rebolo', 1, um('Rebolo', 'Beta 52A', CUR), bl);
add('pandeiro', 'Pandeiro', 1, m57('Pandeiro'), bl);
add('tamborim', 'Tamborim', 1, m57('Tamborim'), bl);
add('cuica', 'Cuíca', 1, m57('Cuíca', CUR), bl);
add('zabumba', 'Zabumba', 1, { i: [ch('Zabumba pele', 'Beta 52A', 'Clip'), ch('Zabumba bacalhau', 'SM57', 'Clip')] }, bl);
add('triangulo', 'Triângulo', 1, m57('Triângulo'), bl);
add('percmesa', 'Mesa de percussão', 1, cond('Efeitos perc.'), bl);
add('carrilhao', 'Carrilhão', 1, cond('Carrilhão'), bl);
add('blocos', 'Blocos e cowbell', 1, m57('Blocos'), bl);
add('vibra', 'Vibrafone', 1, { i: [ch('Vibra grave', 'C414', GIR, 1), ch('Vibra agudo', 'C414', GIR, 1)] }, bl);
add('marimba', 'Marimba', 1, { i: [ch('Marimba grave', 'C414', GIR, 1), ch('Marimba agudo', 'C414', GIR, 1)] }, bl);
add('xilo', 'Xilofone', 1, cond('Xilofone'), bl);
add('glock', 'Glockenspiel', 1, cond('Glockenspiel'), bl);
add('timpano', 'Tímpanos', 1, um('Tímpanos', 'C414', GIR, 1), bl);
add('gongo', 'Gongo', 1, um('Gongo', 'C414', GIR, 1), bl);
add('bumboconc', 'Bumbo sinfônico', 1, um('Bumbo sinfônico', 'C414', GIR, 1), bl);

add('guitarra', 'Guitarra', 2, dip('Guitarra'), { role: 'g', k: 'strato' });
add('guitarra2', 'Guitarra dois chifres', 2, dip('Guitarra'), { role: 'g', k: 'sg' });
add('guitarra3', 'Guitarra corte único', 2, dip('Guitarra'), { role: 'g', k: 'les paul' });
add('guitarra7', 'Guitarra 7 cordas', 2, dip('Guitarra'), { role: 'g' });
add('baixo', 'Baixo elétrico', 2, dia('Baixo'), { role: 'b', k: 'contrabaixo' });
add('baixo5', 'Baixo 5 cordas', 2, dia('Baixo'), { role: 'b', k: 'contrabaixo' });
add('violao', 'Violão', 2, dia('Violão'));
add('violao7', 'Violão 7 cordas', 2, dia('Violão 7 cordas'));
add('violao12', 'Violão 12 cordas', 2, dia('Violão 12 cordas'));
add('viola', 'Viola caipira', 2, dia('Viola'));
add('cavaco', 'Cavaquinho', 2, dia('Cavaquinho'));
add('banjo', 'Banjo', 2, dia('Banjo'));
add('bandolim', 'Bandolim', 2, dia('Bandolim'));
add('ukulele', 'Ukulele', 2, dia('Ukulele'));
add('resson', 'Violão ressonador', 2, m57('Ressonador', CUR), { k: 'dobro' });
add('steel', 'Pedal steel', 2, dia('Pedal steel'), bl);
add('violino', 'Violino', 2, clip('Violino'));
add('violaarco', 'Viola de arco', 2, clip('Viola de arco'));
add('cello', 'Violoncelo', 2, clip('Cello'));
add('baixoac', 'Baixo acústico', 2, clip('Baixo acústico'), { k: 'contrabaixo rabecão' });
add('harpa', 'Harpa', 2, { i: [ch('Harpa grave', 'C414', GIR, 1), ch('Harpa agudo', 'C414', GIR, 1)] });
add('suporteg', 'Suporte de guitarras', 2, nl, { k: 'stand rack' });

add('gtramp', 'Combo de guitarra', 3, m57('Guitarra', CUR), { role: 'G', k: 'amplificador cubo' }, ba);
add('gtrstack', 'Cabeçote + caixa 4x12', 3, m57('Guitarra', CUR), { role: 'G', k: 'amplificador guitarra' }, ba);
add('bassamp', 'Amp de baixo 8x10', 3, { i: [ch('Baixo DI', 'DI ativa', '', 1), ch('Baixo mic', 'Beta 52A', CUR)], role: 'B', k: 'amplificador' }, ba);
add('basscombo', 'Combo de baixo', 3, dia('Baixo'), { role: 'B', k: 'amplificador cubo' }, ba);
add('keyamp', 'Amp de teclado', 3, ba);
add('acamp', 'Amp de violão', 3, dip('Violão amp'), ba);
add('cabecote', 'Cabeçote', 3, ba);
add('cab112', 'Caixa 1x12', 3, bl, { k: 'gabinete' });
add('cab212', 'Caixa 2x12', 3, bl, { k: 'gabinete' });
add('cab410', 'Caixa de baixo 4x10', 3, bl, { k: 'gabinete' });
add('pedal', 'Pedaleira', 3, ac, { k: 'pedalboard pedais' });
add('pedalb', 'Pedaleira compacta', 3, ac, { k: 'pedalboard pedais' });
add('multief', 'Multiefeitos de chão', 3, ac, { k: 'processador pedal' });
add('pedalvoz', 'Pedal de voz', 3, ac, { k: 'harmonizador' });
add('racks', 'Rack de efeitos', 3, ba);

add('teclado', 'Teclado 88 teclas', 4, par('Teclado'), ba);
add('teclado2', 'Teclado duplo', 4, { i: [ch('Teclado 1 L', 'DI passiva'), ch('Teclado 1 R', 'DI passiva'), ch('Teclado 2 L', 'DI passiva'), ch('Teclado 2 R', 'DI passiva')] }, ba);
add('synth', 'Sintetizador 49 teclas', 4, par('Synth'), ba);
add('sintmod', 'Sintetizador de mesa', 4, par('Synth'), ba, { k: 'modulo groovebox' });
add('keytar', 'Keytar', 4, dip('Keytar'), ba);
add('control', 'Controlador MIDI', 4, ba);
add('pianod', 'Piano digital', 4, par('Piano'), ba);
add('rhodes', 'Piano elétrico', 4, par('Piano elétrico'), ba, { k: 'rhodes' });
add('orgao', 'Órgão', 4, ba, { k: 'hammond' });
add('leslie', 'Caixa giratória', 4, { i: [ch('Órgão grave', 'Beta 52A', CUR), ch('Órgão agudo L', 'SM57', CUR), ch('Órgão agudo R', 'SM57', CUR)] }, ba, { k: 'leslie orgao' });
add('piano', 'Piano de cauda', 4, { i: [ch('Piano grave', 'C414', GIR, 1), ch('Piano agudo', 'C414', GIR, 1)] }, bl);
add('pianoarm', 'Piano de armário', 4, { i: [ch('Piano grave', 'C414', GIR, 1), ch('Piano agudo', 'C414', GIR, 1)] }, bl, { k: 'vertical' });
add('bancotec', 'Banco de teclado', 4, bl, nl);
add('sanfona', 'Sanfona (cadeira)', 4, { i: [ch('Sanfona baixos', 'Clip', '', 1), ch('Sanfona teclado', 'Clip', '', 1)], k: 'acordeon' });

add('sax', 'Sax alto', 5, clip('Sax'), { k: 'saxofone' });
add('saxtenor', 'Sax tenor', 5, clip('Sax tenor'), { k: 'saxofone' });
add('saxbari', 'Sax barítono', 5, clip('Sax barítono'), { k: 'saxofone' });
add('saxsop', 'Sax soprano', 5, clip('Sax soprano'), { k: 'saxofone' });
add('trompete', 'Trompete', 5, um('Trompete', 'Beta 98H', 'Clip', 1));
add('flugel', 'Flugelhorn', 5, um('Flugelhorn', 'Beta 98H', 'Clip', 1));
add('trombone', 'Trombone', 5, um('Trombone', 'Beta 98H', 'Clip', 1));
add('trompa', 'Trompa', 5, um('Trompa', 'C414', GIR, 1));
add('tuba', 'Tuba', 5, um('Tuba', 'Beta 52A', GIR));
add('eufonio', 'Eufônio / bombardino', 5, um('Eufônio', 'MD421', GIR));
add('flauta', 'Flauta transversal', 5, um('Flauta', 'SM58', GIR));
add('clarinete', 'Clarinete', 5, clip('Clarinete'));
add('clarone', 'Clarone', 5, clip('Clarone'), { k: 'clarinete baixo' });
add('oboe', 'Oboé', 5, cond('Oboé'));
add('fagote', 'Fagote', 5, cond('Fagote'));
add('gaita', 'Gaita de boca', 5, um('Gaita', 'SM58', GIR), { k: 'harmonica' });
add('outroinst', 'Outro instrumento', 5, um('Instrumento', 'SM57', GIR), { k: 'rabeca cravo berimbau sitar' });

add('dj', 'Mesa de DJ', 6, par('DJ'), ba);
add('cdj', 'Player de DJ', 6, ba, { k: 'cdj' });
add('mixerdj', 'Mixer de DJ', 6, par('DJ'), ba);
add('tocadisco', 'Toca-discos', 6, ba, { k: 'vinil pickup' });
add('ctrldj', 'Controladora de DJ', 6, par('DJ'), ba);
add('note', 'Notebook / playback', 6, { i: [ch('VS L', 'DI passiva'), ch('VS R', 'DI passiva'), ch('Click', 'DI passiva')], k: 'computador laptop' }, ac);
add('rackvs', 'Rack de playback (VS)', 6, { i: [ch('VS L', 'DI passiva'), ch('VS R', 'DI passiva'), ch('Click', 'DI passiva')] }, ac);
add('iface', 'Interface de áudio', 6, par('Playback'), ac);

add('micgirafa', 'Microfone com girafa', 7, um('Voz', 'SM58', GIR));
add('micreto', 'Microfone pedestal reto', 7, um('Voz', 'SM58', RET));
add('micsf', 'Microfone sem fio', 7, um('Voz sem fio', 'Beta 58A s/ fio', RET));
add('miccurto', 'Microfone pedestal curto', 7, m57('Mic instrumento', CUR));
add('micbumbo', 'Microfone de bumbo', 7, um('Bumbo mic', 'D112', CUR));
add('micover', 'Microfones over (par)', 7, { i: over });
add('micamp', 'Microfone de amplificador', 7, um('Amp mic', 'e906', CUR));
add('miccoral', 'Microfones de coral (par)', 7, par('Coral', 'KM184', GIR, 1));
add('headset', 'Headset / lapela', 7, um('Headset', 'Headset s/ fio'));
add('talkback', 'Microfone de talkback', 7, um('Talkback', 'SM58 com chave'));
add('di', 'Direct box (DI)', 7, dia('Linha'));
add('dist', 'DI estéreo', 7, par('Linha'));
add('direk', 'DIs em rack', 7, ac);
add('splitter', 'Splitter de microfone', 7, { k: 'divisor' });
add('rxsf', 'Receptor sem fio', 7, ac);
add('antena', 'Antenas de RF (par)', 7);

add('retorno', 'Retorno de chão', 8, { o: ['Retorno de chão'], k: 'monitor wedge' }, ac);
add('retornod', 'Retorno duplo', 8, { o: ['Retorno de chão (par)'], k: 'monitor wedge' }, ac);
add('inear', 'In-ear sem fio', 8, { o: ['In-ear estéreo'], k: 'iem bodypack' });
add('txiem', 'Transmissor de in-ear', 8, ac, { k: 'iem' });
add('fone', 'Amplificador de fones', 8, { o: ['Fone com fio'] }, ac);
add('mixpess', 'Mixer pessoal', 8, { o: ['Mixer pessoal'], k: 'p16 aviom' }, ac);
add('sidefill', 'Side fill', 8, { o: ['Side fill'] }, ac);
add('drumfill', 'Drum fill (sub + caixa)', 8, { o: ['Drum fill'] }, ac);
add('pa', 'Caixa de PA no tripé', 8, ac);
add('sub', 'Subwoofer', 8, ac, { k: 'grave' });
add('frontfill', 'Front fill', 8, ac);
add('linearray', 'Line array empilhado', 8, ac);
add('mesamon', 'Mesa de monitor', 8, ac, { k: 'console' });
add('mesapa', 'Mesa de som (PA)', 8, ac, { k: 'console foh' });
add('mesapeq', 'Mesa de som compacta', 8, ac, { k: 'mixer' });
add('ampfx', 'Rack de potências', 8, ac, { k: 'amplificador' });

add('praticavel', 'Praticável', 9, sz, { f: 1, bl: 1 });
add('coro', 'Arquibancada de coral', 9, sz, bl, nl);
add('tapete', 'Tapete', 9, sz, { f: 1 });
add('escada', 'Escada de acesso', 9, nl);
add('rampa', 'Rampa de acesso', 9, sz, nl, { k: 'acessibilidade cadeirante' });
add('guarda', 'Guarda-corpo', 9, sz, nl);
add('grade', 'Grade de contenção', 9, sz, nl, { k: 'barricada' });
add('truss', 'Treliça no chão', 9, sz, nl, { k: 'box truss' });
add('torre', 'Torre de treliça', 9, sz, nl, { k: 'box truss' });
add('portico', 'Pórtico de treliça', 9, sz, { oco: 1, k: 'box truss grid' });
add('backdrop', 'Backdrop / cortina', 9, sz);
add('banner', 'Banner', 9, nl);
add('acrilico', 'Aquário de bateria', 9, { oco: 1, k: 'acrilico' });
add('biombo', 'Biombo acústico', 9, { k: 'painel' });

add('cadeira', 'Cadeira', 10, bl, nl);
add('banqueta', 'Banqueta alta', 10, bl, nl);
add('sofa', 'Sofá', 10, bl, nl);
add('estante', 'Estante de partitura', 10, bl);
add('estantetab', 'Suporte de tablet', 10, { k: 'estante letra' });
add('pulpito', 'Púlpito', 10, um('Púlpito', 'Gooseneck', '', 1), bl);
add('mesa', 'Mesa de apoio', 10, sz, bl);
add('mesatoalha', 'Mesa com toalha', 10, sz, bl);
add('bebida', 'Água e toalhas', 10, nl);
add('rack', 'Rack / case', 10, sz);
add('casebau', 'Case baú', 10, sz);
add('caseteclado', 'Case de teclado', 10, sz);

add('ac', 'Ponto de energia', 11, { pt: 1, k: 'tomada ac' });
add('regua', 'Régua de tomadas', 11, { pt: 1, k: 'extensao filtro' });
add('mainpower', 'Quadro de energia', 11, { k: 'main power distribuicao' });
add('moving', 'Moving head', 11, ac, nl);
add('parled', 'Refletor PAR LED', 11, ac, nl);
add('barraled', 'Barra de LED', 11, ac, nl, { k: 'ribalta' });
add('strobo', 'Strobo', 11, ac, nl);
add('blinder', 'Mini brute / blinder', 11, ac, nl);
add('torreluz', 'Tripé com refletores', 11, ac, nl);
add('mesaluz', 'Mesa de luz', 11, ac, { k: 'console dmx' });
add('fumaca', 'Máquina de fumaça', 11, ac);
add('hazer', 'Máquina de névoa (hazer)', 11, ac);
add('ventilador', 'Ventilador', 11, ac);
add('subsnake', 'Stage box / medusa', 11, { k: 'multicabo' });
add('sbdig', 'Stage box digital', 11, ac, { k: 'rack io medusa' });
add('multicabo', 'Multicabo no carretel', 11, { k: 'medusa bobina' });
add('passacabo', 'Passa-cabo', 11, sz, nl);
add('cabos', 'Cabo enrolado', 11, nl);
add('extintor', 'Extintor', 11, nl);

add('led', 'Painel de LED', 12, sz, ac, { k: 'telao' });
add('telao', 'Tela de projeção', 12, sz);
add('tv', 'TV no pedestal', 12, ac, { k: 'monitor' });
add('tvret', 'TV de retorno de vídeo', 12, ac, { k: 'monitor confidence' });
add('projetor', 'Projetor', 12, ac);
add('camera', 'Câmera no tripé', 12, ac, { k: 'filmagem transmissao' });
add('teleprompter', 'Teleprompter', 12, ac);
add('intercom', 'Base de intercom', 12, ac, { k: 'clearcom' });
add('radio', 'Rádios comunicadores', 12, { k: 'ht walkie' });

add('musico', 'Músico', 13);
add('cantor', 'Vocalista', 13, { k: 'cantor' });
add('cantora', 'Vocalista (cabelo longo)', 13, { k: 'cantora' });
add('backing', 'Backing vocal', 13);
add('guitarrista', 'Guitarrista', 13);
add('baixista', 'Baixista', 13);
add('violonista', 'Violonista sentado', 13);
add('tecladista', 'Tecladista', 13);
add('baterista', 'Baterista', 13);
add('saxofonista', 'Saxofonista', 13);
add('djp', 'DJ (pessoa)', 13);
add('maestro', 'Maestro', 13, { k: 'regente' });
add('palestrante', 'Apresentador(a)', 13, { k: 'palestrante' });
add('roadie', 'Roadie / técnico', 13);
add('texto', 'Texto livre', 13, { txt: 1 });
add('seta', 'Seta', 13, { f: 1 }, nl);

// Modelos prontos: [item, x, y, rotação, rótulo, tamanho opcional [l, p, a]]  (x a partir do centro, y a partir do fundo)
const TEMPLATES = [
  { n: 'Banda completa', d: 'Bateria, baixo, duas guitarras, teclado e três vozes', w: 10, dp: 7, it: [['praticavel', 0, 130, 0, '', [300, 220, 40]], ['bateria', 0, 135, 0, 'Bateria'], ['bassamp', -205, 95, 0, 'Baixo'], ['gtrstack', -340, 105, 0, 'Guitarra 1'], ['gtramp', 270, 100, 0, 'Guitarra 2'], ['teclado', 385, 260, -30, 'Teclado'], ['micgirafa', 0, 460, 0, 'Voz principal'], ['micgirafa', -290, 450, 0, 'Vocal guitarra'], ['micgirafa', 235, 450, 0, 'Vocal baixo'], ['pedal', -385, 520, 0, 'Pedaleira'], ['retorno', 0, 595, 0, 'Retorno voz'], ['retorno', -290, 595, 0, 'Retorno guitarra'], ['retorno', 240, 595, 0, 'Retorno baixo'], ['drumfill', 190, 215, -90, 'Drum fill'], ['ac', -430, 190, 0, '127 V'], ['ac', 420, 120, 0, '127 V'], ['subsnake', -420, 330, 90, 'Stage box']] },
  { n: 'Power trio', d: 'Guitarra, baixo e bateria', w: 8, dp: 6, it: [['bateria4', 0, 130, 0, 'Bateria'], ['basscombo', 210, 100, 0, 'Baixo'], ['gtrstack', -210, 100, 0, 'Guitarra'], ['micgirafa', -160, 390, 0, 'Voz guitarra'], ['micgirafa', 160, 390, 0, 'Voz baixo'], ['pedal', -265, 440, 0, 'Pedaleira'], ['retorno', -160, 520, 0, 'Retorno 1'], ['retorno', 160, 520, 0, 'Retorno 2'], ['retorno', 125, 190, 60, 'Retorno bateria'], ['ac', -330, 170, 0, '127 V'], ['ac', 330, 170, 0, '127 V']] },
  { n: 'Voz e violão', d: 'Formato barzinho, duas entradas', w: 4, dp: 3, it: [['banqueta', -10, 95, 0, 'Artista'], ['violao', 90, 110, 0, 'Violão'], ['micgirafa', -10, 205, 0, 'Voz'], ['estante', -110, 175, 0, 'Letras'], ['retorno', -60, 262, 0, 'Retorno'], ['ac', 130, 190, 0, '127 V']] },
  { n: 'Sertanejo', d: 'Dupla, sanfona, viola e banda em praticáveis', w: 12, dp: 8, it: [['praticavel', -230, 140, 0, '', [300, 220, 60]], ['praticavel', 230, 140, 0, '', [300, 220, 60]], ['bateria', -230, 145, 0, 'Bateria'], ['congas', 200, 120, 0, 'Percussão'], ['percmesa', 290, 170, 0, 'Efeitos'], ['basscombo', -470, 150, 0, 'Baixo'], ['gtramp', 470, 150, 0, 'Guitarra'], ['teclado2', 480, 340, -35, 'Teclados'], ['sanfona', -470, 340, 20, 'Sanfona'], ['viola', -330, 390, 0, 'Viola'], ['micsf', -110, 600, 0, 'Primeira voz'], ['micsf', 110, 600, 0, 'Segunda voz'], ['retornod', -110, 705, 0, 'Retorno dupla'], ['retornod', 110, 705, 0, 'Retorno dupla'], ['sidefill', -540, 560, -90, 'Side L'], ['sidefill', 540, 560, 90, 'Side R'], ['ac', -550, 220, 0, '220 V'], ['ac', 550, 220, 0, '220 V']] },
  { n: 'Roda de samba', d: 'Surdo, repique, cavaco, violão e vozes', w: 8, dp: 6, it: [['surdo', -230, 160, 0, 'Surdo'], ['repique', -120, 130, 0, 'Repique'], ['pandeiro', -10, 140, 0, 'Pandeiro'], ['cavaco', 110, 180, 0, 'Cavaco'], ['violao7', 260, 200, 0, 'Violão 7 cordas'], ['cadeira', 185, 180, 0, ''], ['cadeira', 335, 205, 0, ''], ['micsf', 0, 400, 0, 'Voz principal'], ['micgirafa', 160, 330, 0, 'Coro 1'], ['micgirafa', -160, 330, 0, 'Coro 2'], ['retorno', -80, 510, 0, 'Retorno 1'], ['retorno', 80, 510, 0, 'Retorno 2'], ['retorno', -280, 330, 0, 'Retorno 3'], ['ac', 350, 60, 0, '127 V']] },
  { n: 'Trio de forró', d: 'Sanfona, zabumba e triângulo', w: 6, dp: 4, it: [['sanfona', 0, 110, 0, 'Sanfona'], ['zabumba', -160, 120, 0, 'Zabumba'], ['triangulo', 160, 150, 0, 'Triângulo'], ['micgirafa', 0, 260, 0, 'Voz'], ['micgirafa', -160, 260, 0, 'Vocal'], ['retorno', 0, 340, 0, 'Retorno 1'], ['retorno', -150, 345, 0, 'Retorno 2'], ['retorno', 150, 340, 0, 'Retorno 3'], ['ac', 240, 90, 0, '127 V']] },
  { n: 'DJ set', d: 'Mesa, LED ao fundo e side fills', w: 8, dp: 5, it: [['led', 0, 40, 0, 'Painel de LED', [500, 30, 270]], ['praticavel', 0, 230, 0, '', [300, 200, 60]], ['dj', 0, 250, 0, 'DJ'], ['micsf', 170, 330, 0, 'MC'], ['sidefill', -300, 260, -90, 'Side L'], ['sidefill', 300, 260, 90, 'Side R'], ['moving', -200, 90, 0, ''], ['moving', 200, 90, 0, ''], ['fumaca', -330, 400, 0, 'Fumaça'], ['ac', 340, 130, 0, '220 V']] },
  { n: 'Igreja', d: 'Banda, três vozes e púlpito', w: 10, dp: 6, it: [['telao', 0, 20, 0, '', [300, 68, 270]], ['bateria', -330, 150, 0, 'Bateria'], ['acrilico', -330, 215, 0, ''], ['bassamp', -160, 90, 0, 'Baixo'], ['gtramp', 160, 90, 0, 'Guitarra'], ['teclado', 350, 180, -20, 'Teclado'], ['violao', 300, 330, 0, 'Violão'], ['micgirafa', -150, 330, 0, 'Vocal 1'], ['micgirafa', -50, 330, 0, 'Vocal 2'], ['micgirafa', 50, 330, 0, 'Vocal 3'], ['micgirafa', 170, 370, 0, 'Ministro'], ['pulpito', 30, 500, 0, 'Púlpito'], ['retorno', -110, 450, 0, 'Retorno vocal'], ['retorno', 180, 470, 0, 'Retorno ministro'], ['mixpess', -430, 260, 0, 'Mixer bateria'], ['ac', 0, 110, 0, '127 V'], ['ac', 440, 90, 0, '127 V']] },
  { n: 'Palestra', d: 'Telão, retorno de vídeo, púlpito e sofá', w: 10, dp: 5, it: [['led', 0, 30, 0, 'Painel de LED', [500, 30, 270]], ['sofa', 230, 210, 0, ''], ['bebida', 110, 220, 0, ''], ['pulpito', -290, 260, 0, 'Púlpito'], ['palestrante', -40, 330, 0, 'Apresentador(a)'], ['headset', -430, 190, 0, 'Headset'], ['micsf', 380, 300, 0, 'Convidado'], ['tvret', 0, 455, 0, 'Retorno de vídeo'], ['retorno', -170, 455, 0, 'Retorno 1'], ['retorno', 170, 455, 0, 'Retorno 2'], ['note', -420, 330, 0, 'Apresentação'], ['ac', -450, 90, 0, '127 V'], ['ac', 450, 90, 0, '127 V']] },
];
