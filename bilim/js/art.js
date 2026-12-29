/* Bilim art: icons, tiles, the Samarkand skyline and Madina. All original SVG, no pictures to load. */
(() => {
const B = window.B = window.B || {};
const P = {
  home: 'M4 11.2 12 4.500l8 6.700V19a1.500 1.500 0 0 1-1.500 1.500H15v-5.200a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5.200H5.500A1.500 1.500 0 0 1 4 19z',
  talk: 'M20.500 11.600c0 4-3.800 7.100-8.500 7.100-1 0-2-.15-2.900-.4L4.600 20l1.200-3.600c-1.400-1.200-2.300-2.900-2.300-4.800 0-4 3.800-7.100 8.500-7.100s8.500 3.100 8.500 7.100z',
  math: 'M18 5H6.500l6 7-6 7H18', chart: 'M5 19.500V12M12 19.500v-15M19 19.500V9',
  mic: 'M12 3.500a3 3 0 0 1 3 3V12a3 3 0 0 1-6 0V6.500a3 3 0 0 1 3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v2.800',
  pause: 'M8.500 5.500v13M15.500 5.500v13', play: 'M8 5.200v13.600L19 12z', stop: 'M7 7h10v10H7z',
  x: 'M6 6l12 12M18 6 6 18', cc: 'M4 6.500h16v11H4zM7.500 11h4M7.500 14h6M14.500 11h2',
  back: 'M14.500 5.500 8 12l6.500 6.500', next: 'M9.500 5.500 16 12l-6.500 6.500', up: 'M6 14.500l6-6 6 6', down: 'M6 9.500l6 6 6-6',
  check: 'M5 12.800 9.800 17.500 19 7.500',
  book: 'M12 6.500C10 5 7 4.700 4 5v13.500c3-.3 6 0 8 1.500 2-1.500 5-1.800 8-1.500V5c-3-.3-6 0-8 1.500zM12 6.500V20',
  ear: 'M5 13.500V12a7 7 0 0 1 14 0v1.500M5 13.500h2.500V19H6a1 1 0 0 1-1-1zM19 13.500h-2.500V19H18a1 1 0 0 0 1-1z',
  sound: 'M4.500 9.500v5h3.200l4.300 3.700V5.800L7.700 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M17.800 6.500a8 8 0 0 1 0 11',
  slow: 'M4 15.500h13a3 3 0 1 0-2.900-3.800M4 15.500a5.500 5.500 0 0 1 10.600-2M8 15.500v3M14.500 15.500v3',
  flag: 'M6 20.500V4.500h10.500l-2 4 2 4H6', plus: 'M12 5.500v13M5.500 12h13', minus: 'M5.500 12h13',
  fire: 'M12 3.500c.6 3.200 4.900 5 4.900 9.700A4.900 4.900 0 0 1 12 18.500a4.900 4.900 0 0 1-4.900-5.100c0-2 1-3.200 2-4.200.3 1.500 1 2.200 1.800 2.500C10.600 8.700 10.500 6 12 3.500z',
  bulb: 'M9.500 17.500h5M10.200 20h3.600M12 4a5.800 5.800 0 0 0-3.300 10.500c.5.400.8 1 .8 1.600V17h5v-.9c0-.6.300-1.200.8-1.600A5.800 5.800 0 0 0 12 4z',
  pen: 'M4.500 19.500l1-4L16 5a1.800 1.800 0 0 1 2.500 0l.5.500a1.800 1.800 0 0 1 0 2.500L8.500 18.500zM14 7l3 3',
  cards: 'M8 4.500h9.500A1.500 1.500 0 0 1 19 6v11M6 7.500h8.500A1.500 1.500 0 0 1 16 9v9a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 18V9A1.500 1.500 0 0 1 6 7.500zM8 12h4.500M8 15h3',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 1.800',
  gear: 'M4 7.500h9M17 7.500h3M4 16.500h3M11 16.500h9M15 5.500v4M9 14.500v4',
  search: 'M11 4.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM16 16l4 4',
  star: 'M12 4.200l2.300 4.800 5.200.7-3.800 3.600.9 5.200L12 16l-4.600 2.500.9-5.200L4.500 9.700l5.200-.7z',
  save: 'M12 4v10.500M7.500 10.500 12 15l4.500-4.500M5 19.500h14', undo: 'M8.500 5 4.500 9l4 4M4.500 9H14a5 5 0 0 1 0 10h-4', grid: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
  key: 'M14.500 4.500a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 13l-6.500 6.500M7 17l2 2M15.500 8.500h.01',
  list: 'M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01',
  help: 'M9 9.200a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.100-1.500 2.200M12 17.500h.01M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17z',
  bag: 'M4.500 8.500h15V18a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 18zM9 8.500V6a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 6v2.500M4.500 13h15',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400',
  cap: 'M12 5 2.500 9.500 12 14l9.500-4.500zM6.500 11.500V16c1.500 1.500 3.400 2.200 5.500 2.200s4-.7 5.500-2.200v-4.500M21.500 9.500V15',
  globe: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM3.500 12h17M12 3.500c2.300 2.300 3.400 5.100 3.400 8.500s-1.100 6.200-3.400 8.500c-2.300-2.300-3.400-5.100-3.400-8.500S9.700 5.800 12 3.500z',
  keyb: 'M3.500 6.500h17v11h-17zM7 10h.01M10.500 10h.01M14 10h.01M17.500 10h.01M8 14h8',
  dots: 'M6 12h.01M12 12h.01M18 12h.01', swap: 'M7 4.500v14M7 18.500l-3-3M7 18.500l3-3M17 19.500v-14M17 5.500l-3 3M17 5.500l3 3'
};
B.I = (n, s = 24, w = 1.9) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.dots}"/></svg>`;

const f1 = v => v.toFixed(1);
const star8 = B.star8 = (cx, cy, r, k = .72) => { let d = ''; for (let i = 0; i < 16; i++) { const a = Math.PI / 8 * i - Math.PI / 2, q = i % 2 ? r * k : r; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1) } return d + 'Z' };
const arch = B.arch = (x, y, w, h) => `M${x} ${y}V${y - h * .58}C${x} ${y - h * .82} ${x + w * .3} ${y - h * .9} ${x + w / 2} ${y - h}C${x + w * .7} ${y - h * .9} ${x + w} ${y - h * .82} ${x + w} ${y - h * .58}V${y}Z`;

