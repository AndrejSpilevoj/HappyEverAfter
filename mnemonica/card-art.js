// ===== Vector playing cards drawn in code (no image files needed) =====
const RED = "#c8102e", BLK = "#1b1b1b", BLUE = "#1f4e9c", GOLD = "#e3b23c", SKIN = "#f4d4b2";
const SERIF = "'Playfair Display', 'Bodoni 72', Didot, Georgia, 'Times New Roman', serif";
document.body.insertAdjacentHTML("afterbegin",
 '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
 '<symbol id="s-H" viewBox="0 0 100 100"><path d="M50 94 C14 66 2 46 2 28 C2 12 14 3 28 3 C39 3 47 9 50 18 C53 9 61 3 72 3 C86 3 98 12 98 28 C98 46 86 66 50 94Z"/></symbol>' +
 '<symbol id="s-D" viewBox="0 0 100 100"><path d="M50 2 C60 25 76 40 92 50 C76 60 60 75 50 98 C40 75 24 60 8 50 C24 40 40 25 50 2Z"/></symbol>' +
 '<symbol id="s-S" viewBox="0 0 100 100"><path d="M50 2 C58 24 96 42 96 64 C96 80 82 88 68 84 C62 82 58 79 55 75 C56 87 60 94 70 98 L30 98 C40 94 44 87 45 75 C42 79 38 82 32 84 C18 88 4 80 4 64 C4 42 42 24 50 2Z"/></symbol>' +
 '<symbol id="s-C" viewBox="0 0 100 100"><circle cx="50" cy="27" r="23"/><circle cx="25" cy="63" r="23"/><circle cx="75" cy="63" r="23"/><path d="M50 50 C49 78 45 92 33 98 L67 98 C55 92 51 78 50 50Z"/></symbol>' +
 '</defs></svg>');

function pip(s, cx, cy, size, col, flip) {
  const t = flip ? ' transform="rotate(180 ' + cx + ' ' + cy + ')"' : "";
  return '<use href="#s-' + s + '" x="' + (cx - size / 2) + '" y="' + (cy - size / 2) +
         '" width="' + size + '" height="' + size + '" fill="' + col + '"' + t + '/>';
}

const PIPS = (() => {
  const L = 82, C = 125, R = 168;
  const six = [[L,80],[R,80],[L,175],[R,175],[L,270],[R,270]];
  const four = [[L,78],[R,78],[L,142],[R,142],[L,208],[R,208],[L,272],[R,272]];
  return {
    "2": [[C,80],[C,270]],
    "3": [[C,80],[C,175],[C,270]],
    "4": [[L,80],[R,80],[L,270],[R,270]],
    "5": [[L,80],[R,80],[C,175],[L,270],[R,270]],
    "6": six,
    "7": six.concat([[C,127]]),
    "8": six.concat([[C,127],[C,223]]),
    "9": four.concat([[C,175]]),
    "10": four.concat([[C,110],[C,240]])
  };
})();

