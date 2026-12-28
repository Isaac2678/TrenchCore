// Run node tools/build-areas.cjs from the repository root after editing areas.json,
// the shared layout in utility-trenching.html or the contact form in contact.html.
const fs = require('node:fs');
const areas = require('./areas.json');
const read = file => fs.readFileSync(file, 'utf8').replaceAll('\r', '');
const base = 'https://trenchcorellc.com/';
const shell = read('utility-trenching.html');
const contact = read('contact.html');
const form = contact.match(/<div class="quote-form-wrap"[\s\S]+?id="formSuccess".+?\n +<\/div>/)[0];
const groups = contact.match(/<div class="service-area-grid">[\s\S]*?<\/article>\s*<\/div>/)[0];
const company = JSON.parse(shell.match(/ld\+json">(.+)<\/script>/)[1])['@graph'][0];
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const paths = new Map(areas.map(a => [a.city, a.city.toLowerCase().replaceAll(' ', '-') + '.html']));
const services = {
  trenching: ['Trenching & excavation', 'trenching-excavation'],
  utility: ['Utility trenching', 'utility-trenching'],
  grading: ['Landscape grading', 'landscape-grading'],
  irrigation: ['Sprinklers & drip irrigation', 'sprinkler-irrigation'],
  drainage: ['Drainage & French drains', 'drainage-french-drains'],
  hardscaping: ['Hardscaping', 'hardscaping']
};
const photos = {
  '00716': 'Compact TrenchCore loader on a trailer',
  '00762': 'Crew member digging a residential trench by hand',
  '00810': 'Utility pipe inside a trench',
  '00894': 'Compact loader moving excavated soil',
  '00929': 'Utility trench across a residential lawn',
  '00980': 'Crew member compacting backfill'
};
const hub = 'service-areas.html';
const pages = new Map();
function write(file, title, description, graph, body, photo = '00894') {
  const image = 'media/A7S' + photo + '-1080.webp';
  const url = base + file;
  const meta = `  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${escape(title)}" />
  <meta property="og:description" content="${escape(description)}" />
  <meta property="og:image" content="${base + image}" />
  <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[company,...graph]})}</script>`;
  const html = shell.replace(/  <title>.*?\n  <meta name="description".*\n/,'')
    .replace(/  <link rel="canonical"[\s\S]*?<\/script>/, () => meta)
    .replace(/<main id="main-content">[\s\S]*?<\/main>/, () => `<main id="main-content">\n${body}\n  </main>`)
    .replaceAll('contact.html?service=utility#estimate', file === hub ? 'contact.html#estimate' : '#estimate');
  pages.set(file, html);
}
const call = '<a href="tel:+13039740317" class="btn btn-steel">Call (303) 974-0317</a>';
const featured = areas.slice(0,2).map(a => `<a class="market" href="${paths.get(a.city)}">
  <img src="media/A7S${a.photo}-480.webp" alt="" width="480" height="320">
  <div><h3>${a.city} →</h3><p>${escape(a.heading)}</p></div></a>`).join('\n');
write(hub,'Colorado Front Range Service Areas | TrenchCore',
  'Find local trenching, excavation, drainage and irrigation services from Fort Collins to Colorado Springs. Based in Boulder and serving the Denver metro area.',
  [{'@type':'ItemList',itemListElement:areas.map(({city},i)=>({'@type':'ListItem',position:i+1,name:city,url:base+paths.get(city)}))}],
  `    <header class="page-hero trade"><div class="container">
      <span class="section-label">Based in Boulder, CO</span>
      <h1>Front Range service areas</h1>
      <p>Choose your city for project planning tips and a free estimate. Our crew comes to your property Monday through Saturday.</p>
      <div class="hero-actions">${call}<a class="btn btn-outline-chalk" href="#cities">Find your city</a></div>
    </div></header>
    <section class="area-directory container" id="cities">
      <h2>Where’s the job?</h2>
      <div class="markets">${featured}</div>
      ${groups}
      <p>Outside these communities? <a class="city-inline" href="contact.html#estimate">Send your ZIP and project details</a> so we can check travel availability.</p>
    </section>`);
for (const a of areas) {
  const {city, trade, intro, heading, scope, questions, resource, url, prompt, nearby, photo} = a;
  const file = paths.get(city);
  if (!photos[photo] || !groups.includes('href="'+file+'"') || nearby.some(n=>!paths.has(n))) throw Error(city);
  const links = a.services.map(key => {
    const [label,slug] = services[key];
    return `<li><a href="${slug}.html">${escape(label)} →</a> <a href="#estimate" data-quote="${key}" aria-label="Request a quote for ${escape(label)}">Get quote</a></li>`;
  }).join('\n          ');
  const graph = [
    {'@type':'Service',name:trade+' in '+city+', CO',url:base+file,serviceType:a.services.map(k=>services[k][0]),
      provider:{'@id':company['@id']},areaServed:{'@type':city==='Black Forest'?'Place':'City',name:city+', Colorado'}},
    {'@type':'BreadcrumbList',itemListElement:['Home','Service areas',city].map((name,i)=>({
      '@type':'ListItem',position:i+1,name,item:base+['',hub,file][i]
    }))}
  ];
  const estimate = form.replace('name="city"',`name="city" value="${city}"`)
    .replace('Get a free estimate',`Get a free estimate in ${city}`)
    .replace('What do you need done and when?', escape(prompt));
  const title = trade.replace(/\b[a-z]/g,c=>c.toUpperCase());
  write(file, `${title} in ${city}, CO | TrenchCore`, `${trade} in ${city}, CO. ${questions[0][0]} Get local project advice and a free estimate from TrenchCore. Call (303) 974-0317.`,
    graph, `    <header class="page-hero area-hero">
      <div class="container area-split">
        <div>
          <nav aria-label="Breadcrumb" class="area-path"><a href="/">Home</a> / <a href="service-areas.html">Service areas</a> / ${city}</nav>
          <h1>${escape(trade)} in ${city}, CO</h1>
          <p>${escape(intro)}</p>
          <div class="hero-actions">${call}<a href="#estimate" class="btn btn-outline-chalk">Free estimate</a></div>
          <p class="area-hours">Monday–Saturday · 7:30 a.m.–6 p.m. MT</p>
        </div>
        <figure><img src="media/A7S${photo}-1080.webp" srcset="media/A7S${photo}-480.webp 480w, media/A7S${photo}-1080.webp 1080w" sizes="(max-width: 900px) 94vw, 42vw" width="1080" height="720" fetchpriority="high" alt="${photos[photo]}">
          <figcaption><a href="projects.html">View TrenchCore jobsite photos →</a></figcaption>
        </figure>
      </div>
    </header>
    <section class="container area-content">
      <div class="area-guide">
        <span class="label label--ink">Project example</span>
        <h2>${escape(heading)}</h2>
        <p>${escape(scope)}</p>
        <h3>Services in ${city}</h3>
        <ul class="area-services">
          ${links}
        </ul>
        ${questions.map(([q,answer])=>`<h3>${escape(q)}</h3><p>${escape(answer)}</p>`).join('\n        ')}
        <a class="city-inline" href="${escape(url)}">${escape(resource)} ↗</a>
      </div>
      ${estimate}
    </section>
    <nav class="container area-near" aria-label="Nearby service areas">
      <strong>Nearby areas</strong>
      ${nearby.map(n=>`<a href="${paths.get(n)}">${n}</a>`).join('\n      ')}
      <a href="service-areas.html">All service areas →</a>
    </nav>`,photo);
}
const main = ['','services.html','projects.html','contact.html','privacy-policy.html', ...Object.values(services).map(([,slug])=>slug+'.html')];
const sitemap = [...main,...pages.keys()].map(file=>'  <url><loc>'+base+file+'</loc></url>').join('\n');
for(const [file,content] of pages) fs.writeFileSync(file,content);
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap+'\n</urlset>\n');
