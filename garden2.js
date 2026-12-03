/* =====================================================================
   Sakura & Jade – Zen-Garten 2.0
   • Haustiere als eigene SVG-Zeichnungen mit Mini-Animationen (statt Emojis)
     – jede Art sieht in jeder Stufe anders aus (Ei → Baby → Jungtier → Erwachsen → Meister)
   • Lebendige Szene: Himmel je Tageszeit, Haustier spaziert über den Steinweg, Tiere bewegen sich
   • Viel größerer Shop: Gemüse, Bäume, Deko, Gartenbewohner, Leckerli (mit Lieblingsessen),
     Kleidung (Kopf / Gesicht / Hals), Gartenstile
   • Gegenstände verschieben / tauschen
   Komplett offline.
   ===================================================================== */

/* =====================  PALETTEN  ===================== */
const PET_PAL = {
  dragon: { main: '#5DBB8A', light: '#F4E8BE', dark: '#2B5E45', wing: '#A6E3C2', horn: '#E9B83E', mane: '#E0533D', egg: '#DDF3E6', spot: '#5DBB8A' },
  dragonGold: { main: '#F2B33D', light: '#FFF1C9', dark: '#7A5212', wing: '#FFD98A', horn: '#FFF6D8', mane: '#F07A2E', egg: '#FFF1C9', spot: '#F2B33D' },
  koi: { main: '#FFF8F0', light: '#FFFFFF', dark: '#4B3A33', patch: '#F28C3B', patch2: '#2F2B2B', fin: '#FFD3B0', egg: '#FFE7D3', spot: '#F28C3B' },
  panda: { main: '#FFFFFF', light: '#FFFFFF', dark: '#2B2B2B', black: '#2E2E33', egg: '#F1F1F1', spot: '#2E2E33' },
  fox: { main: '#F0893E', light: '#FFF4E4', dark: '#6B3A1E', tip: '#3A2A22', egg: '#FFE2C7', spot: '#F0893E' },
  cat: { main: '#FFFDF8', light: '#FFFFFF', dark: '#5A4A42', patch: '#F2A14B', patch2: '#3F3F3F', ear: '#F7B8C8', egg: '#FFF4E6', spot: '#F2A14B' },
  bunny: { main: '#FFFFFF', light: '#FFFFFF', dark: '#6B5A63', ear: '#F7B8CB', egg: '#F7EEF4', spot: '#F7B8CB' }
};
const PET_FAV = { dragon: 'jiaozi', koi: 'peachT', panda: 'dango', fox: 'ramen', cat: 'onigiri', bunny: 'mooncake' };

