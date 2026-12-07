// 앱의 사용 설명서(src/screens/settings/UserGuideScreen.tsx의 BLOCKS)를 읽어 세 가지를 만든다.
//   ① index.html의 <!-- GUIDE:START --> ~ <!-- GUIDE:END --> 사이(첫 화면의 '사용법' 창)
//   ② guide/index.html(목차) + guide/<주소>/index.html(장마다 한 페이지) — 검색에 걸리게 하는 독립 페이지
//   ③ <주소>/index.html — 기능별 소개 페이지(일기장·독후감 등). 글은 pages/pages.js 한 곳
//   ④ sitemap.xml(검색 엔진에 주는 페이지 목록)
// 앱 설명서를 고친 뒤 이 파일을 다시 실행하면 홈페이지 전부가 같은 글이 된다(원문은 앱 한 곳).
// guide/ 안의 파일, 소개 페이지 폴더(diary/ 등), sitemap.xml은 직접 고치지 말 것 — 다시 실행하면 덮어쓴다.
// 실행: node tools/build-guide.js <Indwell 앱 폴더>
const fs = require('fs');
const path = require('path');

const appDir = process.argv[2];
if (!appDir) { console.error('앱 폴더 경로가 필요합니다'); process.exit(1); }
const src = fs.readFileSync(path.join(appDir, 'src/screens/settings/UserGuideScreen.tsx'), 'utf8');
const m = src.match(/const BLOCKS: GuideBlock\[\] = (\[[\s\S]*?\n\]);/);
if (!m) { console.error('BLOCKS를 찾지 못했습니다'); process.exit(1); }
const blocks = Function('"use strict"; return ' + m[1])();

const SITE = 'https://indwell.kr/';
const root = path.join(__dirname, '..');

// ★ 장 제목 → 페이지 주소. 주소는 한번 공개하면 바꾸지 말 것(검색 엔진과 남이 건 링크가 그 주소를 기억한다).
//   앱에서 장 제목을 고치면 여기 왼쪽 글자만 같이 고치고 오른쪽 주소는 그대로 둔다.
//   새 장이 생기면 한 줄을 더한다. 여기에 없는 제목을 만나면 일부러 멈춘다(주소 없는 페이지를 조용히 만들지 않게).
const SLUGS = {
  '인드웰은 이렇게 사용합니다': 'start',
  '책상 — 생각이 지나가는 자리': 'desk',
  '내 서재 — 생각이 남는 자리': 'library',
  '단상 — 한 생각을 끝까지 붙드는 방식': 'fragment',
  '열어둔 생각도 언젠가는 닫힙니다': 'auto-close',
  '돌아온 글 — 과거의 나와 다시 만나는 방법': 'returned',
  '책 — 끝나지 않는 글': 'book',
  '읽는 것과 고치는 것을 나누었습니다': 'reading',
  '일기 — 하루를 남기는 한 권': 'diary',
  '독후감 — 같은 책을 여러 번 읽는 일': 'book-report',
  '보관함, 모아보기, 검색': 'archive-search',
  '삭제 — 인드웰이 글을 다루는 가장 중요한 원칙': 'delete',
  '반드시 알아두어야 할 백업': 'backup',
  '쓴 글은 개인적으로만 관리됩니다': 'private',
  '무료로 쓰기와 구독': 'subscription',
};
const CLOSING = '마지막으로';   // 번호 없는 맺음말 — 따로 페이지를 만들지 않고 목차 페이지 끝에 둔다

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');
// 앱과 같은 표기: **…** 굵게, 줄바꿈 \n → <br>
const inline = (s) => esc(s).split('**').map((part, i) => (i % 2 ? `<strong>${part}</strong>` : part)).join('').replace(/\n/g, '<br>');
const plain = (s) => s.replace(/\*\*/g, '').replace(/\s*\n\s*/g, ' ').trim();

