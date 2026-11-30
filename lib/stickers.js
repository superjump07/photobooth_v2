/* Every sticker below is an original vector drawing written by hand for this
 * project (simple shapes only) — no clip-art, characters, logos or emoji sets. */

// Each sticker: { id, name, ar (width / height), svg }

function svg(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 4}" height="${h * 4}">${body}</svg>`;
}

function def(id, name, w, h, body) {
  return { id, name, ar: w / h, svg: svg(w, h, body) };
}

const HEART = 'M50 88C20 66 6 48 6 30C6 16 17 6 30 6C39 6 46 11 50 18C54 11 61 6 70 6C83 6 94 16 94 30C94 48 80 66 50 88Z';

const sunRays = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  const c = Math.cos(a), s = Math.sin(a);
  return `<line x1="${(50 + 32 * c).toFixed(1)}" y1="${(50 + 32 * s).toFixed(1)}" x2="${(50 + 45 * c).toFixed(1)}" y2="${(50 + 45 * s).toFixed(1)}"/>`;
}).join('');

const petals = Array.from({ length: 6 }, (_, i) => `<ellipse cx="50" cy="26" rx="14" ry="22" fill="#ffafcc" stroke="#fff" stroke-width="3" transform="rotate(${i * 60} 50 50)"/>`).join('');

const rainbow = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93']
  .map((c, i) => {
    const r = 52 - i * 8;
    return `<path d="M${60 - r} 64A${r} ${r} 0 0 1 ${60 + r} 64" stroke="${c}" stroke-width="8.5" fill="none"/>`;
  })
  .join('');

const THAI_FONT = "Leelawadee UI, Tahoma, 'Noto Sans Thai', Thonburi, sans-serif";
const BOLD_FONT = "'Arial Black', Arial, Helvetica, sans-serif";

/* ---------------- Ghost carnival set (original drawings) ---------------- */
const GOLD = '#e8b84a';
const PLUM = '#2a1238';

// cute ghost body in a 100 x 100 box; dy shifts it down (to make room for hats)
function ghost(dy = 0, { eyes = true, mouth = 'smile' } = {}) {
  const body = `<path d="M50 6C26 6 12 24 12 48V92Q18.5 84 25 92Q31.5 100 38 92Q44 84 50 92Q56 100 62 92Q68.5 84 75 92Q81.5 100 88 92V48C88 24 74 6 50 6Z" fill="url(#gb)" stroke="#d9ccff" stroke-width="3" stroke-linejoin="round"/>`;
  const eye = eyes
    ? `<ellipse cx="38" cy="46" rx="5" ry="7" fill="${PLUM}"/><ellipse cx="62" cy="46" rx="5" ry="7" fill="${PLUM}"/><circle cx="39.5" cy="43" r="1.8" fill="#fff"/><circle cx="63.5" cy="43" r="1.8" fill="#fff"/>`
    : '';
  const mouths = {
    smile: `<path d="M42 58Q50 70 58 58Z" fill="#7a2b52"/>`,
    tongue: `<path d="M41 57Q50 72 59 57Z" fill="#7a2b52"/><path d="M46 63Q50 70 54 63Z" fill="#ff7aa8"/>`,
    o: `<ellipse cx="50" cy="62" rx="5" ry="6" fill="#7a2b52"/>`,
  };
  return `<defs><radialGradient id="gb" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e7ddff"/></radialGradient></defs>
<g transform="translate(0 ${dy})">${body}${eye}<ellipse cx="29" cy="57" rx="6" ry="3.5" fill="#ff9fc0" opacity=".75"/><ellipse cx="71" cy="57" rx="6" ry="3.5" fill="#ff9fc0" opacity=".75"/>${mouths[mouth]}`;
}
const endGhost = '</g>';

