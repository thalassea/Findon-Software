import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { availability, ukDate } from './scripts/release.js';

const read = path => readFileSync(path, 'utf8');
const games = Object.entries(JSON.parse(read('games.json'))).map(([slug, game]) => ({
  ...game, slug, path: `/games/${slug}/`, art: `/img/games/${slug}/`
}));
const projects = JSON.parse(read('projects.json'));
const home = read('index.html');
const origin = 'https://findonsoftware.com';
const company = { '@type': 'Organization', name: 'Findon Software Ltd', url: origin + '/', logo: origin + '/img/FindonSoftware.png' };
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const heading = 'Games by Findon Software';
const intro = 'We create original puzzle games that reward curiosity, observation and logical thinking. From quiet moments of deduction to murder mysteries and ancient civilisations, our games explore how a few simple rules can create entirely different experiences.';

function metadata(path, title, description, image, schema) {
  return `<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${origin}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Findon Software">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${origin}${path}">
<meta property="og:image" content="${origin}${image}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...schema }).replaceAll('<', '\\u003c')}</script>`;
}

const nav = `<a class="skip" href="#main">Skip to content</a>
<nav class="tm-navbar" id="tmNav" aria-label="Main">
  <div class="wrap">
    <a href="/" aria-label="Findon Software home"><img class="toplogo" src="/img/FindonSoftware.png" alt="" width="118" height="50"></a>
    <button type="button" id="menu-toggle" hidden aria-controls="site-links" aria-expanded="false">Menu</button>
    <div id="site-links">
      <a href="/#infinite">Home</a>
      <a href="/#whatwedo">Services</a>
      <a href="/#oursoftware">Our Work</a>
      <a href="/games/">Games</a>
      <a href="/#porting">Console Porting</a>
      <a href="/#contact">Contact</a>
    </div>
  </div>
</nav>`;