// 블록 하나 → HTML. p = 그림 주소 앞에 붙일 경로('' · '../' · '../../'), hTag = 장 제목에 쓸 태그
const render = (b, p, hTag) => {
  switch (b.type) {
    case 'head':
      return `<header class="g-head"><img src="${p}img/logo.png" alt="Indwell"><p class="g-sub">${inline(b.subtitle)}</p>${b.caption ? `<p class="g-cap">${inline(b.caption)}</p>` : ''}</header>`;
    case 'h': return `<${hTag} class="g-h">${inline(b.text)}</${hTag}>`;
    case 'sub': return `<h4 class="g-s">${inline(b.text)}</h4>`;
    case 'p': return `<p class="g-p">${inline(b.text)}</p>`;
    case 'em': return `<p class="g-em">${inline(b.text)}</p>`;
    case 'rule': return '<hr class="g-rule">';
    case 'logo': return `<img class="g-end" src="${p}img/logo.png" alt="Indwell">`;
    default: throw new Error('모르는 블록: ' + b.type);
  }
};

// ① 첫 화면의 '사용법' 창 — 설명서 전체를 한 줄로 이어 넣는다(전과 같음)
const home = path.join(root, 'index.html');
const doc = fs.readFileSync(home, 'utf8');
const re = /(<!-- GUIDE:START -->)[\s\S]*?(<!-- GUIDE:END -->)/;
if (!re.test(doc)) { console.error('index.html에 GUIDE 표시가 없습니다'); process.exit(1); }
fs.writeFileSync(home, doc.replace(re, `$1\n${blocks.map((b) => render(b, '', 'h3')).join('\n')}\n$2`));

// ② 독립 페이지 — 블록을 머리말 / 장들 / 맺음말로 나눈다
const firstH = blocks.findIndex((b) => b.type === 'h');
const intro = blocks.slice(0, firstH);
const parts = [];   // { title, body: [블록…] }
for (const b of blocks.slice(firstH)) {
  if (b.type === 'h') parts.push({ title: b.text, body: [] }); else parts[parts.length - 1].body.push(b);
}
const closing = parts.find((c) => c.title === CLOSING);
const chapters = parts.filter((c) => c !== closing).map((c) => {
  const name = c.title.replace(/^\d+\.\s*/, '');
  const slug = SLUGS[name];
  if (!slug) { console.error(`주소가 정해지지 않은 장입니다: "${c.title}" — tools/build-guide.js의 SLUGS에 한 줄을 더하십시오`); process.exit(1); }
  return { ...c, name, slug };
});

// 스타일 주소(?v=…)는 첫 화면 것을 그대로 읽어 쓴다 — 버전 글자를 한 곳(index.html)에서만 바꾸면 되게
const cssHref = (doc.match(/href="(site\.css\?v=[^"]+)"/) || [])[1];
if (!cssHref) { console.error('index.html에서 site.css 주소를 찾지 못했습니다'); process.exit(1); }
const version = (blocks[0].caption || '').replace(/^.*Version\s*/, '');

// 검색 결과의 소개 글: 그 장의 첫 문단을 110자 안에서 문장 끝에 맞춰 자른다
const describe = (body) => {
  const first = plain((body.find((b) => b.type === 'p' || b.type === 'em') || { text: '' }).text);
  if (first.length <= 110) return first;
  const cut = first.slice(0, 110), end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('다.'));
  return end > 40 ? cut.slice(0, end + (cut[end] === '.' ? 1 : 2)).trim() : cut.trim() + '…';
};

