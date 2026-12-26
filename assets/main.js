{
  const PHONE = '33776460095';
  const root = document.documentElement;
  root.classList.add('js');

  const top = document.querySelector('.top');
  const burger = document.querySelector('.burger');
  const mbar = document.querySelector('.mbar');
  const closeMenu = () => { if (!top) return; top.classList.remove('open'); if (burger) burger.setAttribute('aria-expanded', 'false'); };

  const onScroll = () => {
    const y = window.scrollY;
    if (top) top.classList.toggle('scrolled', y > 8);
    if (mbar) mbar.classList.toggle('show', y > 360);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger) {
    burger.addEventListener('click', () => {
      const open = top.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && top.classList.contains('open')) { closeMenu(); burger.focus(); }
    });
  }

  // Photos absentes : on garde l'illustration de remplacement
  document.querySelectorAll('.photo img').forEach(img => {
    const hide = () => { img.remove(); };
    if (img.complete && img.naturalWidth === 0) hide(); else img.addEventListener('error', hide);
  });

  // Apparition douce
  let io = null;
  const watch = scope => {
    const els = (scope || document).querySelectorAll('.rv:not(.in)');
    if (!io) { els.forEach(el => el.classList.add('in')); return; }
    els.forEach(el => io.observe(el));
  };
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(list => list.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  }
  watch();

  // Formulaire : prépare un message WhatsApp, aucun envoi automatique
  document.querySelectorAll('form.form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = n => ((form.querySelector('[name=' + n + ']') || {}).value || '').trim();
      const err = form.querySelector('.err');
      if (!v('nom') || v('tel').replace(/\D/g, '').length < 9) {
        err.textContent = 'Merci d’indiquer votre nom et un numéro de téléphone valide.';
        (v('nom') ? form.querySelector('[name=tel]') : form.querySelector('[name=nom]')).focus();
        return;
      }
      err.textContent = '';
      const text = 'Bonjour, je souhaite un diagnostic gratuit.\nNom : ' + v('nom') + '\nTéléphone : ' + v('tel') +
        '\nBesoin : ' + v('besoin') + (v('msg') ? '\nPrécisions : ' + v('msg') : '');
      const link = form.querySelector('.ok a');
      if (link) link.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
      form.classList.add('sent');
      const ok = form.querySelector('.ok');
      if (ok) ok.focus();
    });
  });

  // Orientation (accueil)
  const finder = document.querySelector('.finder');
  if (finder) {
    const out = finder.querySelector('.finder-out');
    const cards = {};
    document.querySelectorAll('#offres [data-k]').forEach(c => { cards[c.dataset.k] = c; });
    finder.querySelectorAll('.chip').forEach(chip => chip.addEventListener('click', () => {
      finder.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
      out.innerHTML = '';
      chip.dataset.show.split(' ').forEach(k => {
        if (!cards[k]) return;
        const c = cards[k].cloneNode(true);
        c.classList.add('in');
        out.appendChild(c);
      });
      out.setAttribute('aria-label', 'Accompagnements conseillés : ' + chip.textContent);
    }));
  }

  // Test d'éligibilité (pages offres)
  document.querySelectorAll('.check').forEach(box => {
    const qs = Array.from(box.querySelectorAll('.q'));
    const bar = box.querySelector('.prog i');
    const yes = box.querySelector('.res.yes');
    const no = box.querySelector('.res.no');
    const mode = box.dataset.mode || 'all';
    const update = () => {
      const answers = qs.map(q => { const c = q.querySelector('input:checked'); return c ? c.value : null; });
      const done = answers.filter(a => a !== null).length;
      if (bar) bar.style.width = Math.round(done / qs.length * 100) + '%';
      if (done < qs.length) { yes.classList.remove('show'); no.classList.remove('show'); return; }
      const key = qs.map((q, i) => q.dataset.key === '1' ? answers[i] === 'oui' : null).filter(x => x !== null);
      const ok = mode === 'any' ? answers.includes('oui') : key.every(Boolean);
      yes.classList.toggle('show', ok);
      no.classList.toggle('show', !ok);
      (ok ? yes : no).setAttribute('tabindex', '-1');
    };
    box.addEventListener('change', update);
  });

  // Aperçu une seule page : navigation par #
  const views = Array.from(document.querySelectorAll('.view'));
  if (views.length) {
    const route = (want) => {
      const id = want || decodeURIComponent(location.hash.slice(1)) || 'accueil';
      let el = document.getElementById(id);
      let view = el ? (el.classList.contains('view') ? el : el.closest('.view')) : null;
      if (!view) { view = document.getElementById('accueil'); el = null; }
      const changed = view.hidden;
      views.forEach(v => { v.hidden = v !== view; });
      if (view.dataset.title) document.title = view.dataset.title;
      document.querySelectorAll('.menu a, .foot a').forEach(a => {
        if (a.getAttribute('href') === '#' + view.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      closeMenu();
      watch(view);
      if (changed) view.querySelectorAll('.hero .rv').forEach(r => r.classList.add('in'));
      requestAnimationFrame(() => {
        if (changed) root.style.scrollBehavior = 'auto';
        if (el && el !== view) el.scrollIntoView({ behavior: changed ? 'instant' : 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
        if (changed) requestAnimationFrame(() => { root.style.scrollBehavior = ''; });
      });
    };
    window.addEventListener('hashchange', () => route());
    window.addEventListener('popstate', () => route());
    // Les liens internes sont gérés ici, sans dépendre du lecteur qui affiche la page
    document.addEventListener('click', ev => {
      const a = ev.target.closest('a[href^="#"]');
      if (!a || ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      const id = decodeURIComponent(a.getAttribute('href').slice(1));
      if (!id || !document.getElementById(id)) return;
      ev.preventDefault();
      try { if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); } catch (err) {}
      route(id);
    });
    route();
  }


  // Formulaire Tally : si le script de Tally ne se charge pas, on affiche quand même le formulaire
  const tallyFallback = () => document.querySelectorAll('iframe[data-tally-src]').forEach(f => {
    if (!f.getAttribute('src')) f.setAttribute('src', f.dataset.tallySrc);
  });
  window.addEventListener('load', () => setTimeout(tallyFallback, 2500));

  const yr = document.querySelector('[data-year]');
  if (yr) yr.textContent = String(new Date().getFullYear());
}