/* =====================  GESICHT  ===================== */
// Zwei Augenzustände werden immer gezeichnet: offen (.eo) und Freude-Bögen (.ej). CSS schaltet um.
function petFace(hx, hy, hr, P, mood, opt = {}) {
  const ex = hr * .38, ey = hy + hr * .08, er = hr * (opt.big ? .19 : .16), dk = P.dark, single = opt.single;
  const xs = single ? [hx + hr * .45] : [hx - ex, hx + ex];
  let eyes;
  if (mood === 'sleep') eyes = xs.map(x => `<path d="M${x - er} ${ey} q${er} ${er * .9} ${er * 2} 0" fill="none" stroke="${dk}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
  else eyes = `<g class="eo">${xs.map(x => `${opt.panda ? `<ellipse cx="${x}" cy="${ey + 1}" rx="${er * 1.55}" ry="${er * 1.9}" fill="${P.black}" transform="rotate(${x < hx ? 18 : -18} ${x} ${ey})"/><circle cx="${x}" cy="${ey}" r="${er * .62}" fill="#fff"/><circle cx="${x + .6}" cy="${ey + .4}" r="${er * .38}" fill="#111"/>` : `<circle cx="${x}" cy="${ey}" r="${er}" fill="${dk}"/><circle cx="${x - er * .35}" cy="${ey - er * .38}" r="${er * .38}" fill="#fff"/><circle cx="${x + er * .3}" cy="${ey + er * .35}" r="${er * .16}" fill="#fff"/>`}`).join('')}</g>
      <g class="ej">${xs.map(x => `<path d="M${x - er} ${ey + 1} q${er} ${-er * 1.3} ${er * 2} 0" fill="none" stroke="${opt.panda ? '#fff' : dk}" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</g>`;
  const blush = (single ? [hx + hr * .66] : [hx - hr * .62, hx + hr * .62]).map(x => `<ellipse cx="${x}" cy="${hy + hr * .38}" rx="${hr * .16}" ry="${hr * .09}" fill="#FF8FA3" opacity=".55"/>`).join('');
  const my = hy + hr * (opt.mouthY || .36), mx = single ? hx + hr * .78 : hx;
  const mouth = mood === 'sad' ? `<path d="M${mx - 4} ${my + 3} q4 -4 8 0" fill="none" stroke="${dk}" stroke-width="1.8" stroke-linecap="round"/>`
    : mood === 'hungry' ? `<path d="M${mx - 3} ${my + 1} h6" stroke="${dk}" stroke-width="1.8" stroke-linecap="round"/>`
      : single ? `<path d="M${mx - 3} ${my} q2 2 4 0" fill="none" stroke="${dk}" stroke-width="1.6" stroke-linecap="round"/>`
        : `<path d="M${mx - 5} ${my} q2.5 3 5 0 q2.5 3 5 0" fill="none" stroke="${dk}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tear = mood === 'sad' ? `<path class="tear" d="M${xs[0] + er * .2} ${ey + er * 1.3} q-2.5 4 0 6 q2.5 -2 0 -6z" fill="#7EC3F0"/>` : '';
  const brows = mood === 'sad' || mood === 'hungry' ? xs.map(x => `<path d="M${x - er * 1.1} ${ey - er * 1.9 + (x < hx ? 0 : 0)} l${er * 2.2} ${x < hx ? -er * .7 : er * .7}" stroke="${dk}" stroke-width="1.6" stroke-linecap="round" transform="${x < hx ? '' : `rotate(180 ${x} ${ey - er * 1.9})`}"/>`).join('') : '';
  return eyes + brows + blush + mouth + tear;
}
const stroke = P => `stroke="${P.dark}" stroke-width="2.4" stroke-linejoin="round"`;
const geo = s => ({ hx: 60, hy: [0, 54, 50, 47, 46][s], hr: [0, 29, 27, 25, 25][s], bx: 60, by: [0, 92, 91, 89, 89][s], brx: [0, 21, 24, 27, 28][s], bry: [0, 15, 18, 21, 22][s] });
const feet = (g, P, col) => `<ellipse cx="${g.bx - 10}" cy="${g.by + g.bry - 2}" rx="7" ry="4.5" fill="${col || P.main}" ${stroke(P)}/><ellipse cx="${g.bx + 10}" cy="${g.by + g.bry - 2}" rx="7" ry="4.5" fill="${col || P.main}" ${stroke(P)}/>`;
const arms = (g, P, col) => `<ellipse cx="${g.bx - g.brx + 3}" cy="${g.by - 3}" rx="5" ry="7.5" fill="${col || P.main}" ${stroke(P)} transform="rotate(25 ${g.bx - g.brx + 3} ${g.by - 3})"/><ellipse cx="${g.bx + g.brx - 3}" cy="${g.by - 3}" rx="5" ry="7.5" fill="${col || P.main}" ${stroke(P)} transform="rotate(-25 ${g.bx + g.brx - 3} ${g.by - 3})"/>`;

/* =====================  ARTEN  ===================== */
function drawDragon(s, P, mood) {
  const g = geo(s), k = [0, .62, .85, 1, 1.12][s], { hx, hy, hr, bx, by, brx, bry } = g;
  const wing = side => { const x0 = bx + side * 6, y0 = by - bry + 4; return `<path class="wing ${side < 0 ? 'wl' : 'wr'}" d="M${x0} ${y0} C${x0 + side * 26 * k} ${y0 - 30 * k} ${x0 + side * 44 * k} ${y0 - 8 * k} ${x0 + side * 30 * k} ${y0 + 6 * k} C${x0 + side * 24 * k} ${y0 - 2} ${x0 + side * 18 * k} ${y0 + 8 * k} ${x0 + side * 8} ${y0 + 8}Z" fill="${P.wing}" ${stroke(P)}/>`; };
  const tailEnd = [bx + brx + 22, by - 10 - 6 * s];
  const tail = `<g class="tail"><path d="M${bx + brx - 8} ${by + 8} Q${bx + brx + 26} ${by + 14} ${tailEnd[0]} ${tailEnd[1]}" fill="none" stroke="${P.dark}" stroke-width="12" stroke-linecap="round"/><path d="M${bx + brx - 8} ${by + 8} Q${bx + brx + 26} ${by + 14} ${tailEnd[0]} ${tailEnd[1]}" fill="none" stroke="${P.main}" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M${tailEnd[0]} ${tailEnd[1] + 4} q-9 -10 2 -${12 + s * 2} q9 8 -2 ${12 + s * 2}z" fill="${s >= 3 ? P.mane : P.horn}" ${stroke(P)}/></g>`;
  const spikes = s >= 2 ? [-14, -2, 10].map(dx => `<path d="M${bx + dx - 5} ${by - bry + 3} l5 -${6 + s} l5 ${6 + s}z" fill="${P.horn}" ${stroke(P)}/>`).join('') : '';
  const mane = s >= 3 ? [-16, -6, 4, 14].map((dx, i) => `<path d="M${hx + dx - 6} ${hy - hr * .62} l${6} -${12 + (i % 2) * 5} l${6} ${12 + (i % 2) * 5}z" fill="${P.mane}" ${stroke(P)}/>`).join('') : '';
  const horn = side => {
    const x = hx + side * hr * .42, y = hy - hr * .78;
    if (s === 1) return `<ellipse cx="${x}" cy="${y - 2}" rx="4" ry="6" fill="${P.horn}" ${stroke(P)} transform="rotate(${side * 18} ${x} ${y})"/>`;
    if (s === 2) return `<path d="M${x - 3} ${y + 3} q${side * 2} -14 ${side * 12} -16 q${-side * 6} 8 ${-side * 4} 16z" fill="${P.horn}" ${stroke(P)}/>`;
    return `<path d="M${x - 3} ${y + 4} q${side * 3} -18 ${side * 16} -22 q${-side * 4} 5 ${-side * 5} 10 q${side * 6} -2 ${side * 9} -9 q0 8 ${-side * 9} 13 q${-side * 4} 4 ${-side * 6} 12z" fill="${P.horn}" ${stroke(P)}/>`;
  };
  const whisk = s >= 2 ? [-1, 1].map(side => `<path class="whisk" d="M${hx + side * hr * .44} ${hy + hr * .36} q${side * 9} -4 ${side * (13 + s * 2)} 0 q${side * 5} 3 ${side * (5 + s)} ${6 + s}" fill="none" stroke="${s >= 3 ? P.mane : P.horn}" stroke-width="2.2" stroke-linecap="round"/>`).join('') : '';
  const pearl = s >= 4 ? `<g class="orb"><circle cx="${hx + hr + 18}" cy="${hy - hr + 4}" r="10" fill="#FFE9A8" opacity=".45"/><circle cx="${hx + hr + 18}" cy="${hy - hr + 4}" r="6.5" fill="#FFF7DA" stroke="${P.horn}" stroke-width="2"/><circle cx="${hx + hr + 16}" cy="${hy - hr + 2}" r="2" fill="#fff"/></g>` : '';
  return `${wing(-1)}${wing(1)}${tail}${spikes}
    <g class="breathe"><ellipse cx="${bx}" cy="${by}" rx="${brx}" ry="${bry}" fill="${P.main}" ${stroke(P)}/>
    <ellipse cx="${bx}" cy="${by + 3}" rx="${brx * .58}" ry="${bry * .72}" fill="${P.light}"/>${[0, 1, 2].map(i => `<path d="M${bx - brx * .4} ${by - 4 + i * 6} q${brx * .4} 3 ${brx * .8} 0" fill="none" stroke="${P.dark}" stroke-width="1" opacity=".35"/>`).join('')}
    ${arms(g, P)}${feet(g, P)}</g>
    <g class="head">${mane}${horn(-1)}${horn(1)}<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${P.main}" ${stroke(P)}/>
    <ellipse cx="${hx - hr * .3}" cy="${hy - hr * .45}" rx="${hr * .3}" ry="${hr * .16}" fill="#fff" opacity=".28"/>
    <ellipse cx="${hx}" cy="${hy + hr * .42}" rx="${hr * .46}" ry="${hr * .3}" fill="${P.light}" ${stroke(P)}/>
    <circle cx="${hx - 4}" cy="${hy + hr * .32}" r="1.3" fill="${P.dark}"/><circle cx="${hx + 4}" cy="${hy + hr * .32}" r="1.3" fill="${P.dark}"/>
    ${petFace(hx, hy - 3, hr, P, mood, { big: s === 1, mouthY: .6 })}${whisk}</g>${pearl}`;
}
function drawKoi(s, P, mood) {
  const R = [0, 26, 30, 34, 36][s], cx = 56, cy = 68, dk = P.dark;
  const tail = `<g class="tail koitail"><path d="M${cx - R + 4} ${cy} C${cx - R - 16} ${cy - 22} ${cx - R - 26} ${cy - 16} ${cx - R - 22} ${cy - 2} C${cx - R - 26} ${cy + 14} ${cx - R - 16} ${cy + 22} ${cx - R + 4} ${cy}Z" fill="${P.fin}" stroke="${dk}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
  const fins = `<path class="fin" d="M${cx - 6} ${cy - R * .55} q8 -${R * .5} 20 -${R * .12} q-8 ${R * .2} -16 ${R * .22}z" fill="${P.fin}" stroke="${dk}" stroke-width="2"/><path class="fin finb" d="M${cx + 4} ${cy + R * .5} q4 ${R * .4} 14 ${R * .32} q-6 -${R * .1} -10 -${R * .34}z" fill="${P.fin}" stroke="${dk}" stroke-width="2"/>`;
  const patches = `<ellipse cx="${cx - R * .25}" cy="${cy - R * .2}" rx="${R * .32}" ry="${R * .26}" fill="${P.patch}"/><ellipse cx="${cx + R * .35}" cy="${cy - R * .32}" rx="${R * .22}" ry="${R * .16}" fill="${P.patch}"/>${s >= 2 ? `<circle cx="${cx - R * .55}" cy="${cy + R * .15}" r="${R * .1}" fill="${P.patch2}"/>` : ''}<ellipse cx="${cx + R * .05}" cy="${cy + R * .25}" rx="${R * .2}" ry="${R * .12}" fill="${P.patch}"/>`;
  const scales = [0, 1, 2].map(i => `<path d="M${cx - R * .4 + i * R * .3} ${cy + R * .05} q${R * .12} ${R * .14} ${R * .24} 0" fill="none" stroke="${dk}" stroke-width=".9" opacity=".3"/>`).join('');
  const horns = s >= 3 ? `<path d="M${cx + R * .45} ${cy - R * .52} q2 -12 10 -14 q-4 6 -3 13z" fill="#E9B83E" stroke="${dk}" stroke-width="1.8"/><path d="M${cx + R * .25} ${cy - R * .55} q-1 -10 5 -14 q-2 6 1 13z" fill="#E9B83E" stroke="${dk}" stroke-width="1.8"/>` : '';
  const whisk = s >= 3 ? `<path class="whisk" d="M${cx + R * .92} ${cy + R * .1} q12 2 14 14 q1 4 -3 6" fill="none" stroke="#E9B83E" stroke-width="2" stroke-linecap="round"/>` : '';
  const bubbles = `<g class="bubbles"><circle cx="${cx + R + 8}" cy="${cy - 10}" r="3" fill="none" stroke="#8FC9E8" stroke-width="1.5"/><circle cx="${cx + R + 14}" cy="${cy - 22}" r="2" fill="none" stroke="#8FC9E8" stroke-width="1.5"/><circle cx="${cx + R + 6}" cy="${cy - 30}" r="2.6" fill="none" stroke="#8FC9E8" stroke-width="1.5"/></g>`;
  const water = `<ellipse class="ripple" cx="60" cy="${cy + R * .78 + 10}" rx="${R + 14}" ry="5" fill="#8FC9E8" opacity=".35"/>`;
  return `${water}${tail}<g class="breathe swim">${fins}<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * .64}" fill="${P.main}" stroke="${dk}" stroke-width="2.4"/>${patches}${scales}
    <ellipse cx="${cx - R * .1}" cy="${cy - R * .38}" rx="${R * .4}" ry="${R * .1}" fill="#fff" opacity=".5"/>${horns}
    ${petFace(cx, cy - R * .12, R, P, mood, { single: true, big: true })}${whisk}</g>${bubbles}`;
}
function drawPanda(s, P, mood) {
  const g = geo(s), { hx, hy, hr, bx, by, brx, bry } = g, B = P.black;
  const ears = [-1, 1].map(sd => `<circle class="ear" cx="${hx + sd * hr * .72}" cy="${hy - hr * .72}" r="${hr * .3}" fill="${B}" ${stroke(P)}/>`).join('');
  const bamboo = s >= 3 ? `<g class="prop"><rect x="${bx + brx - 2}" y="${by - 40}" width="6" height="44" rx="3" fill="#7CB66A" stroke="#3E6B33" stroke-width="1.6"/><path d="M${bx + brx - 2} ${by - 26} h6 M${bx + brx - 2} ${by - 12} h6" stroke="#3E6B33" stroke-width="1.4"/><path d="M${bx + brx + 4} ${by - 34} q12 -8 18 -2 q-10 4 -18 2z" fill="#9AD17F" stroke="#3E6B33" stroke-width="1.4"/></g>` : s === 2 ? `<path class="prop" d="M${bx + brx} ${by - 12} q10 -10 18 -4 q-8 6 -18 4z" fill="#9AD17F" stroke="#3E6B33" stroke-width="1.4"/>` : '';
  const aura = s >= 4 ? `<circle class="aura" cx="${hx}" cy="${hy}" r="${hr + 12}" fill="none" stroke="#E9B83E" stroke-width="2" stroke-dasharray="4 6" opacity=".8"/>` : '';
  return `${aura}<g class="breathe"><ellipse cx="${bx}" cy="${by}" rx="${brx}" ry="${bry}" fill="${P.main}" ${stroke(P)}/><path d="M${bx - brx + 3} ${by - bry * .5} Q${bx} ${by - bry * .1} ${bx + brx - 3} ${by - bry * .5} L${bx + brx - 6} ${by - bry * .85} Q${bx} ${by - bry * 1.1} ${bx - brx + 6} ${by - bry * .85}Z" fill="${B}"/>
    ${arms(g, P, B)}${feet(g, P, B)}</g>${bamboo}
    <g class="head">${ears}<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${P.main}" ${stroke(P)}/><ellipse cx="${hx - hr * .3}" cy="${hy - hr * .5}" rx="${hr * .28}" ry="${hr * .14}" fill="#F3F3F3"/>
    <ellipse cx="${hx}" cy="${hy + hr * .32}" rx="${hr * .14}" ry="${hr * .09}" fill="${B}"/>${petFace(hx, hy, hr, P, mood, { panda: true, mouthY: .5 })}</g>`;
}
function drawFox(s, P, mood) {
  const g = geo(s), { hx, hy, hr, bx, by, brx, bry } = g, n = [0, 1, 1, 3, 9][s], tl = [0, 26, 32, 34, 34][s];
  const tails = Array.from({ length: n }, (_, i) => { const a = n === 1 ? 0 : -55 + i * (110 / (n - 1)); const x0 = bx + brx - 8, y0 = by + 6; return `<g transform="rotate(${a} ${x0} ${y0})"><path d="M${x0} ${y0} C${x0 + tl * .5} ${y0 + 4} ${x0 + tl} ${y0 - tl * .3} ${x0 + tl * .9} ${y0 - tl * .9} C${x0 + tl * .7} ${y0 - tl * .5} ${x0 + tl * .2} ${y0 - tl * .5} ${x0} ${y0}Z" fill="${P.main}" ${stroke(P)}/><path d="M${x0 + tl * .9} ${y0 - tl * .9} C${x0 + tl * .78} ${y0 - tl * .68} ${x0 + tl * .62} ${y0 - tl * .62} ${x0 + tl * .55} ${y0 - tl * .62} C${x0 + tl * .7} ${y0 - tl * .72} ${x0 + tl * .84} ${y0 - tl * .82} ${x0 + tl * .9} ${y0 - tl * .9}Z" fill="${P.light}" stroke="${P.dark}" stroke-width="1.6"/></g>`; }).join('');
  const ear = sd => { const x = hx + sd * hr * .55, y = hy - hr * .55; return `<g class="ear ${sd < 0 ? 'el' : 'er'}"><path d="M${x - 9} ${y + 6} L${x + sd * 4} ${y - 20 - s * 2} L${x + 9} ${y + 6}Z" fill="${P.main}" ${stroke(P)}/><path d="M${x - 4} ${y + 2} L${x + sd * 3} ${y - 12 - s * 2} L${x + 4} ${y + 2}Z" fill="${P.tip}"/></g>`; };
  return `<g class="tail">${tails}</g><g class="breathe"><ellipse cx="${bx}" cy="${by}" rx="${brx}" ry="${bry}" fill="${P.main}" ${stroke(P)}/><ellipse cx="${bx}" cy="${by - 2}" rx="${brx * .45}" ry="${bry * .7}" fill="${P.light}"/>${arms(g, P, P.tip)}${feet(g, P, P.tip)}</g>
    <g class="head">${ear(-1)}${ear(1)}<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${P.main}" ${stroke(P)}/>
    <path d="M${hx - hr * .85} ${hy + hr * .1} Q${hx - hr * .4} ${hy + hr * .05} ${hx} ${hy + hr * .25} Q${hx + hr * .4} ${hy + hr * .05} ${hx + hr * .85} ${hy + hr * .1} Q${hx + hr * .7} ${hy + hr * .85} ${hx} ${hy + hr * .95} Q${hx - hr * .7} ${hy + hr * .85} ${hx - hr * .85} ${hy + hr * .1}Z" fill="${P.light}"/>
    <ellipse cx="${hx}" cy="${hy + hr * .32}" rx="3.2" ry="2.4" fill="${P.tip}"/>${petFace(hx, hy - 2, hr, P, mood, { mouthY: .55 })}</g>`;
}
function drawCat(s, P, mood) {
  const g = geo(s), { hx, hy, hr, bx, by, brx, bry } = g;
  const ear = sd => { const x = hx + sd * hr * .58, y = hy - hr * .55; return `<g class="ear ${sd < 0 ? 'el' : 'er'}"><path d="M${x - 10} ${y + 6} L${x + sd * 2} ${y - 16} L${x + 10} ${y + 6}Z" fill="${sd < 0 ? P.patch2 : P.main}" ${stroke(P)}/><path d="M${x - 5} ${y + 3} L${x + sd * 1.5} ${y - 9} L${x + 5} ${y + 3}Z" fill="${P.ear}"/></g>`; };
  const whis = [-1, 1].map(sd => [0, 1, 2].map(i => `<path d="M${hx + sd * hr * .45} ${hy + hr * .3 + i * 3} l${sd * 14} ${(i - 1) * 4}" stroke="${P.dark}" stroke-width="1" opacity=".55" stroke-linecap="round"/>`).join('')).join('');
  const tail = `<g class="tail"><path d="M${bx + brx - 6} ${by + 8} q22 2 18 -18 q-2 -10 8 -12" fill="none" stroke="${P.dark}" stroke-width="10" stroke-linecap="round"/><path d="M${bx + brx - 6} ${by + 8} q22 2 18 -18 q-2 -10 8 -12" fill="none" stroke="${P.patch}" stroke-width="6" stroke-linecap="round"/></g>`;
  const collar = s >= 2 ? `<path d="M${hx - hr * .62} ${hy + hr * .86} Q${hx} ${hy + hr * 1.12} ${hx + hr * .62} ${hy + hr * .86}" fill="none" stroke="#D9433B" stroke-width="5" stroke-linecap="round"/><circle class="bell" cx="${hx}" cy="${hy + hr * 1.08}" r="4.5" fill="#F2C14E" stroke="${P.dark}" stroke-width="1.6"/>` : '';
  const paw = s >= 3 ? `<g class="beckon"><ellipse cx="${bx - brx + 2}" cy="${by - bry - 8}" rx="6" ry="9" fill="${P.main}" ${stroke(P)}/><circle cx="${bx - brx + 2}" cy="${by - bry - 13}" r="2" fill="${P.ear}"/></g>` : `<ellipse cx="${bx - brx + 3}" cy="${by - 3}" rx="5" ry="7.5" fill="${P.main}" ${stroke(P)} transform="rotate(25 ${bx - brx + 3} ${by - 3})"/>`;
  const coin = s >= 4 ? `<g class="prop"><ellipse cx="${bx + brx - 2}" cy="${by - 4}" rx="8" ry="11" fill="#F2C14E" stroke="#8A6200" stroke-width="1.8"/><text x="${bx + brx - 2}" y="${by - 1}" font-size="8" text-anchor="middle" fill="#8A6200" font-weight="700">福</text></g>` : `<ellipse cx="${bx + brx - 3}" cy="${by - 3}" rx="5" ry="7.5" fill="${P.main}" ${stroke(P)} transform="rotate(-25 ${bx + brx - 3} ${by - 3})"/>`;
  return `${tail}<g class="breathe"><ellipse cx="${bx}" cy="${by}" rx="${brx}" ry="${bry}" fill="${P.main}" ${stroke(P)}/><ellipse cx="${bx + brx * .35}" cy="${by + 2}" rx="${brx * .3}" ry="${bry * .35}" fill="${P.patch}"/>${feet(g, P)}</g>${coin}
    <g class="head">${ear(-1)}${ear(1)}<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${P.main}" ${stroke(P)}/><path d="M${hx - hr * .95} ${hy - hr * .2} Q${hx - hr * .5} ${hy - hr * 1.05} ${hx - hr * .05} ${hy - hr * .95} Q${hx - hr * .35} ${hy - hr * .35} ${hx - hr * .95} ${hy - hr * .2}Z" fill="${P.patch}" opacity=".9"/>
    <path d="M${hx - 2.5} ${hy + hr * .28} h5 l-2.5 3z" fill="${P.ear}"/>${whis}${petFace(hx, hy - 1, hr, P, mood, { mouthY: .5 })}${collar}</g>${paw}`;
}
function drawBunny(s, P, mood) {
  const g = geo(s), { hx, hy, hr, bx, by, brx, bry } = g, L = [0, 22, 30, 34, 34][s];
  const ear = sd => { const x = hx + sd * hr * .32, y = hy - hr * .82, rot = sd * (s === 1 && sd > 0 ? 38 : 8); return `<g transform="rotate(${rot} ${x} ${y + L * .5})"><g class="ear ${sd < 0 ? 'el' : 'er'}"><ellipse cx="${x}" cy="${y - L * .35}" rx="${7 + s * .6}" ry="${L * .62}" fill="${P.main}" ${stroke(P)}/><ellipse cx="${x}" cy="${y - L * .3}" rx="${3.4 + s * .3}" ry="${L * .45}" fill="${P.ear}"/></g></g>`; };
  const moon = s >= 4 ? `<path class="moon" d="M${hx + 34} ${hy - 40} a18 18 0 1 0 14 30 a14 14 0 1 1 -14 -30z" fill="#FFE08A" opacity=".9"/>` : '';
  const prop = s >= 4 ? `<g class="prop"><ellipse cx="${bx + brx - 2}" cy="${by - 4}" rx="9" ry="7" fill="#FFF" ${stroke(P)}/><circle cx="${bx + brx - 2}" cy="${by - 5}" r="2.5" fill="#F7B8CB"/></g>` : s >= 2 ? `<g class="prop"><path d="M${bx + brx - 6} ${by - 10} l14 -4 l-10 12z" fill="#F28C3B" ${stroke(P)}/><path d="M${bx + brx + 7} ${by - 15} q4 -6 8 -4 M${bx + brx + 7} ${by - 15} q2 -7 -2 -9" fill="none" stroke="#5DA34A" stroke-width="2" stroke-linecap="round"/></g>` : '';
  return `${moon}<circle class="tail" cx="${bx + brx - 2}" cy="${by + 6}" r="7" fill="#fff" ${stroke(P)}/><g class="breathe"><ellipse cx="${bx}" cy="${by}" rx="${brx}" ry="${bry}" fill="${P.main}" ${stroke(P)}/>${arms(g, P)}${feet(g, P)}</g>${prop}
    <g class="head">${ear(-1)}${ear(1)}<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${P.main}" ${stroke(P)}/><ellipse cx="${hx - hr * .3}" cy="${hy - hr * .5}" rx="${hr * .28}" ry="${hr * .14}" fill="#F6F0F3"/>
    <path d="M${hx - 3} ${hy + hr * .26} h6 l-3 3.5z" fill="#F28FAE"/><rect x="${hx - 2.2}" y="${hy + hr * .5}" width="4.4" height="3.6" rx="1" fill="#fff" stroke="${P.dark}" stroke-width="1"/>${petFace(hx, hy - 1, hr, P, mood, { mouthY: .42 })}</g>`;
}
function drawEgg(kind, P, pct, mood) {
  const crack = pct >= 75 ? `<path d="M36 64 l8 6 l6 -7 l7 8 l7 -8 l7 7 l6 -7 l8 6" fill="none" stroke="${P.dark}" stroke-width="2.2" stroke-linejoin="round"/><g class="peek"><circle cx="54" cy="70" r="2.4" fill="${P.dark}"/><circle cx="66" cy="70" r="2.4" fill="${P.dark}"/></g>`
    : pct >= 40 ? `<path d="M52 40 l4 8 l-5 6 l6 7" fill="none" stroke="${P.dark}" stroke-width="2" stroke-linejoin="round"/>` : '';
  const spots = [[46, 52, 6], [70, 46, 4.5], [64, 84, 7], [44, 86, 4], [76, 72, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.spot}" opacity=".8"/>`).join('');
  const nest = `<ellipse cx="60" cy="108" rx="38" ry="9" fill="#B58A5C" stroke="#6E4A2F" stroke-width="2"/>${[30, 42, 54, 66, 78, 90].map((x, i) => `<path d="M${x} 104 q${i % 2 ? 4 : -4} -6 ${i % 2 ? 8 : -2} -9" fill="none" stroke="#8C6A3E" stroke-width="2" stroke-linecap="round"/>`).join('')}`;
  return `<g class="egg ${pct >= 75 ? 'soon' : ''}"><path d="M60 24 C86 24 94 62 91 82 C88 100 76 106 60 106 C44 106 32 100 29 82 C26 62 34 24 60 24Z" fill="${P.egg}" stroke="${P.dark}" stroke-width="2.4"/>${spots}<ellipse cx="48" cy="44" rx="7" ry="11" fill="#fff" opacity=".55" transform="rotate(20 48 44)"/>${crack}</g>${nest}`;
}

/* Hauptfunktion: kind, Stufe 0–4, Stimmung (happy|ok|hungry|sad|sleep) */
function petSVG(kind, stage, mood, size, opts = {}) {
  const k = PET_PAL[kind] ? kind : 'koi', s = clamp(stage | 0, 0, 4);
  const P = kind === 'koi' && s >= 4 ? PET_PAL.dragonGold : PET_PAL[k];
  let body;
  if (s === 0) body = drawEgg(k, PET_PAL[k], opts.eggPct || 0, mood);
  else if (k === 'dragon' || (k === 'koi' && s >= 4)) body = drawDragon(s, P, mood);
  else body = ({ koi: drawKoi, panda: drawPanda, fox: drawFox, cat: drawCat, bunny: drawBunny })[k](s, P, mood);
  const acc = s > 0 && opts.wear ? accSVG(k, s, opts.wear) : '';
  const zz = mood === 'sleep' && s > 0 ? `<g class="zz"><text x="92" y="30" font-size="14" font-weight="800" fill="#7C8FB0">z</text><text x="100" y="18" font-size="10" font-weight="800" fill="#7C8FB0">z</text></g>` : '';
  return `<svg class="pv pv-${k} st${s} m-${mood} ${opts.cls || ''}" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">${body}${acc}${zz}</svg>`;
}
/* Kleidung als Emoji an festen Ankerpunkten (Kopf, Gesicht, Hals) */
const ACC_SLOT = { bow: 'head', hat: 'head', crown: 'head', flowers: 'head', phones: 'head', glasses: 'face', scarf: 'neck', bellcol: 'neck' };
function accSVG(k, s, wear) {
  const g = geo(s), koi = k === 'koi' && s < 4;
  const A = koi ? { head: [70, 40, 16], face: [80, 60, 14], neck: [64, 82, 14] } : { head: [g.hx, g.hy - g.hr * .82, g.hr * .85], face: [g.hx, g.hy + g.hr * .04, g.hr * 1.05], neck: [g.hx, g.hy + g.hr * 1.22, g.hr * .62] };
  return ['neck', 'face', 'head'].map(sl => { const id = wear[sl]; if (!id || !SHOP[id]) return ''; const [x, y, fs] = A[sl]; return `<text class="acc acc-${sl}" x="${x}" y="${y}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle">${SHOP[id].e}</text>`; }).join('');
}

/* =====================  STIMMUNG, TAGESZEIT, KLEIDUNG  ===================== */
const gardenTod = () => { if (S.garden && S.garden.theme === 'nacht') return 'night'; const h = new Date().getHours(); return h < 5 || h >= 21 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'dusk'; };
function petMood(pi, ctx) {
  if (pi.si === 0) return 'ok';
  if (pi.p.asleep || (ctx === 'garden' && gardenTod() === 'night' && !S.timer.startedAt)) return 'sleep';
  return pi.mood[2] === 'happy' ? 'happy' : pi.mood[2] === 'sad' ? 'sad' : pi.mood[2] === 'hungry' ? 'hungry' : 'ok';
}
function petWear(p) {
  if (!p.wear) { p.wear = {}; (p.acc || []).forEach(id => { const sl = ACC_SLOT[id]; if (sl) p.wear[sl] = id; }); }
  return p.wear;
}
const eggPctOf = pi => pi.si === 0 && pi.next ? clamp(Math.round(100 * pi.xp / pi.next[0]), 0, 100) : 0;
const STAGE_PX = [78, 92, 104, 118, 126];
function petArt(pi, size, ctx, cls = '') { return petSVG(pi.p.kind, pi.si, petMood(pi, ctx), size, { wear: petWear(pi.p), eggPct: eggPctOf(pi), cls: 'live ' + cls }); }

/* =====================  HAUSTIER-KARTE  ===================== */
petCardHTML = function (compact) {
  const pi = S.garden && S.garden.pet ? petInfo() : null;
  if (!pi) {
    return `<div class="card${compact ? '' : ' hero'}"><h3>🥚 Adoptiere ein Lern-Haustier</h3><p class="xs muted" style="margin:4px 0 12px">Es schlüpft nach ca. 30 Min Lernen und wächst mit jeder Lernminute, Karte, jedem Test und beim Lesen. Lernst du ein paar Tage nicht, wird es traurig – bis du wiederkommst.</p>
      <div class="shop-grid">${Object.entries(PETS).map(([k, p]) => `<button class="shop-it pet-pick" data-act="pet-adopt" data-k="${k}">${petSVG(k, k === 'koi' ? 1 : 1, 'happy', 64)}<b>${p.n} <span class="cn xs">${p.cn}</span></b><span class="xs muted">${p.d}</span></button>`).join('')}</div></div>`;
  }
  const { p, def, si, stage, next, pct, mood } = pi, lines = petLines(pi), fav = PET_FAV[p.kind], m = petMood(pi, 'garden');
  const evo = PET_STAGES.map((st, i) => `<div class="evo ${i === si ? 'on' : i < si ? 'past' : 'future'}" title="${st[1]}">${i <= si ? petSVG(p.kind, i, i === si ? m : 'ok', 34, { eggPct: 50 }) : '<span>?</span>'}<em>${st[1]}</em></div>`).join('<i class="evo-arr">›</i>');
  const owned = (p.acc || []).filter(id => SHOP[id]), wear = petWear(p);
  return `<div class="card${compact ? '' : ' hero'} pet-card" style="${compact ? '' : 'text-align:center'}">
    <div class="row between"><h3>${esc(p.name)} <span class="xs cn muted">${def.cn}</span></h3><span class="chip ${mood[2] === 'happy' ? 'c-jade' : mood[2] === 'ok' ? 'c-gray' : 'c-pink'}">${m === 'sleep' ? '😴 schläft' : mood[0] + ' ' + mood[1]}</span></div>
    <div class="pet-stage"><button class="pet-btn" data-act="pet-pat" aria-label="${esc(p.name)} streicheln">${petArt(pi, Math.round(STAGE_PX[si] * (compact ? .78 : 1)), 'garden')}</button></div>
    <div class="say" id="pet-say">${esc(m === 'sleep' && si > 0 ? `${p.name} schläft … 💤 Tippe, um es sanft zu wecken.` : lines[0])}</div>
    <div class="row between xs" style="margin:10px 0 4px"><span class="b">${stage[1]}</span><span class="muted">${next ? `${Math.ceil(next[0] - pi.xp)} Lernpunkte bis ${next[1]}` : 'Höchste Stufe erreicht 👑'}</span></div>${bar(pct, 'gold')}
    ${compact ? '' : `<div class="evo-row">${evo}</div>
      ${owned.length ? `<div class="row wrap" style="gap:4px;justify-content:center;margin-top:8px">${owned.map(id => `<button class="chip ${Object.values(wear).includes(id) ? 'c-jade' : 'c-gray'}" data-act="pet-wear" data-k="${id}" title="${Object.values(wear).includes(id) ? 'Ausziehen' : 'Anziehen'}">${SHOP[id].e} ${esc(SHOP[id].n)}</button>`).join('')}</div>` : ''}
      <div class="row wrap mt" style="justify-content:center"><button class="btn btn-gold btn-sm" data-act="shop-open" data-cat="pet">🍡 Füttern & Kleidung</button><button class="btn btn-ghost btn-sm" data-act="pet-play">🎾 Spielen</button><button class="btn btn-ghost btn-sm" data-act="pet-rename">✏️ Name</button></div>
      <div class="xs faint mt">Lieblingsessen: ${p.favKnown ? `${SHOP[fav].e} ${SHOP[fav].n}` : '❓ noch unbekannt – probier verschiedene Leckerli'}</div>`}</div>`;
};

/* Streicheln & Spielen: kleine Animationen ohne Neuzeichnen */
function petAnim(cls, ms = 1100) {
  $$('.pv.live').forEach(sv => { sv.classList.remove('joy', 'hop', 'spin', 'wiggle', 'flip'); void sv.getBoundingClientRect(); sv.classList.add(...cls.split(' ')); setTimeout(() => sv.classList.remove(...cls.split(' ')), ms); });
}
A['pet-pat'] = (d, el) => {
  const pi = petInfo(); if (!pi) return;
  const sad = pi.mood[2] === 'sad';
  if (pi.si === 0) { petAnim('wiggle', 900); floatEmoji(el, '✨', 3); const s = $('#pet-say'); if (s) s.textContent = 'Es bewegt sich! Noch ein bisschen lernen … 🥚'; return; }
  petAnim(sad ? 'hop' : 'joy hop', 1200); floatEmoji(el, sad ? '💧' : '💗', 5);
  const all = [...petLines(pi), ...PAT_LINES], s = $('#pet-say'); if (s) s.textContent = all[Math.floor(Math.random() * all.length)];
  try { navigator.vibrate && navigator.vibrate(20); } catch (_) { }
};
const PLAY_LINES = ['Nochmal! Nochmal! 🎾', 'Hihi, das kitzelt!', 'Ich kann einen Salto! 🤸', 'Spielen und dann lernen? Deal! 🌸', 'Wushu-Pose! 🥋'];
A['pet-play'] = (d, el) => {
  const pi = petInfo(); if (!pi || pi.si === 0) { toast('Erst schlüpfen lassen 🥚'); return; }
  const tr = ['spin', 'flip', 'wiggle', 'hop'][Math.floor(Math.random() * 4)];
  petAnim('joy ' + tr, 1300); floatEmoji($('.pet-btn') || el, ['✨', '🎾', '⭐', '🌸'][Math.floor(Math.random() * 4)], 4);
  const s = $('#pet-say'); if (s) s.textContent = PLAY_LINES[Math.floor(Math.random() * PLAY_LINES.length)];
};
A['pet-wear'] = d => {
  const p = G().pet; if (!p) return; const sl = ACC_SLOT[d.k]; if (!sl) return; const w = petWear(p);
  w[sl] = w[sl] === d.k ? '' : d.k; G().u = Date.now(); save(); render();
};
// gelegentliche Mini-Animationen (Umschauen, Hüpfen), wenn ein Haustier sichtbar ist
setInterval(() => {
  if (document.hidden || !S || !S.garden || !S.garden.pet) return;
  const live = $$('.pv.live:not(.m-sleep):not(.st0)'); if (!live.length) return;
  if (Math.random() < .55) { const sv = live[Math.floor(Math.random() * live.length)], c = ['look', 'hop', 'wiggle'][Math.floor(Math.random() * 3)]; sv.classList.add(c); setTimeout(() => sv.classList.remove(c), 1200); }
}, 5200);

/* Fokus-Timer: gezeichnetes Haustier statt Emoji */
{
  const pf0 = petFocusHTML;
  petFocusHTML = size => {
    const h = pf0(size), pi = S.garden && S.garden.pet ? petInfo() : null; if (!pi) return h;
    const mood = pi.p.asleep && !S.timer.startedAt ? 'sleep' : S.timer.startedAt ? 'happy' : petMood(pi, 'focus');
    return h.replace(/(<span class="pf-pet" id="pf-pet">)[^<]*/, `$1${petSVG(pi.p.kind, pi.si, mood, size === 'sm' ? 40 : 52, { wear: petWear(pi.p), eggPct: eggPctOf(pi), cls: 'live' + (S.timer.startedAt ? ' studying' : '') })}`);
  };
}

/* =====================  SHOP-ERWEITERUNG  ===================== */
Object.assign(SHOP, {
  // Gemüsebeet & neue Pflanzen
  carrot: { e: '🥕', n: 'Karotten', p: 25, grow: 35, cat: 'plant', d: 'Knackig – Gemüsebeet für Anfänger:innen.' },
  strawb: { e: '🍓', n: 'Erdbeeren', p: 35, grow: 50, cat: 'plant', d: 'Süß nach einer Lerneinheit.' },
  tomato: { e: '🍅', n: 'Tomaten', p: 35, grow: 55, cat: 'plant', d: 'Brauchen Sonne – und dich.' },
  corn: { e: '🌽', n: 'Mais', p: 40, grow: 65, cat: 'plant', d: 'Wächst hoch hinaus.' },
  cactus: { e: '🌵', n: 'Kaktus', p: 30, grow: 40, cat: 'plant', d: 'Genügsam, aber stachelig.' },
  grape: { e: '🍇', n: 'Weinrebe', p: 70, grow: 110, cat: 'plant', d: 'Braucht Geduld – lohnt sich.' },
  palm: { e: '🌴', n: 'Palme', p: 90, grow: 140, cat: 'plant', tree: 1, d: 'Ein Hauch Urlaub im Zen-Garten.' },
  mandarin: { e: '🍊', n: 'Mandarinenbaum', p: 130, grow: 200, cat: 'plant', tree: 1, d: 'Glücksfrucht zum Neujahrsfest 橘.' },
  // Deko
  wood: { e: '🪵', n: 'Holzstapel', p: 20, cat: 'deco', d: 'Rustikal.' },
  bell: { e: '🔔', n: 'Tempelglocke', p: 35, cat: 'deco', d: 'Ein Klang für jeden Fortschritt.' },
  kite: { e: '🪁', n: 'Drachen-Drachen', p: 45, cat: 'deco', anim: 'flutter', d: 'Ein Drachen für deinen Drachen.' },
  boat: { e: '🛶', n: 'Ruderboot', p: 60, cat: 'deco', anim: 'bob', d: 'Für den Koi-Teich.' },
  tent: { e: '⛺', n: 'Zelt', p: 70, cat: 'deco', d: 'Lernen unter freiem Himmel.' },
  fountain: { e: '⛲', n: 'Brunnen', p: 120, cat: 'deco', anim: 'bob', d: 'Plätschert beruhigend.' },
  hut: { e: '🛖', n: 'Teehütte', p: 150, cat: 'deco', d: 'Für die Pause zwischen den Pomodoros.' },
  fuji: { e: '🗻', n: 'Berg Fuji', p: 260, cat: 'deco', d: 'Der Gipfel deines Lernwegs.' },
  // Gartenbewohner (bewegen sich)
  snail: { e: '🐌', n: 'Schnecke', p: 15, cat: 'animal', anim: 'crawl', d: 'Langsam, aber stetig – wie Lernen.' },
  ladybug: { e: '🐞', n: 'Marienkäfer', p: 20, cat: 'animal', anim: 'crawl', d: 'Bringt Glück.' },
  bird: { e: '🐦', n: 'Spatz', p: 30, cat: 'animal', anim: 'hop', d: 'Pickt die Krümel deiner Pausen.' },
  frog: { e: '🐸', n: 'Frosch', p: 40, cat: 'animal', anim: 'hop', d: 'Quakt bei jeder Wiederholung.' },
  duck: { e: '🦆', n: 'Ente', p: 50, cat: 'animal', anim: 'bob', d: 'Schwimmt im Teich.' },
  squirrel: { e: '🐿️', n: 'Eichhörnchen', p: 55, cat: 'animal', anim: 'hop', d: 'Sammelt Wissen wie Nüsse.' },
  turtle: { e: '🐢', n: 'Schildkröte', p: 60, cat: 'animal', anim: 'crawl', d: 'Symbol für ein langes Leben 龟.' },
  swan: { e: '🦢', n: 'Schwan', p: 90, cat: 'animal', anim: 'bob', d: 'Elegant auf dem Wasser.' },
  // Leckerli (je Haustier ein Lieblingsessen!)
  onigiri: { e: '🍙', n: 'Onigiri', p: 12, cat: 'treat', d: 'Reisball – einfach und gut.' },
  peachT: { e: '🍑', n: 'Pfirsich', p: 18, cat: 'treat', d: 'Saftig und süß.' },
  bubble: { e: '🧋', n: 'Bubble Tea', p: 22, cat: 'treat', d: 'Mit extra Perlen.' },
  ramen: { e: '🍜', n: 'Ramen', p: 25, cat: 'treat', d: 'Eine warme Schüssel Glück.' },
  mooncake: { e: '🥮', n: 'Mondkuchen', p: 30, cat: 'treat', d: 'Zum Mittherbstfest – und immer.' },
  // Kleidung
  flowers: { e: '🌸', n: 'Blütenkranz', p: 50, cat: 'acc', d: 'Kopf: Frühlingsgefühle.' },
  bellcol: { e: '🔔', n: 'Glöckchen', p: 40, cat: 'acc', d: 'Hals: bimmelt beim Hüpfen.' },
  scarf: { e: '🧣', n: 'Schal', p: 60, cat: 'acc', d: 'Hals: warm durch den Winter.' },
  glasses: { e: '🕶️', n: 'Sonnenbrille', p: 70, cat: 'acc', d: 'Gesicht: ziemlich cool.' },
  phones: { e: '🎧', n: 'Kopfhörer', p: 90, cat: 'acc', d: 'Kopf: Lernmusik an.' },
  // Gartenstile
  th_moos: { e: '🌿', n: 'Moosgarten', p: 0, cat: 'theme', d: 'Der klassische grüne Garten.' },
  th_kies: { e: '🪨', n: 'Zen-Kies', p: 120, cat: 'theme', d: 'Geharkter Kies – Ruhe pur.' },
  th_kirsch: { e: '🌸', n: 'Kirschhain', p: 150, cat: 'theme', d: 'Rosa Blütenteppich.' },
  th_bambus: { e: '🎋', n: 'Bambushain', p: 150, cat: 'theme', d: 'Grünes Licht durch Bambus.' },
  th_nacht: { e: '🌙', n: 'Mondgarten', p: 250, cat: 'theme', d: 'Immer Nacht, Laternen leuchten.' }
});
['bow', 'hat', 'crown'].forEach(k => { if (SHOP[k]) SHOP[k].d = ({ bow: 'Kopf: eine süße Schleife.', hat: 'Kopf: für die Klausurphase.', crown: 'Kopf: nur für wahre Lernmeister:innen.' })[k]; });
Object.assign(SHOP.butter, { anim: 'flutter' }); Object.assign(SHOP.koi, { anim: 'swim' }); Object.assign(SHOP.lantern, { anim: 'glow' }); Object.assign(SHOP.chime, { anim: 'sway' });
if (SHOP.bee) SHOP.bee.anim = 'flutter'; if (SHOP.fireworks) SHOP.fireworks.anim = 'glow';

const SHOP_CATS = {
  rare: '💎 Selten (Wochen-Challenge)', bookdeco: '📚 Lese-Belohnungen', season: null, plant: '🌱 Pflanzen (wachsen beim Lernen)', deco: '🏮 Deko', animal: '🐸 Gartenbewohner (bewegen sich)',
  treat: '🍡 Leckerli', acc: '🎀 Kleidung fürs Haustier', theme: '🎨 Gartenstil'
};
const PLACE_CATS = ['plant', 'deco', 'season', 'rare', 'bookdeco', 'animal'];
let shopState = { mode: 'all', slot: null, tab: '' };
openShop = function (mode, slot) {
  const tabs = mode === 'place' ? ['plant', 'deco', 'animal', 'season', 'rare', 'bookdeco'] : mode === 'pet' ? ['treat', 'acc'] : ['plant', 'deco', 'animal', 'season', 'rare', 'bookdeco', 'treat', 'acc', 'theme'];
  shopState = { mode, slot, tab: tabs.includes(shopState.tab) && shopState.mode === mode ? shopState.tab : tabs[0] };
  renderShop(tabs);
};
function shopItemHTML(id, it, c, slot) {
  const g = G(), pet = g.pet;
  if (it.rare || it.token) { const free = it.token ? it.token(id) : rareFree(id); return `<button type="button" class="shop-it ${free > 0 ? 'rare' : ''}" data-act="shop-buy" data-k="${id}" data-slot="${slot == null ? '' : slot}" ${free > 0 ? '' : 'disabled'}><span class="e">${free > 0 ? it.e : '🔒'}</span><b>${free > 0 ? esc(it.n) : '???'}</b><span class="xs ${free > 0 ? 'gold-t b' : 'muted'}">${free > 0 ? free + '× verfügbar' : it.token ? 'Buch auslesen' : 'Wochen-Challenge'}</span></button>`; }
  if (it.cat === 'theme') { const owned = id === 'th_moos' || (g.themes || []).includes(id), on = (g.theme || 'moos') === id.slice(3); return `<button type="button" class="shop-it ${on ? 'rare' : ''}" data-act="shop-buy" data-k="${id}" ${on || (!owned && c < it.p) ? 'disabled' : ''}><span class="e">${it.e}</span><b>${esc(it.n)}</b><span class="xs ${owned ? 'jade-t' : 'gold-t'} b">${on ? 'aktiv ✓' : owned ? 'auswählen' : it.p + ' 🪙'}</span><span class="xs muted">${esc(it.d)}</span></button>`; }
  const owned = it.cat === 'acc' && pet && (pet.acc || []).includes(id), need = (it.cat === 'treat' || it.cat === 'acc') && !pet;
  const fav = it.cat === 'treat' && pet && pet.favKnown && PET_FAV[pet.kind] === id;
  return `<button type="button" class="shop-it" data-act="shop-buy" data-k="${id}" data-slot="${slot == null ? '' : slot}" ${c < it.p || need ? 'disabled' : ''} title="${esc(it.d || '')}"><span class="e ${it.anim ? 'a-' + it.anim : ''}">${it.e}</span><b>${esc(it.n)}${fav ? ' ⭐' : ''}</b><span class="xs gold-t b">${owned ? (Object.values(petWear(pet)).includes(id) ? 'getragen ✓' : 'anziehen') : it.p + ' 🪙'}</span>${it.grow ? `<span class="xs muted">${it.grow} Lernpunkte</span>` : it.cat === 'acc' ? `<span class="xs muted">${({ head: 'Kopf', face: 'Gesicht', neck: 'Hals' })[ACC_SLOT[id]] || ''}</span>` : ''}</button>`;
}
function renderShop(tabs) {
  const c = coins(), se = seasonOf(), { mode, slot, tab } = shopState;
  const label = k => k === 'season' ? `${SEASONS[se].cn} ${SEASONS[se].n}` : SHOP_CATS[k].split(' (')[0];
  const items = Object.entries(SHOP).filter(([, it]) => it.cat === tab && (tab !== 'season' || it.season === se));
  const body = `<div class="shop-tabs">${tabs.map(k => `<button type="button" class="${k === tab ? 'on' : ''}" data-act="shop-tab" data-k="${k}">${label(k)}</button>`).join('')}</div>
    <p class="xs muted" style="margin:8px 0">${tab === 'season' ? `Nur im ${SEASONS[se].n} erhältlich.` : SHOP_CATS[tab]}${tab === 'treat' ? ' · Jedes Haustier hat ein Lieblingsessen: +10 Lernpunkte, einmal am Tag.' : ''}</p>
    <div class="shop-grid">${items.map(([id, it]) => shopItemHTML(id, it, c, slot)).join('') || '<div class="empty">Hier ist gerade nichts.</div>'}</div>`;
  const title = `🛍 ${mode === 'place' ? 'Was soll hier hin?' : mode === 'pet' ? 'Für dein Haustier' : 'Garten-Shop'} · ${c} 🪙`;
  if (modalCfg && modalCfg.shop) { $('#mf .modal-head h3').textContent = title; $('#mf .modal-body').innerHTML = body; modalCfg.tabs = tabs; return; }
  openModal({ wide: true, noFoot: true, shop: true, tabs, title, body });
}
A['shop-tab'] = d => { shopState.tab = d.k; renderShop((modalCfg && modalCfg.tabs) || []); };
A['shop-buy'] = (d, el) => {
  const it = SHOP[d.k], g = G(); if (!it) return;
  if (it.cat === 'theme') {
    const key = d.k.slice(3), owned = d.k === 'th_moos' || (g.themes || []).includes(d.k);
    if (!owned) { if (coins() < it.p) { toast('Nicht genug Münzen 🌱'); return; } g.spent += it.p; g.themes = [...(g.themes || []), d.k]; }
    g.theme = key; g.u = Date.now(); save(); closeModal(); render(); toast(`🎨 Gartenstil: ${it.n}`); return;
  }
  if (it.cat === 'acc' && g.pet && (g.pet.acc || []).includes(d.k)) { A['pet-wear']({ k: d.k }); renderShop((modalCfg && modalCfg.tabs) || ['treat', 'acc']); return; }
  if (it.token && it.token(d.k) <= 0) { toast('Lies ein Buch zu Ende, um das freizuschalten 📚'); return; }
  if (it.cat === 'rare' && rareFree(d.k) <= 0) { toast('Diese seltene Pflanze gibt es nur für eine perfekte Woche 🏆'); return; }
  if (it.cat === 'season' && it.season !== seasonOf()) { toast('Nur in seiner Jahreszeit erhältlich.'); return; }
  if (coins() < it.p) { toast('Nicht genug Münzen – lern noch ein bisschen 🌱'); return; }
  if (PLACE_CATS.includes(it.cat)) {
    let slot = d.slot === '' || d.slot == null ? -1 : +d.slot;
    if (slot < 0 || g.plots.some(x => x.slot === slot)) slot = Array.from({ length: g.slots }, (_, i) => i).find(i => !g.plots.some(x => x.slot === i));
    if (slot == null || slot < 0) { toast('Kein freies Feld – erweitere deinen Garten.'); return; }
    g.plots.push({ id: uid(), slot, k: d.k, at: Date.now() });
    if (it.token) { g.bookUsed = g.bookUsed || {}; g.bookUsed[d.k] = (g.bookUsed[d.k] || 0) + 1; }
    if (it.cat === 'rare') { g.rareUsed = g.rareUsed || {}; g.rareUsed[d.k] = (g.rareUsed[d.k] || 0) + 1; }
    toast(it.grow ? `${it.e} gepflanzt – wächst mit deinen nächsten ${it.grow} Lernpunkten` : `${it.e} ${it.n} ${it.cat === 'animal' ? 'zieht ein' : 'aufgestellt'}`);
  } else if (it.cat === 'treat') {
    if (!g.pet) return; const p = g.pet, isFav = PET_FAV[p.kind] === d.k; p.fedOn = today();
    if (isFav) { const first = !p.favKnown; p.favKnown = true; if (p.favDay !== today()) { p.bonus = (p.bonus || 0) + 10; p.favDay = today(); toast(`⭐ ${first ? 'Entdeckt: ' : ''}${p.name}s Lieblingsessen! +10 Lernpunkte`, 4500); } else toast(`${p.name} liebt ${it.n}! ${it.e}💗`); }
    else toast(`${p.name} mampft ${it.n} ${it.e} – lecker!`);
    setTimeout(() => petAnim(isFav ? 'joy spin' : 'joy hop', 1300), 350);
  } else if (it.cat === 'acc') {
    if (!g.pet) return; g.pet.acc = [...new Set([...(g.pet.acc || []), d.k])]; petWear(g.pet)[ACC_SLOT[d.k]] = d.k; toast(`${g.pet.name} trägt jetzt: ${it.e}`);
  }
  g.spent += it.p; g.u = Date.now(); floatEmoji(el, it.e, 3); save(); closeModal(); render();
};

/* =====================  VERSCHIEBEN  ===================== */
let gMove = null;
A['g-move'] = d => { gMove = d.id; closeModal(); render(); toast('Tippe auf das Ziel-Feld (frei oder zum Tauschen) ↔'); };
A['g-move-cancel'] = () => { gMove = null; render(); };
{
  const slot0 = A['g-slot'];
  A['g-slot'] = (d, el) => {
    const g = G(), i = +d.i;
    if (gMove) {
      const a = g.plots.find(x => x.id === gMove), b = g.plots.find(x => x.slot === i);
      if (a && a.slot !== i) { if (b) b.slot = a.slot; a.slot = i; g.u = Date.now(); save(); floatEmoji(el, '✨', 3); }
      gMove = null; render(); return;
    }
    const pl = g.plots.find(x => x.slot === i); if (pl) floatEmoji(el, '✨', 2);
    slot0(d, el);
    if (pl && modalCfg) { const row = $('#mf .row.wrap.mt2'); if (row) row.insertAdjacentHTML('afterbegin', `<button type="button" class="btn btn-ghost" data-act="g-move" data-id="${pl.id}">↔ Verschieben</button>`); }
  };
}

/* =====================  GARTEN-SZENE  ===================== */
function skyHTML(t, se) {
  const stars = t === 'night' ? Array.from({ length: 14 }, (_, i) => `<i class="star" style="left:${(i * 37) % 97}%;top:${(i * 23) % 60}%;animation-delay:-${i * .4}s"></i>`).join('') : '';
  const orb = t === 'night' ? '<span class="moon-orb"></span>' : `<span class="sun-orb ${t}"></span>`;
  const clouds = t === 'night' ? '' : '<i class="cloud c1"></i><i class="cloud c2"></i>';
  const mtn = { spring: '#8FBF9A', summer: '#5E9E6E', autumn: '#B9774A', winter: '#A9B9CF' }[se];
  return `<div class="g-sky">${stars}${orb}${clouds}<svg class="g-mtn" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 L0 38 L50 18 L95 40 L150 8 L205 38 L255 22 L300 44 L350 14 L400 34 L400 60Z" fill="${mtn}" opacity=".55"/><path d="M0 60 L0 48 L70 34 L130 50 L190 30 L260 52 L330 36 L400 50 L400 60Z" fill="${mtn}" opacity=".85"/>${se === 'winter' ? '<path d="M150 8 L140 17 L160 17Z M350 14 L341 22 L359 22Z" fill="#fff"/>' : ''}</svg></div>`;
}
function pathHTML(t) {
  const pi = S.garden && S.garden.pet ? petInfo() : null;
  const stones = Array.from({ length: 9 }, (_, i) => `<i style="left:${4 + i * 11.5}%"></i>`).join('');
  if (!pi) return `<div class="g-path">${stones}</div>`;
  const m = petMood(pi, 'garden'), still = pi.si === 0 || m === 'sleep' || m === 'sad';
  return `<div class="g-path">${stones}<div class="walker ${still ? 'still' : ''}"><div class="walk-in">${petArt(pi, pi.si === 0 ? 46 : 52, 'garden', still ? '' : 'walking')}</div></div></div>`;
}
function uniGarden2() {
  const g = G(), c = coins(), L = levelInfo(), idle = idleDays(), thirsty = idle >= 3 && idle < 99, se = seasonOf(), t = gardenTod(), th = g.theme || 'moos';
  const plants = gardenPlants(), bloom = plants.filter(x => x.it.grow && x.pct >= 100).length, growing = plants.filter(x => x.it.grow && x.pct < 100).length, animals = plants.filter(x => x.it.cat === 'animal').length;
  const tiles = Array.from({ length: g.slots }, (_, i) => {
    const x = plants.find(y => y.pl.slot === i), mv = gMove && x && x.pl.id === gMove;
    if (!x) return `<button class="g-tile empty ${gMove ? 'target' : ''}" data-act="g-slot" data-i="${i}" aria-label="${gMove ? 'Hierhin verschieben' : 'Freies Feld bepflanzen'}">${gMove ? '↓' : '＋'}</button>`;
    const sz = x.it.grow ? (x.pct >= 100 ? (x.it.tree ? 42 : 36) : 24 + Math.round(x.pct / 10)) : 34;
    const anim = x.it.anim || (x.it.grow ? 'sway' : '');
    return `<button class="g-tile ${thirsty && x.it.grow ? 'thirsty' : ''} ${x.it.rare || x.it.token ? 'rare' : ''} ${x.it.grow && x.pct >= 100 && isStar(x.pl.k) ? 'star' : ''} ${anim === 'glow' && (t === 'night' || t === 'dusk') ? 'lit' : ''} ${mv ? 'moving' : ''} ${gMove && !mv ? 'target' : ''}" data-act="g-slot" data-i="${i}" title="${esc(x.it.n)}${x.it.grow ? ' · ' + x.pct + ' %' : ''}"><span class="g-ico a-${anim}" style="font-size:${sz}px;animation-delay:-${(i * .7) % 4}s">${x.ico}</span>${x.it.grow && x.pct < 100 ? `<i class="g-bar"><b style="width:${x.pct}%"></b></i>` : ''}${x.it.grow && x.pct >= 100 && !x.pl.claimed ? '<em class="g-claim">✨</em>' : ''}</button>`;
  }).join('');
  const nextCost = 60 + ((g.slots - 12) / 6) * 60;
  const todTxt = { night: '🌙 Nacht – dein Haustier schläft', dawn: '🌅 Morgen', day: '☀️ Tag', dusk: '🌇 Abend – Laternen leuchten' }[t];
  return `<div class="grid g2">
      ${petCardHTML(false)}
      <div class="card">
        <div class="row between"><h3>🪙 ${c} Münzen</h3><button class="btn btn-gold btn-sm" data-act="shop-open" data-cat="">🛍 Shop</button></div>
        <div class="row" style="gap:10px;margin:10px 0 4px"><span class="seal" style="font-size:12px">${L.cn}</span><div class="grow"><div class="row between xs"><b>Level ${L.lv} · ${L.title}</b><span class="muted">noch ${L.need} 🪙 Erfahrung</span></div>${bar(L.pct)}</div></div>
        <h4 class="mt2" style="margin-bottom:8px">📜 Tagesquests</h4>${questsHTML()}
      </div></div>
    <div class="card">
      <div class="row between wrap"><h3 class="cn">🏯 Mein Zen-Garten 禅园</h3><div class="row wrap" style="gap:6px"><span class="chip c-pink">🌸 ${bloom} in Blüte</span><span class="chip c-jade">🌱 ${growing} wachsen</span>${animals ? `<span class="chip c-gray">🐸 ${animals} Bewohner</span>` : ''}<button class="btn btn-ghost btn-sm" data-act="shop-open" data-cat="theme-tab">🎨 Stil</button>${g.slots < 30 ? `<button class="btn btn-ghost btn-sm" data-act="g-expand">+6 Felder · ${nextCost} 🪙</button>` : ''}</div></div>
      <div class="row wrap mt" style="gap:6px"><span class="chip c-jade cn">${SEASONS[se].cn} ${SEASONS[se].n}</span><span class="chip c-gray">${todTxt}</span><span class="xs muted">${SEASONS[se].tip}</span></div>
      ${gMove ? `<div class="note-box mt row between wrap">↔ Tippe auf ein freies Feld oder ein anderes Feld zum Tauschen.<button class="btn btn-ghost btn-sm" data-act="g-move-cancel">Abbrechen</button></div>` : ''}
      ${thirsty ? `<div class="note-box nb-pink mt">🥀 Dein Garten ist durstig – ${idle} Tage ohne Lernen. Schon 10 Minuten bringen ihn wieder zum Leuchten.</div>` : ''}
      <div class="g-wrap scene mt season-${se} tod-${t} th-${th}">${skyHTML(t, se)}${seasonFx(se)}<div class="g-grid">${tiles}</div>${pathHTML(t)}</div>
      <p class="xs muted mt">Tippe auf ein freies Feld, um zu pflanzen. Auf ein belegtes Feld: Details, Ernten oder ↔ Verschieben. Pflanzen wachsen mit Lernpunkten, die du <b>nach</b> dem Pflanzen sammelst (1 Min Lernen = 1, Karte = ½, Testpunkt = 2).</p></div>
    ${weekChallengeHTML()}
    <div class="card flat"><h4>Wie verdiene ich Münzen? 🪙</h4><div class="row wrap mt" style="gap:6px"><span class="chip c-gray">⏱️ 1 Min Lernzeit = 1</span><span class="chip c-gray">🃏 Karte wiederholt = 2</span><span class="chip c-gray">🎯 Testpunkt = 3 (+10 ab 80 %)</span><span class="chip c-gray">📜 Tagesquests = 10–15</span><span class="chip c-gray">✨ Ernte = 50 % zurück (Saison-Star ×2)</span><span class="chip c-gray">🐲 Prüfungsdrache besiegt = ${BOSS_REWARD}</span></div>
      <p class="xs muted mt">Münzen werden aus deinen echten Lerndaten berechnet – Mogeln geht nicht, Backups funktionieren automatisch mit.</p></div>`;
}
UNI_EXTRA.garden = uniGarden2;
{ const so0 = A['shop-open']; A['shop-open'] = d => { if (d && d.cat === 'theme-tab') { shopState = { mode: 'all', slot: null, tab: 'theme' }; openShop('all', null); shopState.tab = 'theme'; renderShop(['plant', 'deco', 'animal', 'season', 'rare', 'bookdeco', 'treat', 'acc', 'theme']); return; } so0(d); }; }

/* Garten-Startseite: kleines Haustier statt Emoji in der Mini-Vorschau bleibt über petCardHTML(true) */