function project(p) {
  return `<article>
  <img src="${escape(p.image)}" alt="${escape(p.alt)}" loading="lazy">
  <p class="kicker">${escape(p.category)}</p>
  <h3>${escape(p.title)}</h3>
  <p>${escape(p.description)}</p>${p.url ? `
  <a href="${escape(p.url)}">Visit ${escape(p.title)} <span aria-hidden="true">&#8599;</span></a>` : ''}
</article>`;
}
const work = `<section class="folio work" id="oursoftware">
<div class="wrap">
  <p class="kicker">Our work</p>
  <h2>Case studies</h2>
  <div class="split featured">${projects.slice(0, 2).map(project).join('\n')}</div>
  <div class="thirds">${projects.slice(2).map(project).join('\n')}</div>
</div>
</section>`;

function art(g, name = 'hero', alt = g.heroAlt, priority = false) {
  return `<img src="${g.art}${name}.webp" srcset="${g.art}${name}-small.webp 720w, ${g.art}${name}.webp 1920w"
    sizes="(max-width: 760px) 94vw, ${priority ? 'min(60vw, 750px)' : 'min(47vw, 570px)'}"
    width="1920" height="1080" alt="${escape(alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

function summary(g, detail = false) {
  const { label, action } = availability(g);
  const links = Object.entries(g.stores).map(([store, url]) => store === 'PlayStation'
    ? `<a class="primary" data-playstation href="${escape(url)}">${action}</a>`
    : `<a href="${escape(url)}">${escape(store)}</a>`);
  return `<div data-status="${g.status}" data-release="${g.release || ''}" style="--accent:${g.accent || '#a5dcff'}">
  <p class="kicker">${escape(g.genre)}</p>
  ${detail ? `<h1>${escape(g.title)}</h1>` : `<h3><a href="${g.path}">${escape(g.title)} <span aria-hidden="true">&#8599;</span></a></h3>`}
  <p>${escape(g.description)}</p>
  <p class="platforms">${[...g.platforms, g.platformNote].filter(Boolean).map(escape).join(' &middot; ')}
    <strong data-label>${label}</strong></p>
  <div class="actions">${links.join('\n')}</div>
</div>`;
}

function collection(full) {
  const tag = full ? 'h1' : 'h2';
  return `<section class="folio games" id="games">
<div class="wrap">
  <${tag}>${heading}</${tag}>
  <p class="lead-copy">${intro}</p>
  <div class="split collection">
  ${games.map(g => `<article>
    <a class="cover" href="${g.path}" aria-label="Explore ${escape(g.title)}">${art(g)}</a>
    ${summary(g)}
  </article>`).join('\n')}
  </div>
  ${full ? `<aside class="rule"><h2>Play in your browser</h2>
    <p>Try a daily logic puzzle on RectangleRooms. No installation or account needed.</p>
    <a href="https://rectanglerooms.findonsoftware.com/">Play RectangleRooms</a></aside>`
    : '<a class="all-games" href="/games/">Explore all games and browser puzzles &rarr;</a>'}
</div>
</section>`;
}

function gallery(g) {
  if (!g.screenshots.length) return '';
  return `<section class="rule"><h2>Gameplay screenshots</h2>
  <div class="screens">${g.screenshots.map((alt, i) =>
    `<a href="${g.art}${i+1}.webp" aria-label="Enlarge: ${escape(alt)}">${art(g, i+1, alt)}</a>`).join('\n')}</div>
  <dialog id="viewer" aria-label="Gameplay screenshots">
    <form method="dialog"><button type="button" data-prev>Previous</button><button type="button" data-next>Next</button><button autofocus>Close</button></form>
    <img alt="">
    <p aria-live="polite"></p>
  </dialog></section>`;
}

function trailer(g) {
  if (!g.trailer) return '';
  return `<section class="rule"><h2>Official trailer</h2>
  <div id="videoPlaceholder">
    <p>YouTube stays off until you accept optional cookies.</p>
    <div class="actions"><button class="primary" id="videoAcceptCookiesBtn">Accept cookies &amp; load trailer</button>
    <a href="https://www.youtube.com/watch?v=${g.trailer}">Watch on YouTube</a></div>
  </div>
  <div id="videoFrameWrap" class="tm-video-frame-wrap">
    <iframe id="widget2" title="${escape(g.title)} trailer" src="about:blank" data-consent-src="https://www.youtube-nocookie.com/embed/${g.trailer}?rel=0" allowfullscreen></iframe>
  </div></section>`;
}

function detail(g) {
  const release = availability(g).date;
  const date = release && (g.releaseNote || ukDate.format(new Date(release)));
  return `<div class="folio games"><div class="wrap">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/games/">Games</a> / ${escape(g.title)}</nav>
  <div class="game-hero">${art(g, 'hero', g.heroAlt, true)}${summary(g, true)}</div>
  <div class="split rule">
    <section><h2>How to play</h2><p>${escape(g.gameplay)}</p>
    <ul>${g.features.map(f => `<li>${escape(f)}</li>`).join('')}</ul></section>
    <section><h2>Game details</h2>
    ${[['Release', date], ['Languages', g.languages], ['Accessibility', g.accessibility]].filter(([,v]) => v)
      .map(([key,value]) => `<p><strong>${key}</strong><br>${escape(value)}</p>`).join('\n')}</section>
  </div>
  ${gallery(g)}
  ${trailer(g)}
  <section class="rule"><h2>More games</h2><div class="thirds">${games.filter(other => other !== g)
    .map(other => `<a href="${other.path}">${art(other)}${escape(other.title)}</a>`).join('\n')}</div></section>
</div></div>`;
}

function replaceBlock(page, name, content) {
  const start = `<!-- ${name} -->`, end = `<!-- /${name} -->`;
  if (!page.includes(start) || !page.includes(end)) throw Error(`Missing ${name} markers`);
  return page.replace(new RegExp(`${start}[^]*?${end}`), () => `${start}\n${content}\n${end}`);
}
const head = home.slice(0, home.indexOf('<body>'));
const footer = home.slice(home.indexOf('<section id="contact"')).replace('Contact Us', 'Game support &amp; contact')
  .replace("Don't hesitate to contact us for collaboration enquiries or any other questions.", 'For help with a game, please tell us the title and platform.');
function page(path, meta, content) {
  mkdirSync(`.${path}`, { recursive: true });
  writeFileSync(`.${path}index.html`, `${replaceBlock(head, 'metadata', meta)}<body class="game-page">
${nav}
<main id="main">${content}</main>
${footer}`);
}
const homeMeta = metadata('/', 'Findon Software | Bespoke software development in West Sussex',
  'Bespoke business platforms, technical project management and legacy modernisation in West Sussex. Independent game development and console porting.',
  '/img/infinite-loop-01.jpg', company);
let updated = replaceBlock(home, 'metadata', homeMeta);
updated = replaceBlock(updated, 'navigation', nav);
writeFileSync('index.html', replaceBlock(updated, 'portfolio', `${work}\n${collection(false)}`));
page('/games/', metadata('/games/', heading, 'Discover our PlayStation puzzle games, Xbox and Windows releases and daily browser puzzles. See screenshots, trailers and store links.',
  games[0].art + 'hero.webp', { '@type': 'CollectionPage', name: heading, publisher: company }), collection(true));
for (const g of games) {
  const image = g.art + 'hero.webp';
  page(g.path, metadata(g.path, `${g.title} | Findon Software Games`, g.seo, image, {
    '@type': 'VideoGame', name: g.title, description: g.description, image: origin + image,
    url: origin + g.path, gamePlatform: g.platforms, genre: g.genre, publisher: company,
    datePublished: availability(g).date || undefined,
    sameAs: Object.values(g.stores), screenshot: g.screenshots.map((_,i) => `${origin}${g.art}${i+1}.webp`)
  }), detail(g));
}
const paths = ['/', '/games/', ...games.map(g => g.path), '/Home/PrivacyPolicy/', '/Home/games/privacy-policy/', '/fair/'];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>\n`);
