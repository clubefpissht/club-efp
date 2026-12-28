// Écran cadeau à la première visite, puis confettis rouges et blancs pendant 5 s.
// Pour revoir le cadeau pendant vos tests : ajoutez ?cadeau=1 à la fin de l'adresse.
(function () {
  var CLE = 'efp-cadeau-vu', DUREE = 5000;
  var test = /[?&]cadeau=1/.test(location.search);
  try { if (!test && localStorage.getItem(CLE)) return; } catch (e) {}

  var TEXTES = {
    fr: ['Une surprise vous attend', 'Touchez le cadeau pour l’ouvrir', 'Bienvenue au Club EFP !'],
    en: ['A surprise is waiting for you', 'Tap the gift to open it', 'Welcome to Club EFP!'],
    ar: ['مفاجأة في انتظارك', 'اضغط على الهدية لفتحها', 'مرحبًا بكم في نادي EFP!']
  };
  var t = TEXTES[document.documentElement.getAttribute('lang')] || TEXTES.fr;

  var style = document.createElement('style');
  style.textContent =
    '#cadeau{position:fixed;inset:0;z-index:100000;background:#0D0D0D;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding:20px;text-align:center;font-family:Cairo,sans-serif;color:#fff;transition:opacity .6s}' +
    '#cadeau.fin{opacity:0;pointer-events:none}' +
    '#cadeau h2{margin:0;font-size:clamp(22px,5vw,32px);color:#fff}' +
    '#cadeau p{margin:0;font-size:15px;opacity:.7}' +
    '#cadeau button{background:none;border:0;padding:10px;cursor:pointer;animation:cad-saut 1.6s ease-in-out infinite}' +
    '#cadeau button:focus-visible{outline:2px solid #fff;border-radius:12px}' +
    '#cadeau svg{width:min(220px,55vw);height:auto;overflow:visible;display:block}' +
    '#cadeau .couvercle{transition:transform .7s ease-out,opacity .7s}' +
    '#cadeau.ouvert button{animation:none;cursor:default}' +
    '#cadeau.ouvert .couvercle{transform:translate(50px,-110px) rotate(28deg);opacity:0}' +
    '#cadeau canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}' +
    '@keyframes cad-saut{0%,100%{transform:translateY(0) rotate(0)}40%{transform:translateY(-12px) rotate(-3deg)}60%{transform:translateY(-12px) rotate(3deg)}}' +
    '@media (prefers-reduced-motion:reduce){#cadeau button{animation:none}}';

  var ecran = document.createElement('div');
  ecran.id = 'cadeau';
  ecran.setAttribute('role', 'dialog');
  ecran.setAttribute('aria-label', t[0]);
  ecran.innerHTML =
    '<h2>' + t[0] + '</h2>' +
    '<button type="button" aria-label="' + t[1] + '">' +
      '<svg viewBox="0 0 200 200" aria-hidden="true">' +
        '<rect x="30" y="90" width="140" height="100" rx="8" fill="#C8000A"/>' +
        '<rect x="87" y="90" width="26" height="100" fill="#fff"/>' +
        '<g class="couvercle">' +
          '<rect x="20" y="62" width="160" height="34" rx="7" fill="#ff2a2a"/>' +
          '<rect x="87" y="62" width="26" height="34" fill="#fff"/>' +
          '<path d="M100 62C70 20 40 30 55 52C65 64 85 62 100 62C115 62 135 64 145 52C160 30 130 20 100 62Z" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>' +
        '</g>' +
      '</svg>' +
    '</button>' +
    '<p>' + t[1] + '</p>';

  var racine = document.documentElement;
  racine.appendChild(style);
  racine.appendChild(ecran);
  var ancienScroll = racine.style.overflow;
  racine.style.overflow = 'hidden';
  var bouton = ecran.querySelector('button');

  function fermer() {
    ecran.classList.add('fin');
    setTimeout(function () { ecran.remove(); style.remove(); racine.style.overflow = ancienScroll; }, 600);
  }

  function confettis() {
    var c = document.createElement('canvas'), x = c.getContext('2d');
    ecran.appendChild(c);
    var L = c.width = window.innerWidth, H = c.height = window.innerHeight;
    var bouts = [];
    for (var i = 0; i < 220; i++) {
      var depart = i < 120;   // une partie jaillit du cadeau, le reste tombe du haut
      bouts.push({
        x: depart ? L / 2 : Math.random() * L,
        y: depart ? H / 2 : -Math.random() * H,
        vx: (Math.random() - 0.5) * (depart ? 14 : 2),
        vy: depart ? -Math.random() * 14 - 3 : Math.random() * 2 + 2,
        w: Math.random() * 7 + 5, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.3,
        coul: i % 2 ? '#ffffff' : '#e3000f'
      });
    }
    var debut = performance.now(), avant = debut;
    (function dessiner(maintenant) {
      var pas = Math.min((maintenant - avant) / 16.7, 3); avant = maintenant;
      x.clearRect(0, 0, L, H);
      bouts.forEach(function (b) {
        b.vy = Math.min(b.vy + 0.25 * pas, 4); b.vx *= Math.pow(0.98, pas);
        b.x += b.vx * pas; b.y += b.vy * pas; b.a += b.va * pas;
        if (b.y > H + 20) { b.y = -20; b.x = Math.random() * L; }
        x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.fillStyle = b.coul;
        x.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2); x.restore();
      });
      if (maintenant - debut < DUREE) requestAnimationFrame(dessiner);
    })(debut);
  }

  bouton.addEventListener('click', function () {
    if (ecran.classList.contains('ouvert')) return;
    ecran.classList.add('ouvert');
    try { localStorage.setItem(CLE, '1'); } catch (e) {}
    ecran.querySelector('h2').textContent = t[2];
    ecran.querySelector('p').textContent = '';
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) confettis();
    setTimeout(fermer, DUREE);
  });
})();
