(() => {
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const isPt = () => root.lang === 'pt-BR';
  const data = window.PROJETOS || {};

  /* ---------- Galerias ---------- */
  const span = (l, text) => {
    const s = document.createElement('span');
    s.dataset.l = l;
    if (l === 'pt') s.lang = 'pt-BR';
    s.textContent = text;
    return s;
  };
  const both = (el, en, pt) => { el.append(...(pt === undefined ? [en] : [span('en', en), span('pt', pt)])); return el; };

  function card({ img, title, small, width, height, play }) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card';
    const pic = document.createElement('span');
    pic.className = 'card__img';
    const im = document.createElement('img');
    Object.assign(im, { loading: 'lazy', decoding: 'async', alt: '', width, height });
    im.src = img;
    pic.append(im);
    if (play) pic.insertAdjacentHTML('beforeend', '<span class="play"><svg class="ic" aria-hidden="true"><use href="#i-play"/></svg></span>');
    const txt = document.createElement('span');
    txt.className = 'card__txt';
    txt.append(both(document.createElement('b'), ...title));
    if (small) txt.append(both(document.createElement('small'), ...small));
    b.append(pic, txt);
    return b;
  }

  const videoCard = (tall) => (v) => {
    const pt = v.pt || [];
    const b = card({
      img: `imagens/site/${v.img}.webp`, title: [v.en[0], pt[0]], small: [v.en[1], pt[1]],
      width: tall ? 540 : 800, height: tall ? 960 : 450, play: true
    });
    b.dataset.yt = v.id;
    b.dataset.title = v.en[0];
    if (tall) b.dataset.tall = '1';
    return b;
  };
  const imageCard = (square) => (v) => {
    const src = `imagens/optimized/${v.src}.webp`;
    const b = card({ img: src, title: [v.en, v.pt], width: square ? 900 : 1280, height: square ? 900 : 720 });
    b.dataset.img = src;
    b.dataset.title = v.en;
    return b;
  };
  const fill = (id, list, make) => $(id)?.append(...(list || []).map(make));
  fill('#g-videos', data.videos, videoCard(false));
  fill('#g-shorts', data.shorts, videoCard(true));
  fill('#g-canal', data.canal, videoCard(false));
  fill('#g-thumbs', data.thumbs, imageCard(false));
  fill('#g-arte', data.arte, imageCard(true));

  /* ---------- Player / imagem ampliada ---------- */
  const box = $('#box');
  const boxIn = $('#box-in');
  document.addEventListener('click', (e) => {
    const c = e.target.closest('.card');
    if (!c) return;
    stopPreview();
    let el;
    if (c.dataset.yt) {
      el = document.createElement('iframe');
      el.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      el.allowFullscreen = true;
      el.referrerPolicy = 'strict-origin-when-cross-origin';
      el.title = c.dataset.title;
      el.src = `https://www.youtube-nocookie.com/embed/${c.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
    } else {
      el = document.createElement('img');
      el.alt = c.dataset.title;
      el.src = c.dataset.img;
    }
    box.className = c.dataset.tall ? 'is-tall' : c.dataset.img ? 'is-img' : '';
    box.setAttribute('aria-label', c.dataset.title);
    boxIn.replaceChildren(el);
    box.showModal();
    root.style.overflow = 'hidden';
  });
  $('#box-x').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { boxIn.replaceChildren(); root.style.overflow = ''; });

  /* ---------- Prévia muda ao passar o mouse (só desktop) ---------- */
  let timer = 0;
  let preview = null;
  function stopPreview() { clearTimeout(timer); preview?.remove(); preview = null; }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches &&
      !matchMedia('(prefers-reduced-motion:reduce)').matches && !navigator.connection?.saveData) {
    document.querySelectorAll('.card[data-yt]').forEach((c) => {
      c.addEventListener('pointerenter', () => {
        stopPreview();
        timer = setTimeout(() => {
          const id = c.dataset.yt;
          preview = document.createElement('iframe');
          preview.tabIndex = -1;
          preview.setAttribute('aria-hidden', 'true');
          preview.allow = 'autoplay; encrypted-media';
          preview.referrerPolicy = 'strict-origin-when-cross-origin';
          preview.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=${id}&rel=0&disablekb=1&fs=0`;
          c.querySelector('.card__img').append(preview);
        }, 450);
      });
      c.addEventListener('pointerleave', stopPreview);
    });
  }

  /* ---------- Briefing: monta a mensagem ---------- */
  const form = $('#form');
  const picked = (name) => {
    const i = form.querySelector(`input[name="${name}"]:checked`);
    return i ? i.parentElement.querySelector(`[data-l="${isPt() ? 'pt' : 'en'}"]`).textContent : '';
  };
  function updateBrief() {
    const pt = isPt();
    const lines = [pt ? 'Oi Gao! Vi seu portfólio e quero um orçamento.' : 'Hi Gao! I saw your portfolio and I would like a price.'];
    const add = (label, v) => { if (v) lines.push(`${label}: ${v}`); };
    add(pt ? 'Preciso de' : 'I need', picked('tipo'));
    add(pt ? 'Frequência' : 'How often', picked('freq'));
    add(pt ? 'Prazo' : 'When', picked('prazo'));
    add(pt ? 'Detalhes' : 'Details', $('#nota').value.trim());
    const msg = encodeURIComponent(lines.join('\n'));
    $('#go-wa').href = `https://wa.me/5527997407774?text=${msg}`;
    $('#go-mail').href = `mailto:autenticogums@gmail.com?subject=${encodeURIComponent(pt ? 'Orçamento de edição' : 'Video editing quote')}&body=${msg.replace(/%0A/g, '%0D%0A')}`;
  }
  form.addEventListener('input', updateBrief);
  form.addEventListener('submit', (e) => e.preventDefault());

  /* ---------- Idioma ---------- */
  const TITLES = {
    en: [document.title, $('meta[name=description]').content],
    pt: ['Gao | Editor de vídeo para canais de games, terror e histórias',
      'Gao edita vídeos de YouTube, Shorts e motion para canais de games, terror e histórias. Veja os trabalhos, mande o briefing e receba o preço antes de começar.']
  };
  function applyLang() {
    const pt = isPt();
    const [title, desc] = TITLES[pt ? 'pt' : 'en'];
    document.title = title;
    $('meta[name=description]').content = desc;
    $('#lang').setAttribute('aria-label', pt ? 'EN: switch to English' : 'PT: mudar para português');
    $('#box-x').setAttribute('aria-label', pt ? 'Fechar' : 'Close');
    updateBrief();
  }
  $('#lang').addEventListener('click', () => {
    root.lang = isPt() ? 'en' : 'pt-BR';
    try { localStorage.setItem('gao_lang', isPt() ? 'pt' : 'en'); } catch {}
    applyLang();
  });
  applyLang();

  /* ---------- Discord ---------- */
  $('#discord').addEventListener('click', async () => {
    const t = $('#discord-t');
    try {
      await navigator.clipboard.writeText('gaojoia');
      t.textContent = isPt() ? 'gaojoia copiado' : 'gaojoia copied';
      setTimeout(() => { t.textContent = 'gaojoia'; }, 1800);
    } catch { getSelection().selectAllChildren(t); }
  });
})();