function courtHalf(r, s, col) {
  const robe = (s === "H" || s === "D") ? RED : BLUE;
  const trim = (s === "H" || s === "D") ? BLUE : RED;
  let g = "";
  // item in hand
  if (r === "K") g += '<line x1="76" y1="176" x2="76" y2="92" stroke="#444" stroke-width="4"/><line x1="66" y1="126" x2="86" y2="126" stroke="' + GOLD + '" stroke-width="5"/><path d="M76 84 L72 94 L80 94Z" fill="#999"/>';
  if (r === "Q") g += '<line x1="76" y1="176" x2="76" y2="118" stroke="#2f7d32" stroke-width="3"/><circle cx="76" cy="112" r="9" fill="' + col + '" stroke="#222" stroke-width="1"/><circle cx="76" cy="112" r="3.5" fill="' + GOLD + '"/>';
  if (r === "J") g += '<line x1="176" y1="176" x2="176" y2="88" stroke="#444" stroke-width="3.5"/><path d="M176 88 L166 104 L176 100 L186 104Z" fill="#b9b9b9" stroke="#555" stroke-width="1"/>';
  // robe
  g += '<path d="M62 175 L68 150 Q82 134 108 130 L142 130 Q168 134 182 150 L188 175Z" fill="' + robe + '" stroke="#222" stroke-width="1.3"/>';
  g += '<path d="M125 134 L125 175" stroke="' + GOLD + '" stroke-width="12"/><path d="M80 175 Q86 150 100 142" fill="none" stroke="' + trim + '" stroke-width="5"/><path d="M170 175 Q164 150 150 142" fill="none" stroke="' + trim + '" stroke-width="5"/>';
  // hair behind face
  if (r === "Q") g += '<path d="M104 88 Q90 120 98 152 L114 142 L111 100Z" fill="#a9651f" stroke="#4a2a0c" stroke-width="1"/><path d="M146 88 Q160 120 152 152 L136 142 L139 100Z" fill="#a9651f" stroke="#4a2a0c" stroke-width="1"/>';
  if (r === "J") g += '<path d="M104 90 Q96 112 102 128 L114 112Z" fill="#6b3f1d" stroke="#3a210e" stroke-width="1"/><path d="M146 90 Q154 112 148 128 L136 112Z" fill="#6b3f1d" stroke="#3a210e" stroke-width="1"/>';
  // neck + face
  g += '<rect x="117" y="120" width="16" height="14" fill="' + SKIN + '"/>';
  g += '<ellipse cx="125" cy="102" rx="18" ry="22" fill="' + SKIN + '" stroke="#5a3a1a" stroke-width="1.2"/>';
  // collar
  g += '<path d="M104 136 Q125 150 146 136 L150 146 Q125 160 100 146Z" fill="#fbf7ea" stroke="#222" stroke-width="1"/>';
  // beard / moustache for king
  if (r === "K") g += '<path d="M107 104 Q108 138 125 144 Q142 138 143 104 Q135 124 125 124 Q115 124 107 104Z" fill="#dcdcdc" stroke="#777" stroke-width="1"/><path d="M114 114 Q125 108 136 114 Q125 118 114 114Z" fill="#cfcfcf" stroke="#777" stroke-width=".8"/>';
  // features
  g += '<circle cx="118" cy="97" r="1.9" fill="#111"/><circle cx="132" cy="97" r="1.9" fill="#111"/>' +
       '<path d="M113 92 Q118 89 122 92 M128 92 Q132 89 137 92" fill="none" stroke="#4a2a0c" stroke-width="1.2"/>' +
       '<path d="M125 99 L122.5 109 L127.5 109" fill="none" stroke="#8a5a30" stroke-width="1.1"/>';
  if (r !== "K") g += '<path d="M119 116 Q125 120 131 116" fill="none" stroke="#b03030" stroke-width="1.4"/>';
  // headwear
  if (r === "K") g += '<path d="M104 84 L101 58 L113 70 L125 54 L137 70 L149 58 L146 84Z" fill="' + GOLD + '" stroke="#7a5a10" stroke-width="1.3"/><circle cx="125" cy="72" r="3.4" fill="' + RED + '"/><circle cx="110" cy="78" r="2.4" fill="' + BLUE + '"/><circle cx="140" cy="78" r="2.4" fill="' + BLUE + '"/>';
  if (r === "Q") g += '<path d="M106 84 L104 64 L115 74 L125 60 L135 74 L146 64 L144 84Z" fill="' + GOLD + '" stroke="#7a5a10" stroke-width="1.3"/><circle cx="125" cy="74" r="3" fill="' + RED + '"/><circle cx="115" cy="80" r="2" fill="#fff"/><circle cx="135" cy="80" r="2" fill="#fff"/>';
  if (r === "J") g += '<path d="M103 86 Q106 60 128 62 Q148 64 147 86 Q125 78 103 86Z" fill="' + robe + '" stroke="#222" stroke-width="1.2"/><path d="M138 66 Q166 48 174 80 Q156 68 140 74Z" fill="' + GOLD + '" stroke="#7a5a10" stroke-width="1"/>';
  // suit mark
  g += pip(s, r === "J" ? 78 : 172, 150, 22, col, false);
  return g;
}

function cardSVG(code) {
  const m = String(code).toUpperCase().match(/^(10|[2-9JQKA])([CDHS])$/);
  if (!m) return "";
  const r = m[1], s = m[2];
  const col = (s === "H" || s === "D") ? RED : BLK;
  const ten = r === "10";
  const corner =
    '<text x="30" y="54" text-anchor="middle" font-family="' + SERIF + '" font-weight="700" font-size="' + (ten ? 36 : 44) + '"' +
    (ten ? ' letter-spacing="-3"' : "") + ' fill="' + col + '">' + r + "</text>" + pip(s, 30, 82, 26, col, false);
  let body = "";
  if (r === "A") {
    body = pip(s, 125, 175, s === "S" ? 120 : 92, col, false);
  } else if ("JQK".includes(r)) {
    body = '<rect x="58" y="55" width="134" height="240" rx="4" fill="#fffdf5" stroke="' + col + '" stroke-width="1.6"/>' +
           '<g>' + courtHalf(r, s, col) + '</g>' +
           '<g transform="rotate(180 125 175)">' + courtHalf(r, s, col) + '</g>' +
           '<line x1="58" y1="175" x2="192" y2="175" stroke="' + col + '" stroke-width="1"/>';
  } else {
    const size = ten ? 42 : 46;
    body = PIPS[r].map(p => pip(s, p[0], p[1], size, col, p[1] > 175)).join("");
  }
  return '<svg viewBox="0 0 250 350" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">' +
    '<rect x="2" y="2" width="246" height="346" rx="16" fill="#fbf7ea" stroke="#b9b095" stroke-width="2"/>' +
    corner + '<g transform="rotate(180 125 175)">' + corner + "</g>" + body + "</svg>";
}