// 페이지 한 장. depth = guide/ 는 1, guide/<주소>/ 는 2
const page = ({ depth, url, title, desc, crumbs, top, main, moreLd = [] }) => {
  const p = '../'.repeat(depth);
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<!-- 이 파일은 tools/build-guide.js가 앱의 사용 설명서 원문에서 만든다. 직접 고치지 말 것 -->
<link rel="icon" type="image/png" href="${p}img/favicon-64.png">
<link rel="apple-touch-icon" href="${p}img/apple-touch-icon.png">
<meta name="description" content="${attr(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Indwell">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:image" content="${SITE}img/og-v2.jpg">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
${[ld, ...moreLd].map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;600&display=swap">
<link rel="stylesheet" href="${p}${cssHref}">
</head>
<body>
<div class="paper-bg" aria-hidden="true"></div>
<header class="doc-top"><div class="wrap">
  <a href="${p}"><img src="${p}img/logo.png" alt="Indwell 첫 화면"></a>
  ${top(p)}
</div></header>
<main class="wrap">
${main(p)}
</main>
<footer>
  <div class="wrap">
    <nav>
      <a href="${p}guide/">사용 설명서</a>
      <a href="${p}privacy/">개인정보 처리방침</a>
      <a href="${p}terms/">이용약관</a>
    </nav>
    <p class="copy">© 2026 Indwell</p>
  </div>
</footer>
</body>
</html>
`;
};

const write = (rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const guideUrl = SITE + 'guide/';
const home2 = ['Indwell', SITE], guide2 = ['사용 설명서', guideUrl];

// 전에 만든 장 폴더를 지우고 새로 만든다(앱에서 없어진 장의 페이지가 남지 않게). guide/ 안에는 이 도구가 만든 것만 둔다.
fs.rmSync(path.join(root, 'guide'), { recursive: true, force: true });

// 목차 페이지: 머리말 + 목차 + 맺음말
write('guide/index.html', page({
  depth: 1, url: guideUrl,
  title: 'Indwell(인드웰) 사용 설명서',
  desc: `Indwell(인드웰) 사용 설명서${version ? ' ' + version : ''}. 책상과 서재, 단상과 책, 일기와 독후감, 백업과 구독까지 ${chapters.length}장으로 안내합니다.`,
  crumbs: [home2, guide2],
  top: (p) => `<a class="back" href="${p}">첫 화면</a>`,
  main: (p) => `<article class="g-body g-page">
${intro.map((b) => render(b, p, 'h1')).join('\n')}
<h2 class="g-h">목차</h2>
<ol class="g-toc">
${chapters.map((c) => `<li><a href="${c.slug}/">${inline(c.title)}</a></li>`).join('\n')}
</ol>
${closing ? `<h2 class="g-h">${inline(closing.title)}</h2>\n${closing.body.map((b) => render(b, p, 'h2')).join('\n')}` : ''}
</article>`,
}));

// 장마다 한 페이지
chapters.forEach((c, i) => {
  const url = `${guideUrl}${c.slug}/`, prev = chapters[i - 1], next = chapters[i + 1];
  write(`guide/${c.slug}/index.html`, page({
    depth: 2, url,
    title: `${c.name} — Indwell(인드웰) 사용 설명서`,
    desc: describe(c.body),
    crumbs: [home2, guide2, [c.name, url]],
    top: (p) => `<a class="back" href="${p}guide/">사용 설명서 목차</a>`,
    main: (p) => `<article class="g-body g-page">
<h1 class="g-h">${inline(c.title)}</h1>
${c.body.map((b) => render(b, p, 'h2')).join('\n')}
</article>
<nav class="g-nav" aria-label="앞뒤 장"><!-- 화살표는 site.css가 붙인다(.prev 앞 ←, .next 뒤 →) -->
  ${prev ? `<a class="prev" href="../${prev.slug}/">${inline(prev.title)}</a>` : `<a class="prev" href="../">목차</a>`}
  ${next ? `<a class="next" href="../${next.slug}/">${inline(next.title)}</a>` : `<a class="next" href="../">목차</a>`}
</nav>`,
  }));
});

// ③ 기능별 소개 페이지 — 글은 pages/pages.js. 그림은 첫 화면이 쓰는 앱 화면(img/app/)을 그대로 쓴다.
// ★ 스토어 단추는 여기 한 곳. 주소·그림(사과·플레이 svg)을 바꿀 때는 첫 화면 index.html의 단추도 함께.
const STORES = `<div class="stores g-stores">
  <a class="store primary" href="https://apps.apple.com/app/id6810987473" target="_blank" rel="noopener">
    <svg viewBox="1 1.9 20.3 20.3" aria-hidden="true"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.6-1-2.6-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z"/></svg>
    App Store에서 받기
  </a>
  <a class="store primary" href="https://play.google.com/store/apps/details?id=com.indwell.app" target="_blank" rel="noopener">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/></svg>
    Google Play에서 받기
  </a>
</div>`;
const features = require('../pages/pages.js');
const plainText = (s) => plain(s);
// ★ img/app/의 그림을 바꾸면 아래 번호를 올릴 것(안 올리면 이미 본 사람에게는 옛 그림이 계속 보인다).
const SHOT_V = '3';
// 앱 화면 그림은 첫 화면과 같은 아이폰 테두리(.phone > .bezel, site.css)에 넣는다 — 테두리 모양은 그 한 곳에서만 정한다.
const shot = (name, alt, p) => `<figure class="phone g-shot"><div class="bezel"><picture><source type="image/avif" srcset="${p}img/app/${name}.avif?v=${SHOT_V}"><img src="${p}img/app/${name}.jpg?v=${SHOT_V}" alt="${attr(alt)}" loading="lazy" decoding="async"></picture></div></figure>`;
const block = (b, p) => {
  switch (b.type) {
    case 'h': return `<h2 class="g-h">${inline(b.text)}</h2>`;
    case 'p': return `<p class="g-p">${inline(b.text)}</p>`;
    case 'em': return `<p class="g-em">${inline(b.text)}</p>`;
    case 'shot': return shot(b.name, b.alt, p);
    // 여러 장을 한 줄로(넓은 화면은 나란히, 좁은 화면은 옆으로 넘겨 본다 — 모양은 site.css의 .g-shots)
    case 'shots': return `<div class="g-shots">\n${b.items.map(([name, alt]) => shot(name, alt, p)).join('\n')}\n</div>`;
    case 'faq': return `<h2 class="g-h">자주 묻는 질문</h2>\n<div class="faq">\n${b.items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}\n</div>`;
    case 'rel': return `<h2 class="g-h">함께 보기</h2>\n<ul class="g-toc">\n${b.items.map(([t, href]) => `<li><a href="${p}${href}">${esc(t)}</a></li>`).join('\n')}\n</ul>`;
    default: throw new Error('모르는 블록: ' + b.type);
  }
};
for (const f of features) {
  const url = `${SITE}${f.slug}/`;
  const faq = f.blocks.filter((b) => b.type === 'faq').flatMap((b) => b.items);
  fs.rmSync(path.join(root, f.slug), { recursive: true, force: true });
  write(`${f.slug}/index.html`, page({
    depth: 1, url, title: f.title, desc: f.desc,
    crumbs: [home2, [f.link, url]],
    // 화면의 질문·답과 글자까지 같은 꼬리표(같은 원문에서 함께 만든다)
    moreLd: faq.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [],
    // 첫 화면의 맨 위가 아니라, 이 페이지로 들어온 '더 알아보기' 줄(index.html의 id="more-<주소>")로 돌아간다
    top: (p) => `<a class="back" href="${p}#more-${f.slug}">첫 화면</a>`,
    main: (p) => `<article class="g-body g-page">
<h1 class="g-h">${inline(f.h1)}</h1>
${f.blocks.map((b) => block(b, p)).join('\n')}
${STORES}
</article>`,
  }));
}

// ④ sitemap.xml — 만든 페이지는 만든 날짜, 약관·처리방침은 시행일(바뀌면 아래 날짜를 고칠 것)
const today = new Date().toISOString().slice(0, 10);
const urls = [[SITE, today], ...features.map((f) => [`${SITE}${f.slug}/`, today]), [guideUrl, today], ...chapters.map((c) => [`${guideUrl}${c.slug}/`, today]), [SITE + 'terms/', '2026-11-22'], [SITE + 'privacy/', '2026-11-22']];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<!-- 이 파일은 tools/build-guide.js가 만든다. 직접 고치지 말 것 -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([loc, mod]) => `  <url><loc>${loc}</loc><lastmod>${mod}</lastmod></url>`).join('\n')}
</urlset>
`);

console.log(`블록 ${blocks.length}개 → 첫 화면 창, 설명서 페이지 ${chapters.length + 1}장, 소개 페이지 ${features.length}장, sitemap.xml ${urls.length}줄`);