const topHat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<rect x="-20" y="-30" width="40" height="30" rx="4" fill="${PLUM}"/><rect x="-20" y="-9" width="40" height="7" fill="#8b1e3f"/>
<rect x="-4" y="-10" width="8" height="9" rx="1.5" fill="none" stroke="${GOLD}" stroke-width="2"/>
<ellipse cx="0" cy="0" rx="31" ry="6" fill="${PLUM}"/><ellipse cx="0" cy="-1" rx="31" ry="3" fill="#43205a"/>
<path d="M14 -10C22 -26 34 -30 38 -26C32 -24 24 -18 18 -8Z" fill="#b0306f"/></g>`;

const bowTie = (x, y, s = 1, c = '#c0223f') => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M0 0L-16 -9V9Z" fill="${c}" stroke="#7a1028" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M0 0L16 -9V9Z" fill="${c}" stroke="#7a1028" stroke-width="1.5" stroke-linejoin="round"/>
<rect x="-4" y="-5" width="8" height="10" rx="2.5" fill="#e0405c" stroke="#7a1028" stroke-width="1.5"/></g>`;

const maskShape = `<path d="M22 40Q36 31 50 42Q64 31 78 40Q81 55 65 57Q55 57 50 49Q45 57 35 57Q19 55 22 40Z" fill="#6a2c91" stroke="${GOLD}" stroke-width="2.5" stroke-linejoin="round"/>
<ellipse cx="38" cy="46" rx="6.5" ry="5" fill="${PLUM}"/><ellipse cx="62" cy="46" rx="6.5" ry="5" fill="${PLUM}"/>
<circle cx="50" cy="40" r="2.6" fill="${GOLD}"/><circle cx="27" cy="40" r="1.8" fill="${GOLD}"/><circle cx="73" cy="40" r="1.8" fill="${GOLD}"/>`;

const roseAt = (x, y, r = 8) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#c2185b"/>
<path d="M${-r * 0.5} 0A${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.4} ${r * 0.3}" fill="none" stroke="#7d0f3a" stroke-width="${r * 0.22}" stroke-linecap="round"/>
<circle r="${r * 0.22}" fill="#7d0f3a"/></g>`;

const GHOST_STICKERS = [
  def('ghost', 'ผีน้อย', 100, 100, `${ghost()}${endGhost}`),
  def('ghost-boo', 'ผีแลบลิ้น', 100, 100, `${ghost(0, { mouth: 'tongue' })}<path d="M13 60Q2 52 6 42" stroke="#d9ccff" stroke-width="3" fill="#fff"/><path d="M87 60Q98 52 94 42" stroke="#d9ccff" stroke-width="3" fill="#fff"/>${endGhost}`),
  def('ghost-hat', 'ผีหมวกทรงสูง', 100, 124, `${ghost(24)}${bowTie(50, 72)}${endGhost}${topHat(52, 34)}`),
  def('ghost-mask', 'ผีหน้ากาก', 100, 100, `${ghost(0, { eyes: false })}${maskShape}${endGhost}`),
  def('ghost-lady', 'ผีสาวกุหลาบ', 100, 112, `${ghost(12)}<path d="M33 37L30 33M38 36L37 31M62 36L63 31M67 37L70 33" stroke="${PLUM}" stroke-width="1.8" stroke-linecap="round"/>${endGhost}
<path d="M24 24Q50 6 76 24" stroke="#2e7d32" stroke-width="3" fill="none"/>${roseAt(30, 22, 8)}${roseAt(50, 14, 9)}${roseAt(70, 22, 8)}
<path d="M38 18l4 -4M60 14l4 4" stroke="#2e7d32" stroke-width="3" stroke-linecap="round"/>`),
  def('ghost-music', 'ผีนักดนตรี', 120, 100, `${ghost(0, { mouth: 'o' })}${endGhost}
<g fill="${GOLD}" stroke="#a8791c" stroke-width="1.5"><ellipse cx="99" cy="44" rx="6" ry="4.5" transform="rotate(-20 99 44)"/><ellipse cx="114" cy="38" rx="6" ry="4.5" transform="rotate(-20 114 38)"/></g>
<path d="M104 43V18L119 13V37" stroke="${GOLD}" stroke-width="3" fill="none"/><path d="M104 18L119 13" stroke="${GOLD}" stroke-width="5"/>`),
  def('tophat', 'หมวกทรงสูง', 100, 70, `${topHat(50, 56, 1.4)}`),
  def('mask', 'หน้ากาก', 100, 60, `<g transform="translate(0 -18)">${maskShape.replace(/fill="#2a1238"/g, 'fill="#ffffff00"')}</g><path d="M78 26q14 -14 20 -6q-10 2 -16 12z" fill="#b0306f"/>`),
  def('bowtie', 'โบว์ไท', 100, 50, `${bowTie(50, 25, 2.4)}`),
  def('rose', 'กุหลาบ', 100, 100, `<path d="M50 54C44 70 40 84 44 96" stroke="#2e7d32" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M45 76C30 70 24 76 22 82C34 86 42 82 45 76Z" fill="#43a047"/><path d="M47 68C60 60 70 64 74 70C62 76 52 74 47 68Z" fill="#43a047"/>