/* ---------- skyline ---------- */
const dome = (cx, y, w, h, n = 13) => { const X = k => [cx + k * w / 2, cx + k * w * .64, cx + k * w * .26], hue = i => { const t = i / (n - 1); return t < .3 ? ['#4fd6d2', '#35c5c6'][i % 2] : t < .62 ? ['#22b3b8', '#16a2ab'][i % 2] : ['#0f8794', '#0b7383'][i % 2] }; let o = ''; for (let i = 0; i < n; i++) { const a = X(-1 + 2 * i / n), b = X(-1 + 2 * (i + 1) / n); o += `<path fill="${hue(i)}" d="M${f1(a[0])} ${y}C${f1(a[1])} ${y - h * .5} ${f1(a[2])} ${y - h * .86} ${cx} ${y - h}C${f1(b[2])} ${y - h * .86} ${f1(b[1])} ${y - h * .5} ${f1(b[0])} ${y}Z"/>` } return o + `<path d="M${cx} ${y - h + 2}v-30" stroke="#ffcf66" stroke-width="3"/><circle cx="${cx}" cy="${y - h - 8}" r="6" fill="#ffcf66"/><circle cx="${cx}" cy="${y - h - 20}" r="3.600" fill="#ffcf66"/>` };
const drum = (cx, y, w, h) => { let o = `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" fill="#1d49b8"/><rect x="${cx}" y="${y}" width="${w / 2}" height="${h}" fill="#12266d" opacity=".35"/><path d="M${cx - w / 2} ${y + 3}h${w}M${cx - w / 2} ${y + h - 3}h${w}" stroke="#f7e2b8" stroke-width="4"/>`; for (let x = cx - w / 2 + 11; x < cx + w / 2 - 6; x += 18) o += `<path fill="#fff" opacity=".9" d="${star8(x + 3, y + h / 2, 7.500, .6)}"/>`; return o };
const minaret = (id, x, y, w, h) => { let o = `<defs><clipPath id="${id}mn${x}"><path d="M${x} ${y}l${w * .12} ${-h}h${w * .76}l${w * .12} ${h}z"/></clipPath></defs><g clip-path="url(#${id}mn${x})"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#efc88d"/>`; for (let i = -2; i < h / 20 + 2; i++) o += `<path d="M${x - 4} ${y - i * 20}l${w + 8} -${w + 8}M${x - 4} ${y - i * 20 - w}l${w + 8} ${w + 8}" stroke="${i % 2 ? '#1d49b8' : '#12a7ab'}" stroke-width="4.500" fill="none"/>`; return o + `<rect x="${x + w * .58}" y="${y - h}" width="${w * .5}" height="${h}" fill="#6d3f2a" opacity=".28"/></g><path fill="#f7dcae" d="M${x - 4} ${y - h}h${w + 8}l4 -13h-${w + 16}z"/><rect x="${x + 2}" y="${y - h - 38}" width="${w - 4}" height="26" fill="#12266d"/><path stroke="#f7dcae" stroke-width="4" d="M${x + 4} ${y - h - 38}v26M${x + w / 2} ${y - h - 38}v26M${x + w - 4} ${y - h - 38}v26"/><path fill="#22b3b8" d="M${x - 1} ${y - h - 38}c0 -16 ${w * .3} -22 ${w / 2 + 1} -32c${w * .2} 10 ${w / 2 + 1} 16 ${w / 2 + 1} 32z"/>` };
const pish = (id, x, y, w, h) => { let t = ''; const n = Math.round((h - 20) / 15); for (let i = 0; i <= n; i++) t += `<path fill="${i % 2 ? '#fff' : '#ffcf66'}" d="${star8(x + 9, y - 12 - i * (h - 20) / n, 5.500, .55)}"/><path fill="${i % 2 ? '#fff' : '#ffcf66'}" d="${star8(x + w - 9, y - 12 - i * (h - 20) / n, 5.500, .55)}"/>`; for (let i = 1; i < 8; i++) t += `<path fill="${i % 2 ? '#fff' : '#ffcf66'}" d="${star8(x + 9 + i * (w - 18) / 8, y - h + 9, 5.500, .55)}"/>`;
  return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#1d49b8"/>${t}<rect x="${x + 18}" y="${y - h + 18}" width="${w - 36}" height="${h - 18}" fill="#f3cf97"/><path fill="#12a7ab" d="M${x + 24} ${y - h + 24}h${w - 48}v70h-${w - 48}z"/><path fill="none" stroke="#fff" stroke-width="2.500" opacity=".85" d="M${x + 30} ${y - h + 34}c18 4 14 26 34 22M${x + w - 30} ${y - h + 34}c-18 4 -14 26 -34 22"/><circle cx="${x + 41}" cy="${y - h + 41}" r="5" fill="#ffcf66"/><circle cx="${x + w - 41}" cy="${y - h + 41}" r="5" fill="#ffcf66"/><path fill="#f7e2b8" d="${arch(x + 28, y, w - 56, h - 30)}"/><path fill="url(#${id}ni)" d="${arch(x + 35, y, w - 70, h - 42)}"/><path fill="#fff" opacity=".13" d="M${x + w / 2} ${y - h + 42}C${x + w * .3} ${y - h * .72} ${x + 35} ${y - h * .6} ${x + 35} ${y - h * .5}V${y}h22V${y - h * .5}z"/><path fill="#0d1c55" d="${arch(x + w / 2 - 15, y, 30, 62)}"/>` };
const hall = (cx, y, w) => `<rect x="${cx - w / 2}" y="${y - 80}" width="${w}" height="80" fill="#efc88d"/><rect x="${cx}" y="${y - 80}" width="${w / 2}" height="80" fill="#a86a45" opacity=".3"/><path fill="#1d49b8" d="${Array.from({ length: Math.floor((w - 24) / 44) }, (_, i) => arch(cx - w / 2 + 16 + i * 44, y, 34, 62)).join('')}"/>`;

/* sky by the hour: morning, day, evening, night */
const SKY = { m: ['#6fa8e8', '#a9cdf2', '#ffd6b8', '#fff0cf'], d: ['#2f74d8', '#5fa0ea', '#a8d4f5', '#eaf6fb'], e: ['#152a78', '#3f63bd', '#e9a59a', '#ffd9a0'], n: ['#070f33', '#12246a', '#2b4796', '#6d7fc4'] };
B.part = () => { const h = new Date().getHours(); return h < 5 ? 'n' : h < 11 ? 'm' : h < 17 ? 'd' : h < 22 ? 'e' : 'n' };
B.skyline = (id = 'sk', part = B.part(), wide = false) => {
  const c = SKY[part], W = wide ? 1400 : 440, H = 432, dark = part === 'e' || part === 'n';
  const rnd = B.rng ? B.rng('stars') : Math.random, st = dark ? Array.from({ length: wide ? 46 : 18 }, () => `<circle cx="${f1(rnd() * W)}" cy="${f1(20 + rnd() * 200)}" r="${f1(.9 + rnd() * 1.500)}" fill="#fff" opacity="${f1(.5 + rnd() * .5)}"/>`).join('') : '';
  const sun = part === 'n' ? `<circle cx="${wide ? 408 : 74}" cy="150" r="24" fill="#f4eccf"/><circle cx="${wide ? 420 : 86}" cy="143" r="21" fill="${c[1]}"/>` : `<circle cx="${wide ? 412 : 60}" cy="${part === 'd' ? 150 : 232}" r="25" fill="#fff0cc"/><circle cx="${wide ? 412 : 60}" cy="${part === 'd' ? 150 : 232}" r="42" fill="#fff0cc" opacity=".22"/>`;
  const far = x => `<g fill="#8d6fa8" opacity=".5"><path d="M${x} 350c40-30 70-34 110-20s70-24 120-14 90 24 210 0v90H${x}z"/></g><g fill="#6d5a9e" opacity=".5"><path d="M${x + 96} 392v-58c0-22 14-34 26-42 12 8 26 20 26 42v58zM${x + 12} 392V296h12v96zM${x + 184} 392v-108h9v108z"/></g>`;
  const a = x => `${dome(x + 318, 292, 184, 156)}${drum(x + 318, 290, 164, 40)}${hall(x + 318, 408, 192)}${minaret(id, x + 404, 410, 30, 236)}${pish(id, x + 76, 412, 150, 170)}${minaret(id, x + 34, 412, 26, 190)}`;
  const b = x => `${dome(x + 96, 318, 112, 96, 11)}${drum(x + 96, 316, 100, 30)}${hall(x + 96, 410, 140)}${pish(id, x + 176, 412, 190, 214)}${dome(x + 446, 318, 112, 96, 11)}${drum(x + 446, 316, 100, 30)}${hall(x + 446, 410, 140)}${minaret(id, x + 146, 412, 26, 232)}${minaret(id, x + 372, 412, 26, 232)}`;
  const low = `${dome(96, 356, 84, 66, 11)}${drum(96, 354, 74, 22)}${hall(96, 410, 112)}${dome(262, 356, 84, 66, 11)}${drum(262, 354, 74, 22)}${hall(262, 410, 112)}${minaret(id, 179, 412, 20, 128)}${minaret(id, 348, 412, 22, 140)}`;
  return `<svg class="sky" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset=".72" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient><linearGradient id="${id}ni" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f62d0"/><stop offset="1" stop-color="#132a7c"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id}g)"/>${st}${sun}${wide ? far(0) + far(420) + far(860) + low + a(404) + b(850) : far(0) + a(0)}${wide ? minaret(id, 1384, 412, 26, 190) : ''}<rect y="404" width="${W}" height="30" fill="#f5d6a4"/>${part === 'n' ? `<rect width="${W}" height="${H}" fill="#070f33" opacity=".34"/>` : ''}</svg>`;
};

/* ---------- ornaments ---------- */
B.pat = (id, c1, c2, s = 54) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><path fill="${c1}" d="${star8(s / 2, s / 2, s * .4, .68)}"/><path fill="${c2}" d="${star8(0, 0, s * .2, .5)}${star8(s, 0, s * .2, .5)}${star8(0, s, s * .2, .5)}${star8(s, s, s * .2, .5)}"/></pattern>`;
let pn = 0;
B.tiles = (w, h, c1 = '#2f5bd0', c2 = '#12a7ab', s = 62) => { const id = 'tp' + pn++; return `<svg class="pt" width="${w}" height="${h}" aria-hidden="true"><defs>${B.pat(id, c1, c2, s)}</defs><rect width="${w}" height="${h}" fill="url(#${id})"/></svg>` };
B.band = () => { const id = 'bn' + pn++; return `<svg class="bandsvg" width="100%" height="16" aria-hidden="true"><defs><pattern id="${id}" width="40" height="16" patternUnits="userSpaceOnUse"><path fill="#fff" d="${star8(10, 8, 6.500, .5)}"/><path fill="#ffb52e" d="${star8(30, 8, 6.500, .5)}"/></pattern></defs><rect width="100%" height="16" fill="#1c3fa8"/><rect width="100%" height="16" fill="url(#${id})"/></svg>` };
B.nich = (ic, c, w = 50) => { const h = w * 1.28; return `<span class="nich" style="width:${w}px;height:${h}px"><svg width="${w}" height="${h}" viewBox="0 0 50 64" aria-hidden="true"><path fill="${c}" d="${arch(0, 64, 50, 64)}"/></svg>${typeof ic === 'string' && P[ic] ? B.I(ic, w * .52, 2.1) : `<i class="em">${ic}</i>`}</span>` };
B.stars = (n, k, off = 'rgba(255,255,255,.28)') => `<span class="stz">${Array.from({ length: n }, (_, i) => `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="${star8(10, 10, 9.500, .7)}" fill="${i < k ? '#ffb52e' : off}"/></svg>`).join('')}</span>`;
B.snum = (n, c = 'var(--co)') => `<b class="sn"><svg viewBox="0 0 42 42" aria-hidden="true"><path fill="${c}" d="${star8(21, 21, 20.500, .78)}"/></svg><i>${n}</i></b>`;
/* mosaic: every finished step adds a tile */
B.mosaic = (done, total, cols = 12) => {
  const s = 28, rows = Math.ceil(total / cols), C1 = ['#1c3fa8', '#12a7ab', '#d4202f', '#ffb52e', '#12266d', '#2f5bd0'];
  let o = ''; for (let i = 0; i < total; i++) { const x = i % cols * s, y = Math.floor(i / cols) * s, on = i < done, m = Math.min(i % cols, cols - 1 - i % cols) + Math.min(Math.floor(i / cols), rows - 1 - Math.floor(i / cols)) * 2; o += `<g transform="translate(${x} ${y})"><rect x="1" y="1" width="${s - 2}" height="${s - 2}" rx="4" fill="${on ? C1[m % 6] : 'var(--fill)'}"/>${on ? `<path fill="${['#fff', '#ffe2a6', '#fff', '#12266d', '#4fd6d2', '#fff'][m % 6]}" d="${star8(s / 2, s / 2, m % 2 ? 9 : 7.500, m % 2 ? .5 : .68)}"/>` : ''}</g>` }
  return `<svg class="mos" viewBox="0 0 ${cols * s} ${rows * s}" role="img" aria-label="Мозаика: ${done} из ${total}">${o}</svg>`;
};

/* ---------- Madina ---------- */
const MOUTH = [
  `<path d="M172 259c8 5 18 4 28 3 10 1 20 2 28-3-4 15-15 22-28 22s-24-7-28-22z" fill="#cf5048"/><path d="M172 259c8 5 18 4 28 3 10 1 20 2 28-3-6 9-17 11-28 11s-22-2-28-11z" fill="#a83730"/>`,
  `<path d="M178 262c7 0 14-3 22-1 8-2 15 1 22 1-3 14-12 21-22 21s-19-7-22-21z" fill="#c4473f"/><path d="M183 265c11 2 23 2 34 0-2 9-9 13-17 13s-15-4-17-13z" fill="#6d1f22"/><path d="M185 265.500c10 1.500 20 1.500 30 0l-2 4.500c-8 1.500-18 1.500-26 0z" fill="#fff"/>`,
  `<path d="M177 260c8 0 15-3 23-1 8-2 15 1 23 1-1 20-12 30-23 30s-22-10-23-30z" fill="#c4473f"/><path d="M182 264c12 2 24 2 36 0-1 14-9 21-18 21s-17-7-18-21z" fill="#6d1f22"/><path d="M184 264.500c11 1.500 21 1.500 32 0l-2 6c-9 1.500-19 1.500-28 0z" fill="#fff"/><path d="M190 281c6-5 14-5 20 0-3 3-6 4-10 4s-7-1-10-4z" fill="#d9625c"/>`];
B.madina = (o = {}) => {
  const id = o.id || 'm' + pn++, d = o.dress || ['#0f7f8c', '#f4f1e8', '#e2483d', '#f0b429', '#123a7a'], ik = [];
  for (let x = 0; x < 9; x++) for (let y = 0; y < 4; y++) { const cx = 30 + x * 43, cy = 372 + y * 62 + (x % 2 ? 31 : 0), a = x % 2 ? d[1] : d[2], b = x % 2 ? d[4] : d[3]; ik.push(`<path fill="${a}" d="M${cx} ${cy - 30}l4 7 3-3 4 9 3-3 5 20-5 20-3-3-4 9-3-3-4 7-4-7-3 3-4-9-3 3-5-20 5-20 3 3 4-9 3 3z"/><path fill="${b}" d="M${cx} ${cy - 15}l3 5 2-2 4 12-4 12-2-2-3 5-3-5-2 2-4-12 4-12 2 2z"/>`) }
  return `<svg class="mad" ${o.at || ''} viewBox="${o.vb || '0 0 400 480'}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Мадина"><defs>
  <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a3527"/><stop offset=".5" stop-color="#341d19"/><stop offset="1" stop-color="#1f1112"/></linearGradient>
  <linearGradient id="${id}f" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fbd6b6"/><stop offset=".55" stop-color="#f3bf99"/><stop offset="1" stop-color="#e2a27c"/></linearGradient>
  <linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf8d68"/><stop offset=".6" stop-color="#eeb591"/></linearGradient>
  <clipPath id="${id}c"><path d="M30 480c2-52 14-84 52-98 26-9 50-14 70-24 12 26 28 38 48 38s36-12 48-38c20 10 44 15 70 24 38 14 50 46 52 98z"/></clipPath>
  <clipPath id="${id}k"><path d="M140 176c0 62 20 114 60 126 40-12 60-64 60-126 0-52-24-84-60-84s-60 32-60 84z"/></clipPath></defs>
  <path fill="url(#${id}h)" d="M200 46c-62 0-96 44-96 108 0 40 6 66-4 104-8 32-22 52-14 84 5 20 22 34 46 38l136 0c24-4 41-18 46-38 8-32-6-52-14-84-10-38-4-64-4-104 0-64-34-108-96-108z"/>
  <path fill="url(#${id}n)" d="M168 262h64v84c0 26-14 52-32 52s-32-26-32-52z"/><path fill="#b9734f" opacity=".45" d="M168 284c10 16 20 22 32 22s22-6 32-22v22c-8 12-20 20-32 20s-24-8-32-20z"/>
  <path fill="#eeb591" d="M138 352c20-10 104-10 124 0l-8 56H146z"/><g clip-path="url(#${id}c)"><path fill="${d[0]}" d="M0 340h400v150H0z"/>${ik.join('')}<path d="M240 340h180v150H270c14-50 6-96-30-150z" fill="#0b1c3a" opacity=".2"/><path d="M148 352c8 36 28 56 52 56s44-20 52-56" fill="none" stroke="${d[3]}" stroke-width="9"/><path d="M148 352c8 36 28 56 52 56s44-20 52-56" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 7"/></g>
  <path fill="#eeb08c" d="M141 192c-10-6-16 2-13 16 3 13 9 20 17 18zM259 192c10-6 16 2 13 16-3 13-9 20-17 18z"/>
  <path fill="url(#${id}f)" d="M140 176c0 62 20 114 60 126 40-12 60-64 60-126 0-52-24-84-60-84s-60 32-60 84z"/>
  <g clip-path="url(#${id}k)"><path d="M236 90c14 60 10 150-34 214h70V90z" fill="#c97f5b" opacity=".22"/><ellipse cx="163" cy="236" rx="17" ry="11" fill="#ec7f6c" opacity=".3"/><ellipse cx="238" cy="236" rx="16" ry="11" fill="#dd6a58" opacity=".28"/></g>
  <g class="brow" fill="none" stroke="#3a211b" stroke-linecap="round"><path stroke-width="5" d="M156 182c8-7 20-8 30-3"/><path stroke-width="5" d="M214 179c10-5 22-4 30 3"/></g>
  <g class="eyes"><path fill="#fff" d="M157 205c7-10 23-12 32 1-8 7-23 8-32-1zM211 206c9-13 25-11 32-1-9 9-24 8-32 1z"/><circle cx="173.500" cy="203.500" r="7.800" fill="#5a3420"/><circle cx="226.500" cy="203.500" r="7.800" fill="#5a3420"/><circle cx="173.500" cy="203.500" r="3.800" fill="#160b08"/><circle cx="226.500" cy="203.500" r="3.800" fill="#160b08"/><circle cx="171" cy="200.500" r="2.300" fill="#fff"/><circle cx="224" cy="200.500" r="2.300" fill="#fff"/><path d="M154 206c7-13 25-17 36-1M210 205c11-16 29-12 36 1" fill="none" stroke="#26130f" stroke-width="4" stroke-linecap="round"/><path d="M155 205l-5-4M245 205l5-4" stroke="#26130f" stroke-width="3" stroke-linecap="round"/></g>
  <g class="lids"><path fill="#eebb95" d="M152 208c4-16 32-18 40-1-10 8-30 8-40 1zM208 207c8-17 36-15 40 1-10 7-30 7-40-1z"/><path d="M155 208c10 6 24 6 34 0M211 208c10 6 24 6 34 0" fill="none" stroke="#26130f" stroke-width="4" stroke-linecap="round"/></g>
  <path d="M203 208c1 13 7 22 5 28-2 5-12 5-16 1" fill="none" stroke="#c17a55" stroke-width="3.400" stroke-linecap="round"/>
  <g class="mth">${MOUTH.map((m, i) => `<g class="m${i}">${m}</g>`).join('')}</g>
  <path fill="url(#${id}h)" d="M212 74c-52-14-92 24-92 88 0 22 4 40 12 52 6-46 22-84 86-116 26 22 42 60 48 116 9-12 14-30 14-52 0-52-26-84-68-88z"/>
  <path d="M206 84c-38 14-62 44-70 84M190 82c-28 8-50 30-58 62" fill="none" stroke="#8a5a40" stroke-width="3" opacity=".55" stroke-linecap="round"/>
  <g fill="#f3bd45"><circle cx="136" cy="230" r="4.500"/><path d="M136 236l7 13-7 9-7-9z"/><circle cx="264" cy="230" r="4.500"/><path d="M264 236l7 13-7 9-7-9z"/></g></svg>`;
};
/* Madina in a pointed arch on tiles */
B.archMadina = (id = 'am') => `<svg class="amad" viewBox="0 0 440 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${B.pat(id + 't', '#1b3a96', '#17429f', 74)}<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1fb3b8"/><stop offset="1" stop-color="#a5e6df"/></linearGradient><clipPath id="${id}c"><path d="${arch(74, 560, 292, 498)}"/></clipPath></defs><rect x="-500" y="-300" width="1440" height="900" fill="url(#${id}t)"/><path fill="#ffb52e" d="${arch(56, 560, 328, 520)}"/><path fill="#fff" d="${arch(61, 560, 318, 514)}"/><path fill="#1c3fa8" d="${arch(66, 560, 308, 507)}"/><path fill="url(#${id}s)" d="${arch(74, 560, 292, 498)}"/><g clip-path="url(#${id}c)"><path fill="#fff" opacity=".2" d="${star8(220, 250, 180, .72)}"/>${B.madina({ id: id + 'm', at: 'x="52" y="150" width="336" height="410"' })}</g></svg>`;
B.logo = (s = 40) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#1c3fa8"/><path fill="#12a7ab" d="M14 40C10 26 24 19 32 9c8 10 22 17 18 31z"/><path fill="#4fd6d2" d="M14 40C10 26 24 19 32 9c-4 10-9 17-8 31z"/><path fill="#ffb52e" d="M32 10V4h1v6z"/><rect x="13" y="40" width="38" height="6" fill="#ffb52e"/><path fill="#fff" d="${arch(18, 58, 12, 12)}${arch(34, 58, 12, 12)}"/><rect x="13" y="46" width="38" height="12" fill="#f7e2b8"/><path fill="#12266d" d="${arch(17, 58, 8, 10)}${arch(28, 58, 8, 10)}${arch(39, 58, 8, 10)}"/></svg>`;
})();
