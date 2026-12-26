// Access lock: every page of the dashboard stays hidden until the code is entered.
// The code is right when it decrypts prospects.enc.json (AES-GCM, key derived with PBKDF2).
// The derived key stays in sessionStorage, so the code is asked once per tab.
// Only the prospect list is really encrypted: the other pages are hidden, not secret.
(function () {
  const KEY = 'acces-cle';
  const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const loadFile = () => fetch('prospects.enc.json').then(r => { if (!r.ok) throw new Error('missing'); return r.json(); });

  async function decrypt(file, raw) {
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(file.iv) }, key, bytes(file.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  async function deriveKey(file, code) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(file.salt), iterations: file.iterations }, base, 256));
  }
  const showPage = () => document.documentElement.classList.add('unlocked');

  function showLock() {
    document.documentElement.classList.remove('unlocked');
    document.body.insertAdjacentHTML('beforeend', `
      <div class="lock">
        <form class="lock-card">
          <h1>Espace privé</h1>
          <p>Entre ton code pour ouvrir le dashboard.</p>
          <label for="lock-code">Code d'accès</label>
          <input type="password" id="lock-code" autocomplete="current-password" required />
          <button class="btn btn-primary" type="submit">Ouvrir</button>
          <p class="lock-msg" role="alert"></p>
          <a href="index.html">Retour à l'accueil</a>
        </form>
      </div>`);
    const lock = document.querySelector('.lock'), input = lock.querySelector('input'), msg = lock.querySelector('.lock-msg');
    input.focus();
    lock.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault();
      msg.textContent = 'Ouverture…';
      let file;
      try { file = await loadFile(); } catch (err) { msg.textContent = 'Vérifie ta connexion et recharge la page.'; return; }
      try {
        const raw = await deriveKey(file, input.value);
        const data = await decrypt(file, raw);
        try { sessionStorage.setItem(KEY, btoa(String.fromCharCode(...raw))); } catch (err) {}
        lock.remove();
        showPage();
        if (window.onProspects) window.onProspects(data);
      } catch (err) { msg.textContent = 'Code incorrect.'; input.select(); }
    });
  }

  let kept = null;
  try { kept = sessionStorage.getItem(KEY); } catch (e) {}
  if (!kept) showLock();
  else {
    showPage();
    // Only the prospecting and quote pages need the decrypted list
    if (window.onProspects) loadFile().then(file => decrypt(file, bytes(kept))).then(window.onProspects)
      .catch(() => { sessionStorage.removeItem(KEY); showLock(); });
  }

  document.addEventListener('click', e => { if (e.target.closest('.logout')) try { sessionStorage.removeItem(KEY); } catch (err) {} });
})();

// Shared dashboard shell: builds the sidebar, the top bar and the mobile menu on every page.
(function () {
  const NAV = [
    { title: 'MENU', items: [
      ['dashboard.html', 'layout-dashboard', "Vue d'ensemble"],
      ['orientation.html', 'compass', 'Orientation'],
      ['urgent.html', 'timer', 'Opportunités', 'nav-count'],
      ['emplois.html', 'building-2', 'Emplois Tchad'],
      ['bourses.html', 'globe', 'Bourses'],
      ['masters.html', 'graduation-cap', 'Masters'],
      ['grants.html', 'hand-coins', 'Grants'],
      ['ecoles.html', 'school', 'Écoles gratuites'],
      ['freelance.html', 'briefcase', 'Freelance'],
      ['prospection.html', 'handshake', 'Prospection'],
      ['devis.html', 'receipt-text', 'Devis'],
      ['modeles.html', 'images', 'Mes modèles']
    ] },
    { title: 'MON PARCOURS', items: [
      ['profil.html', 'user-round', 'Profil'],
      ['cv.html', 'file-user', 'Mon CV'],
      ['competences.html', 'zap', 'Compétences'],
      ['objectifs.html', 'target', 'Objectifs'],
      ['projets.html', 'lightbulb', 'Projets Tchad'],
      ['plan4.html', 'clipboard-list', 'Plan PRO'],
      ['plan.html', 'calendar-range', 'Timeline']
    ] },
    { title: 'APPRENDRE', items: [
      ['plateformes.html', 'book-open', 'Plateformes'],
      ['certifications.html', 'award', 'Certifications'],
      ['ressources.html', 'link', 'Ressources']
    ] }
  ];

  const page = location.pathname.split('/').pop() || 'dashboard.html';
  const current = NAV.flatMap(g => g.items).find(i => i[0] === page);

  const side = document.getElementById('side');
  if (side) {
    side.innerHTML = `
      <a href="dashboard.html" class="brand">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#b4e04a" stroke-width="2.4" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1"/></svg>
        Willifred
      </a>
      ${NAV.map(g => `<h4>${g.title}</h4><nav>${g.items.map(([href, icon, label, pill]) =>
        `<a href="${href}"${href === page ? ' class="on"' : ''}><i data-lucide="${icon}"></i>${label}${pill ? `<span class="pill" id="${pill}"></span>` : ''}</a>`).join('')}</nav>`).join('')}
      <div class="me">
        <div class="avatar photo" role="img" aria-label="Mbaihornom Willifred"></div>
        <div><b>Mbaihornom Willifred</b><span>Licence · Univ. de Dschang</span></div>
        <a href="index.html" class="logout" title="Déconnexion"><i data-lucide="log-out"></i></a>
      </div>`;
    side.insertAdjacentHTML('afterend', '<div class="scrim"></div>');
  }

  // Empty top bar on content pages gets the default content; every top bar gets the mobile menu button
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    if (!topbar.children.length) {
      topbar.innerHTML = `<h1>Plan de Carrière <small>/ ${current ? current[2] : ''}</small></h1>
        <a href="orientation.html" class="btn">Faire le test <i data-lucide="plus-circle"></i></a>`;
    }
    topbar.insertAdjacentHTML('afterbegin', '<button class="menu-btn" aria-label="Menu"><i data-lucide="menu"></i></button>');
    topbar.insertAdjacentHTML('beforeend', '<button class="btn dark install-btn" hidden><i data-lucide="download"></i> Installer l\'app</button>');
  }

  // Installable app: offline cache + an "Installer l'app" button where the browser allows it
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installPrompt = e;
    document.querySelectorAll('.install-btn').forEach(b => { b.hidden = false; });
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    document.querySelectorAll('.install-btn').forEach(b => { b.hidden = true; });
  });
  document.addEventListener('click', async e => {
    if (!e.target.closest('.install-btn') || !installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    document.querySelectorAll('.install-btn').forEach(b => { b.hidden = true; });
  });

  // Page title gets the same icon as its menu entry
  const title = document.querySelector('.head h2');
  if (title && current && !title.querySelector('[data-lucide]')) {
    title.insertAdjacentHTML('afterbegin', `<i data-lucide="${current[1]}"></i>`);
  }

  document.addEventListener('click', e => {
    if (e.target.closest('.menu-btn')) document.body.classList.toggle('nav-open');
    else if (e.target.closest('.scrim')) document.body.classList.remove('nav-open');
  });

  window.renderIcons = () => { if (window.lucide) lucide.createIcons(); };
  window.renderIcons();
})();