${roseAt(50, 36, 28)}<path d="M30 30Q50 6 70 30" fill="none" stroke="#e0407a" stroke-width="3" opacity=".6"/>`),
  def('moon', 'พระจันทร์', 100, 100, `<path d="M62 8A44 44 0 1 0 94 72A36 36 0 1 1 62 8Z" fill="#ffd36e" stroke="#e0a53a" stroke-width="3" stroke-linejoin="round"/>
<circle cx="38" cy="58" r="4" fill="#f0b94e"/><circle cx="30" cy="40" r="2.5" fill="#f0b94e"/>
<path d="M80 22C81 28 83 30 89 31C83 32 81 34 80 40C79 34 77 32 71 31C77 30 79 28 80 22Z" fill="#fff6c8"/>`),
  def('lantern', 'โคมไฟ', 80, 110, `<defs><radialGradient id="lg" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#fff3c4"/><stop offset=".6" stop-color="#ffc45a"/><stop offset="1" stop-color="#e08a1e"/></radialGradient></defs>
<path d="M40 2V12" stroke="${GOLD}" stroke-width="3"/><circle cx="40" cy="6" r="4" fill="none" stroke="${GOLD}" stroke-width="2.5"/>
<path d="M22 22H58L52 12H28Z" fill="${PLUM}" stroke="${GOLD}" stroke-width="2"/>
<path d="M22 22H58V88H22Z" fill="url(#lg)" stroke="${GOLD}" stroke-width="3"/><path d="M40 22V88M22 55H58" stroke="${GOLD}" stroke-width="1.5" opacity=".8"/>
<path d="M18 88H62L56 98H24Z" fill="${PLUM}" stroke="${GOLD}" stroke-width="2"/><path d="M40 98V108" stroke="${GOLD}" stroke-width="3"/>`),
  def('notes', 'โน้ตดนตรี', 100, 100, `<g fill="${GOLD}" stroke="#a8791c" stroke-width="2"><ellipse cx="28" cy="78" rx="13" ry="9.5" transform="rotate(-20 28 78)"/><ellipse cx="72" cy="66" rx="13" ry="9.5" transform="rotate(-20 72 66)"/></g>
<path d="M39 75V22L83 10V63" stroke="${GOLD}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M39 22L83 10V22L39 34Z" fill="${GOLD}"/>`),
  def('boo', 'BOO!', 120, 60, `<rect x="4" y="6" width="112" height="48" rx="24" fill="#6a2c91" stroke="${GOLD}" stroke-width="4"/><text x="60" y="41" text-anchor="middle" font-family="${BOLD_FONT}" font-weight="900" font-size="28" fill="#fff6d6">BOO!</text>`),
];

export const STICKERS = [
  ...GHOST_STICKERS,
  def('heart', 'หัวใจ', 100, 100, `<path d="${HEART}" fill="#ff4d6d" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><ellipse cx="30" cy="28" rx="9" ry="6" fill="#fff" opacity=".6" transform="rotate(-30 30 28)"/>`),
  def('star', 'ดาว', 100, 100, `<polygon points="50,5 61,38 96,38 68,59 79,93 50,72 21,93 32,59 4,38 39,38" fill="#ffd23f" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle cx="40" cy="50" r="4" fill="#5a3b00"/><circle cx="60" cy="50" r="4" fill="#5a3b00"/><path d="M43 60Q50 66 57 60" stroke="#5a3b00" stroke-width="3.5" fill="none" stroke-linecap="round"/>`),
  def('sparkle', 'วิบวับ', 100, 100, `<path d="M50 6C54 38 62 46 94 50C62 54 54 62 50 94C46 62 38 54 6 50C38 46 46 38 50 6Z" fill="#fff6a8" stroke="#ffb703" stroke-width="3"/><path d="M82 6C83 14 86 17 94 18C86 19 83 22 82 30C81 22 78 19 70 18C78 17 81 14 82 6Z" fill="#fff6a8" stroke="#ffb703" stroke-width="2"/>`),
  def('sun', 'พระอาทิตย์', 100, 100, `<g stroke="#ffa62b" stroke-width="7" stroke-linecap="round">${sunRays}</g><circle cx="50" cy="50" r="26" fill="#ffd23f" stroke="#ffa62b" stroke-width="3"/><circle cx="41" cy="46" r="3.5" fill="#5a3b00"/><circle cx="59" cy="46" r="3.5" fill="#5a3b00"/><path d="M41 56Q50 64 59 56" stroke="#5a3b00" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="35" cy="55" r="4" fill="#ff8fab" opacity=".7"/><circle cx="65" cy="55" r="4" fill="#ff8fab" opacity=".7"/>`),
  def('cloud', 'ก้อนเมฆ', 100, 100, `<path d="M28 78H74A17 17 0 0 0 76 44A24 24 0 0 0 30 40A19 19 0 0 0 28 78Z" fill="#fff" stroke="#8ecae6" stroke-width="4" stroke-linejoin="round"/><circle cx="44" cy="60" r="3" fill="#457b9d"/><circle cx="60" cy="60" r="3" fill="#457b9d"/><path d="M47 67Q52 71 57 67" stroke="#457b9d" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  def('crown', 'มงกุฎ', 100, 80, `<path d="M10 70V22L30 46L50 12L70 46L90 22V70Z" fill="#ffc300" stroke="#b8860b" stroke-width="4" stroke-linejoin="round"/><rect x="10" y="60" width="80" height="10" fill="#e09f00"/><circle cx="10" cy="22" r="5" fill="#ffe066" stroke="#b8860b" stroke-width="2"/><circle cx="50" cy="12" r="5" fill="#ffe066" stroke="#b8860b" stroke-width="2"/><circle cx="90" cy="22" r="5" fill="#ffe066" stroke="#b8860b" stroke-width="2"/><circle cx="50" cy="44" r="6" fill="#e63946"/><circle cx="28" cy="54" r="4.5" fill="#4cc9f0"/><circle cx="72" cy="54" r="4.5" fill="#4cc9f0"/>`),
  def('shades', 'แว่นดำ', 120, 50, `<path d="M4 14H116" stroke="#111" stroke-width="5" stroke-linecap="round"/><rect x="8" y="12" width="44" height="30" rx="12" fill="#111"/><rect x="68" y="12" width="44" height="30" rx="12" fill="#111"/><path d="M52 20Q60 15 68 20" stroke="#111" stroke-width="5" fill="none"/><path d="M16 21H30" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><path d="M76 21H90" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`),
  def('heartshades', 'แว่นหัวใจ', 120, 50, `<g transform="translate(6 3) scale(.48)"><path d="${HEART}" fill="#ff4d8d" stroke="#c2255c" stroke-width="8"/></g><g transform="translate(66 3) scale(.48)"><path d="${HEART}" fill="#ff4d8d" stroke="#c2255c" stroke-width="8"/></g><path d="M52 16Q60 10 68 16" stroke="#c2255c" stroke-width="4" fill="none"/><ellipse cx="20" cy="15" rx="5" ry="3" fill="#fff" opacity=".6"/><ellipse cx="80" cy="15" rx="5" ry="3" fill="#fff" opacity=".6"/>`),
  def('mustache', 'หนวด', 120, 50, `<path d="M60 18C50 8 36 6 26 14C18 20 10 22 2 16C6 34 24 44 42 38C50 35 56 30 60 26C64 30 70 35 78 38C96 44 114 34 118 16C110 22 102 20 94 14C84 6 70 8 60 18Z" fill="#5b3a29"/>`),
  def('catears', 'หูแมว', 140, 60, `<path d="M10 58L24 4L58 40Z" fill="#3d3d3d" stroke-linejoin="round"/><path d="M22 46L27 20L44 38Z" fill="#ffafcc"/><path d="M130 58L116 4L82 40Z" fill="#3d3d3d"/><path d="M118 46L113 20L96 38Z" fill="#ffafcc"/>`),
  def('bow', 'โบว์', 100, 60, `<path d="M50 30L10 6Q2 30 10 54Z" fill="#ff4d8d" stroke="#c2255c" stroke-width="3" stroke-linejoin="round"/><path d="M50 30L90 6Q98 30 90 54Z" fill="#ff4d8d" stroke="#c2255c" stroke-width="3" stroke-linejoin="round"/><rect x="40" y="20" width="20" height="20" rx="7" fill="#ff85a1" stroke="#c2255c" stroke-width="3"/>`),
  def('flower', 'ดอกไม้', 100, 100, `${petals}<circle cx="50" cy="50" r="13" fill="#ffd23f" stroke="#fff" stroke-width="3"/>`),
  def('rainbow', 'รุ้ง', 120, 72, `${rainbow}<g fill="#fff" stroke="#bde0fe" stroke-width="2"><circle cx="12" cy="64" r="8"/><circle cx="22" cy="66" r="7"/><circle cx="108" cy="64" r="8"/><circle cx="98" cy="66" r="7"/></g>`),
  def('bolt', 'สายฟ้า', 100, 100, `<polygon points="58,4 20,56 46,56 36,96 82,38 56,38 70,4" fill="#ffe14d" stroke="#f08c00" stroke-width="4" stroke-linejoin="round"/>`),
  def('smile', 'ยิ้ม', 100, 100, `<circle cx="50" cy="50" r="44" fill="#ffd23f" stroke="#f4a100" stroke-width="4"/><ellipse cx="36" cy="40" rx="5" ry="8" fill="#3b2a00"/><ellipse cx="64" cy="40" rx="5" ry="8" fill="#3b2a00"/><path d="M28 58Q50 82 72 58" stroke="#3b2a00" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="26" cy="58" r="6" fill="#ff8fab" opacity=".6"/><circle cx="74" cy="58" r="6" fill="#ff8fab" opacity=".6"/>`),
  def('wow', 'WOW', 120, 90, `<path d="M60 8C90 8 114 24 114 42C114 60 90 74 60 74C54 74 48 73 43 72L22 86L28 66C14 59 6 51 6 42C6 24 30 8 60 8Z" fill="#fff" stroke="#222" stroke-width="4" stroke-linejoin="round"/><text x="60" y="52" text-anchor="middle" font-family="${BOLD_FONT}" font-weight="900" font-size="30" fill="#ff4d6d">WOW!</text>`),
  def('cute', 'น่ารัก', 120, 90, `<path d="M60 8C90 8 114 24 114 42C114 60 90 74 60 74C54 74 48 73 43 72L22 86L28 66C14 59 6 51 6 42C6 24 30 8 60 8Z" fill="#fff0f6" stroke="#e64980" stroke-width="4" stroke-linejoin="round"/><text x="60" y="53" text-anchor="middle" font-family="${THAI_FONT}" font-weight="700" font-size="28" fill="#e64980">น่ารัก</text>`),
  def('love', 'LOVE', 120, 60, `<rect x="4" y="6" width="112" height="48" rx="24" fill="#ff85a1" stroke="#fff" stroke-width="4"/><text x="60" y="41" text-anchor="middle" font-family="${BOLD_FONT}" font-weight="900" font-size="28" fill="#fff">LOVE</text>`),
  def('besties', 'BFF', 120, 60, `<rect x="4" y="6" width="112" height="48" rx="10" fill="#4dabf7" stroke="#fff" stroke-width="4" transform="rotate(-4 60 30)"/><text x="60" y="41" text-anchor="middle" font-family="${BOLD_FONT}" font-weight="900" font-size="28" fill="#fff" transform="rotate(-4 60 30)">BFF</text>`),
];

export function stickerSrc(s) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg);
}
