/** Low-resolution painted sets. All dimensions are in world pixels. */
export const CITY_W = 768;
export const ROOM_W = 382;
export const MAP_H = 252;

type Ink = CanvasRenderingContext2D;
type Box = [x: number, y: number, width: number, height: number];
export const fixtures: Box[] = [
  [23, 112, 64, 35],
  [98, 102, 49, 23],
  [157, 102, 48, 23],
  [190, 141, 40, 20],
];
const rect = (
  c: Ink,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) => {
  c.fillStyle = color;
  c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
};
function line(
  c: Ink,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  ink: string,
  width = 1,
) {
  const steps = Math.max(1, Math.abs(x2 - x1), Math.abs(y2 - y1));
  for (let i = 0; i <= steps; i++)
    rect(
      c,
      x1 + ((x2 - x1) * i) / steps,
      y1 + ((y2 - y1) * i) / steps,
      width,
      width,
      ink,
    );
}
function poly(c: Ink, points: number[], color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}
function letters(
  c: Ink,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  c.font =
    "bold " + size + 'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  c.textBaseline = "top";
  c.fillStyle = color;
  c.fillText(text, x, y);
}
function numbered(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}
function make(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  return { canvas, c };
}
function lightCone(
  c: Ink,
  x: number,
  y: number,
  bottom: number,
  width: number,
  tint: string,
) {
  c.save();
  const g = c.createLinearGradient(0, y, 0, bottom);
  g.addColorStop(0, tint);
  g.addColorStop(1, "rgba(220,200,160,0)");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - 4, y);
  c.lineTo(x + 4, y);
  c.lineTo(x + width, bottom);
  c.lineTo(x - width, bottom);
  c.closePath();
  c.fill();
  c.restore();
}
function skyline(c: Ink, r: () => number) {
  rect(c, 0, 0, CITY_W, 85, "#344757");
  for (let y = 0; y < 54; y += 5)
    rect(
      c,
      0,
      y,
      CITY_W,
      5,
      ["#273744", "#2b3c47", "#2f404a", "#31454d", "#384b52", "#405156"][
        Math.min(5, Math.floor(y / 9))
      ],
    );
  rect(c, 464, 9, 8, 8, "#a4aaa0");
  rect(c, 467, 8, 4, 1, "#b9bcab");
  rect(c, 463, 11, 1, 4, "#878f88");
  for (let x = 0; x < CITY_W; ) {
    const w = 9 + Math.floor(r() * 20),
      h = 11 + Math.floor(r() * 32),
      y = 57 - h;
    rect(c, x, y, w, h + 8, "#28383e");
    rect(c, x + 2, y - 2, w - 6, 2, "#28383e");
    if (r() > 0.6) rect(c, x + 3, y - 6, 1, 6, "#29383d");
    for (let xx = x + 3; xx < x + w - 2; xx += 5)
      for (let yy = y + 4; yy < 55; yy += 6)
        if (r() > 0.47)
          rect(c, xx, yy, 2, 2, r() > 0.6 ? "#8b8170" : "#41565c");
    x += w + 2 + Math.floor(r() * 5);
  }
}
function pavement(c: Ink, r: () => number) {
  rect(c, 0, 142, CITY_W, 75, "#596164");
  for (let y = 145; y < 215; y += 11) {
    rect(c, 0, y, CITY_W, 1, "#414e54");
    for (let x = (Math.floor(y / 11) % 2) * 13; x < CITY_W; x += 26) {
      rect(c, x, y, 1, 11, "#455158");
      if (r() > 0.25) rect(c, x + 2, y + 1, 22, 1, "#636b6b");
    }
  }
  poly(c, [266, 155, 756, 155, 727, 171, 281, 171], "rgba(16,27,34,.28)");
  rect(c, 0, 211, CITY_W, 3, "#727571");
  rect(c, 0, 214, CITY_W, 4, "#394348");
  rect(c, 0, 218, CITY_W, 34, "#354148");
  rect(c, 0, 219, CITY_W, 3, "#242e34");
  rect(c, 0, 224, CITY_W, 1, "#66716d");
  rect(c, 0, 226, CITY_W, 1, "#6e7062");
  for (let i = 0; i < 265; i++) {
    const x = r() * CITY_W,
      y = 219 + r() * 33;
    rect(c, x, y, 1 + r() * 4, 1, r() > 0.46 ? "#3f4b50" : "#2c373e");
  }
  for (const x of [326, 541, 731]) {
    rect(c, x, 204, 16, 6, "#252f33");
    for (let i = 2; i < 16; i += 3) rect(c, x + i, 205, 1, 4, "#596164");
  }
  for (let x = 310; x < CITY_W; x += 86) rect(c, x, 246, 35, 2, "#787973");
}
function productShelf(
  c: Ink,
  x: number,
  y: number,
  w: number,
  rows: number,
  r: () => number,
  cold: boolean,
) {
  const p = cold
    ? [
        "#7c7880",
        "#a88262",
        "#716456",
        "#649084",
        "#afb1a0",
        "#b9a26e",
        "#ad7064",
      ]
    : [
        "#c88153",
        "#d5be7e",
        "#a9614d",
        "#88a080",
        "#d2c8ac",
        "#82999c",
        "#b79a70",
        "#c29a98",
      ];
  rect(c, x + 3, y + 4, w, rows * 8 + 5, "rgba(18,22,22,.45)");
  rect(c, x, y, w, rows * 8 + 3, cold ? "#344344" : "#574b3e");
  for (let row = 0; row < rows; row++) {
    for (let j = 2; j < w - 3; ) {
      const k = 3 + Math.floor(r() * 4),
        h = 3 + Math.floor(r() * 4),
        base = y + row * 8 + 7;
      rect(c, x + j, base - h, k, h, p[Math.floor(r() * p.length)]);
      if (r() > 0.4)
        rect(c, x + j, base - h + 1, k, 1, cold ? "#afb9ad" : "#e4d7b5");
      if (h > 4 && r() > 0.65)
        rect(c, x + j + 1, base - h - 1, k - 2, 1, "#504a42");
      j += k + 1 + Math.floor(r() * 2);
    }
    rect(c, x, y + row * 8 + 7, w, 2, cold ? "#79918a" : "#a29b7f");
    for (let j = 4; j < w - 2; j += 11)
      rect(c, x + j, y + row * 8 + 8, 3, 1, "#d4c8a1");
  }
  rect(c, x, y, 2, rows * 8 + 3, "#5e625a");
  rect(c, x + w - 2, y, 2, rows * 8 + 3, "#5e625a");
}
function crate(c: Ink, x: number, y: number, w = 12) {
  rect(c, x + 2, y + 2, w, 9, "#333c3b");
  rect(c, x, y, w, 9, "#9e8260");
  rect(c, x, y, w, 2, "#b79a73");
  rect(c, x, y + 5, w, 1, "#77644e");
  rect(c, x + Math.floor(w / 2) - 1, y, 2, 9, "#c0a983");
}
function drawShop(c: Ink, r: () => number, cold: boolean) {
  const wall = cold ? "#626866" : "#9d9380",
    floor = cold ? "#63716d" : "#a99b80";
  rect(c, 6, 15, 278, 194, "#1e2b2e");
  rect(c, 10, 20, 268, 87, wall);
  rect(c, 12, 24, 264, 4, cold ? "#3e4b4d" : "#756e5f");
  rect(c, 12, 29, 264, 4, cold ? "#435c5b" : "#718a75");
  rect(c, 12, 33, 264, 2, cold ? "#728880" : "#dbbc85");
  for (let i = 0; i < 210; i++)
    rect(
      c,
      14 + r() * 260,
      36 + r() * 54,
      1 + r() * 2,
      1,
      cold ? "#586260" : "#938a77",
    );
  rect(c, 11, 86, 268, 7, cold ? "#3e514d" : "#796d59");
  rect(c, 11, 94, 268, 106, floor);
  for (let y = 94; y <= 197; y += 14) {
    rect(c, 12, y, 265, 1, cold ? "#53625e" : "#908873");
    for (let x = 12 + ((y - 94) % 28 === 0 ? 0 : 11); x < 277; x += 22) {
      rect(c, x, y, 1, 14, cold ? "#566661" : "#948a73");
      rect(c, x + 2, y + 2, 17, 1, cold ? "#6b7974" : "#b3a68a");
    }
  }
  // Back-wall refrigerators, their compressors and individual price strips.
  for (let i = 0; i < 3; i++) {
    const x = 21 + i * 25;
    rect(c, x, 43, 24, 47, "#354343");
    rect(c, x + 2, 46, 20, 33, cold ? "#56716e" : "#aac1ad");
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 4; j++) {
        const bx = x + 4 + j * 4,
          by = 51 + k * 9;
        rect(
          c,
          bx,
          by,
          3,
          5,
          ["#ccad70", "#94b2a6", "#a87966", "#ae986e"][Math.floor(r() * 4)],
        );
        rect(c, bx + 1, by - 1, 1, 2, "#c9c5a9");
      }
      rect(c, x + 2, 57 + k * 9, 19, 1, "#415d56");
    }
    line(c, x + 5, 48, x + 15, 72, "rgba(227,245,220,.25)");
    rect(c, x + 18, 60, 1, 10, "#ded7b8");
    rect(c, x + 3, 82, 18, 3, "#646e62");
  }
  productShelf(c, 104, 59, 54, 4, r, cold);
  productShelf(c, 163, 59, 52, 4, r, cold);
  rect(c, 106, 42, 48, 12, "#344e48");
  letters(c, "새봄편의점", 108, 43, 8, "#ead6a5");
  rect(c, 158, 43, 22, 10, "#bc885d");
  letters(c, "SALE", 160, 44, 6, "#efdaa8");
  rect(c, 224, 48, 39, 40, "#4a5a54");
  rect(c, 226, 50, 35, 34, "#9cafa0");
  for (let i = 0; i < 3; i++) {
    rect(c, 228 + i * 11, 52, 8, 28, "#526668");
    rect(c, 229 + i * 11, 54, 6, 2, "#859b91");
  }
  // Till with an aqua digital display, scanner and paper rolls.
  rect(c, 26, 118, 65, 33, "rgba(35,38,30,.33)");
  rect(c, 23, 116, 64, 31, "#68604f");
  rect(c, 23, 111, 64, 22, cold ? "#98a497" : "#c6b899");
  rect(c, 24, 111, 62, 2, "#ddd1ad");
  rect(c, 24, 134, 62, 4, "#566f60");
  rect(c, 24, 139, 62, 5, "#817762");
  rect(c, 32, 112, 14, 6, "#5c6058");
  rect(c, 34, 106, 12, 8, "#263e40");
  rect(c, 36, 107, 8, 4, "#78ad9d");
  rect(c, 48, 118, 11, 5, "#686b5e");
  for (let i = 0; i < 4; i++) rect(c, 49 + i * 2, 119, 1, 2, "#c2bca1");
  rect(c, 67, 112, 12, 8, "#ded2af");
  rect(c, 69, 110, 5, 6, "#9f6b55");
  for (const [x, y, w] of [
    [98, 102, 49],
    [157, 102, 48],
    [190, 141, 40],
  ]) {
    rect(c, x + 4, y + 5, w, 22, "rgba(33,35,30,.28)");
    productShelf(c, x, y, w, 2, r, cold);
    rect(c, x, y + 19, w, 4, "#746c57");
  }
  crate(c, 247, 101);
  crate(c, 251, 110, 17);
  // Wall cutaway and open side door into the alley.
  rect(c, 8, 20, 5, 180, "#394545");
  rect(c, 273, 25, 7, 133, "#344444");
  rect(c, 275, 28, 2, 126, "#707b70");
  rect(c, 271, 156, 10, 3, "#a9aa91");
  rect(c, 270, 194, 11, 7, "#40514a");
  rect(c, 256, 166, 22, 20, cold ? "#445b59" : "#65746a");
  for (let y = 169; y < 185; y += 3)
    rect(c, 258, y, 17, 1, cold ? "#566c66" : "#899282");
  rect(c, 8, 199, 272, 7, "#35423f");
  rect(c, 13, 198, 255, 2, "#728277");
  rect(c, 8, 202, 272, 2, cold ? "#526d66" : "#a78c66");
  // Encased strip-light fixtures, left on emergency power after the alert.
  for (const x of [40, 119, 199]) {
    rect(c, x, 20, 37, 6, "#535c56");
    rect(c, x + 3, 21, 31, 3, cold && x !== 119 ? "#748680" : "#f9e4ad");
    if (!cold || x === 119)
      lightCone(
        c,
        x + 18,
        25,
        132,
        47,
        cold ? "rgba(170,213,186,.11)" : "rgba(255,221,153,.18)",
      );
  }
  for (let i = 0; i < 5; i++) {
    rect(c, 15 + i * 50, 197, 30, 1, "#a4b6a2");
  }
  // A handwritten shift memo, receipt roll and the counter's power lead.
  rect(c, 70, 119, 8, 5, "#e0cfa5");
  rect(c, 71, 120, 5, 1, "#9a8c70");
  rect(c, 71, 122, 4, 1, "#b5a382");
  line(c, 38, 114, 43, 117, "#5f655b");
  line(c, 43, 117, 48, 117, "#5f655b");
  rect(c, 57, 109, 5, 8, "#726f5f");
  rect(c, 57, 108, 5, 3, "#cfc7a6");
  rect(c, 58, 109, 3, 1, "#9e9b84");
  rect(c, 43, 137, 16, 6, "#53655b");
  rect(c, 45, 138, 12, 3, "#c4baa0");
  rect(c, 48, 139, 7, 1, "#8e8f79");
  // Endcap price signs, individual shelf tags and bottled water.
  for (const [sx, sy] of [
    [99, 106],
    [158, 106],
    [190, 146],
  ]) {
    rect(c, sx + 11, sy + 12, 9, 3, "#dbc691");
    rect(c, sx + 13, sy + 13, 5, 1, "#b67f60");
  }
  rect(c, 222, 121, 12, 10, "#5f7770");
  rect(c, 222, 123, 12, 5, "#84968a");
  for (let i = 0; i < 4; i++) {
    const px = 222 + i * 3;
    rect(c, px, 120, 2, 4, "#9db7a9");
    rect(c, px, 119, 2, 1, "#d1cdb1");
  }
  // Small worn grout and tile chips stay in clusters rather than random points.
  for (const [tx, ty] of [
    [50, 169],
    [106, 150],
    [170, 177],
    [230, 187],
    [73, 187],
    [225, 134],
  ]) {
    line(c, tx, ty, tx + 3, ty - 1, cold ? "#596c65" : "#938c77");
    rect(c, tx + 4, ty - 2, 2, 1, cold ? "#6d7b73" : "#b6aa8d");
  }
  for (const base of [95, 154, 214]) {
    rect(c, base, 60, 2, 28, "rgba(31,42,34,.15)");
  }
  for (const [sx, sy, sw] of [
    [98, 125, 49],
    [157, 125, 48],
    [190, 164, 40],
    [23, 147, 64],
  ]) {
    poly(
      c,
      [sx, sy, sx + sw, sy, sx + sw + 6, sy + 4, sx + 7, sy + 4],
      "rgba(41,42,32,.19)",
    );
  }
}
function facade(
  c: Ink,
  x: number,
  y: number,
  w: number,
  body: string,
  r: () => number,
  kind: number,
) {
  rect(c, x, y, w, 158 - y, body);
  rect(c, x, y - 3, w, 5, "#29363a");
  rect(c, x + 1, y - 4, w - 3, 1, "#718079");
  rect(c, x + 2, y + 4, 2, 145 - y, "rgba(195,192,156,.18)");
  for (let yy = y + 5; yy < 103; yy += 8) {
    rect(c, x + 3, yy, w - 7, 1, "rgba(30,39,39,.18)");
    for (let xx = x + 6 + (yy % 16 ? 0 : 8); xx < x + w - 4; xx += 16)
      rect(c, xx, yy - 6, 1, 6, "rgba(30,39,39,.12)");
  }
  for (let xx = x + 8; xx < x + w - 8; xx += 24) {
    rect(c, xx, y + 11, 17, 18, "#344345");
    rect(c, xx + 1, y + 12, 15, 14, r() > 0.54 ? "#889284" : "#4d6466");
    rect(c, xx + 8, y + 11, 2, 16, "#4a534e");
    rect(c, xx - 1, y + 27, 19, 2, "#849082");
    if (r() > 0.65)
      for (let yy = y + 15; yy < y + 25; yy += 3)
        rect(c, xx + 2, yy, 13, 1, "#566660");
  }
  rect(c, x + 3, 148, w - 7, 11, "#344344");
  if (kind === 0) {
    rect(c, x + 6, 86, w - 11, 18, "#566c61");
    rect(c, x + 7, 86, w - 13, 1, "#94a58e");
    letters(c, "세탁 · 수선", x + 11, 89, 9, "#d4d2af");
    rect(c, x + 8, 106, w - 16, 42, "#414c49");
    for (let yy = 108; yy < 148; yy += 4)
      rect(c, x + 9, yy, w - 18, 1, "#717a6e");
    rect(c, x + w - 8, 55, 4, 89, "#879086");
    rect(c, x + w - 9, 72, 6, 2, "#4e5856");
  } else if (kind === 1) {
    rect(c, x + 6, 91, w - 11, 16, "#574e46");
    letters(c, "은하 철물", x + 10, 93, 10, "#c8ad86");
    rect(c, x + 10, 108, w - 20, 40, "#323e40");
    rect(c, x + 12, 110, w - 24, 23, "#596762");
    for (let xx = x + 18; xx < x + w - 12; xx += 13)
      rect(c, xx, 110, 2, 38, "#384546");
    for (let i = 0; i < 4; i++) crate(c, x + 5 + i * 9, 143, 11);
  } else {
    rect(c, x + 6, 92, w - 12, 14, "#506167");
    letters(c, "동원상가", x + 10, 93, 10, "#abb8a7");
    rect(c, x + 8, 108, w - 16, 39, "#3f5053");
    for (let yy = 109; yy < 147; yy += 4)
      rect(c, x + 9, yy, w - 18, 1, "#65716d");
  }
  for (let i = 0; i < 18; i++)
    rect(
      c,
      x + 4 + r() * (w - 8),
      y + 3 + r() * (152 - y),
      1 + r() * 3,
      1,
      "rgba(22,33,32,.18)",
    );
}
function drawStreet(c: Ink, r: () => number) {
  facade(c, 284, 46, 81, "#677370", r, 0);
  facade(c, 367, 34, 74, "#726e61", r, 1);
  facade(c, 445, 52, 79, "#697975", r, 2);
  facade(c, 527, 39, 84, "#716f64", r, 0);
  facade(c, 618, 55, 51, "#61726e", r, 2);
  facade(c, 720, 47, 49, "#686961", r, 1);
  // Utility cabinets, pipes, street poles and sagging rooftop cables.
  for (const x of [357, 514, 607]) {
    rect(c, x - 8, 122, 10, 20, "#4a5654");
    rect(c, x - 7, 123, 8, 17, "#7d8479");
    rect(c, x - 6, 126, 6, 1, "#4f5e59");
    rect(c, x - 6, 128, 6, 1, "#4f5e59");
    rect(c, x - 1, 130, 1, 4, "#4e5651");
  }
  for (const x of [305, 483, 642]) {
    rect(c, x, 42, 3, 117, "#354044");
    rect(c, x + 1, 44, 1, 108, "#68746d");
    rect(c, x - 5, 45, 13, 2, "#344044");
    rect(c, x - 3, 41, 2, 5, "#67726a");
    rect(c, x + 4, 41, 2, 5, "#687871");
    rect(c, x - 2, 106, 7, 14, "#9a9b81");
    rect(c, x - 1, 107, 4, 4, "#7f7564");
    rect(c, x - 1, 114, 4, 1, "#6f7367");
  }
  for (const [a, b] of [
    [278, 305],
    [305, 483],
    [483, 642],
    [642, 767],
  ]) {
    for (let j = 0; j < 2; j++) {
      let py = 43 + j * 4;
      for (let xx = a + 1; xx <= b; xx++) {
        const t = (xx - a) / (b - a),
          yy = Math.floor(43 + j * 4 + 11 * 4 * t * (1 - t));
        line(c, xx - 1, py, xx, yy, "#273637");
        py = yy;
      }
    }
  }
  rect(c, 461, 114, 13, 25, "#39524c");
  rect(c, 462, 115, 11, 23, "#989c83");
  letters(c, "약", 462, 116, 10, "#5a7669");
  rect(c, 576, 71, 15, 23, "#2b3c3a");
  rect(c, 578, 73, 11, 18, "#b8a176");
  letters(c, "24", 579, 77, 7, "#62574d");
  // Below-grade stairwell cut into the streetside building.
  rect(c, 666, 81, 56, 78, "#394b4e");
  rect(c, 663, 79, 61, 6, "#768479");
  rect(c, 670, 94, 47, 61, "#26363b");
  rect(c, 672, 98, 43, 56, "#192a31");
  rect(c, 668, 85, 52, 12, "#46675c");
  letters(c, "지하 대피소", 674, 86, 8, "#cfdbb7");
  for (let i = 0; i < 6; i++) {
    const y = 131 + i * 4;
    rect(c, 674 - i, y, 38 + i * 2, 3, i % 2 ? "#62716d" : "#566864");
    rect(c, 674 - i, y, 38 + i * 2, 1, "#849085");
  }
  line(c, 668, 153, 678, 119, "#9ba59a", 2);
  line(c, 715, 153, 706, 119, "#9ba59a", 2);
  rect(c, 689, 100, 8, 3, "#c9ddaf");
  rect(c, 686, 160, 12, 17, "#858a74");
  for (let y = 161; y < 175; y += 4)
    for (let x = 688; x < 697; x += 4) rect(c, x, y, 2, 2, "#b7aa78");
  // Direction sign and small, faded crosswalk beside the shuttered storefronts.
  for (let s = 0; s < 4; s++) rect(c, 390 + s * 9, 227, 5, 17, "#858778");
  rect(c, 466, 141, 2, 19, "#42514c");
  rect(c, 449, 132, 33, 11, "#3e6254");
  letters(c, "대피소 ›", 451, 133, 7, "#cee1bc");
  for (const x of [306, 531, 635]) {
    rect(c, x, 155, 7, 5, "#786250");
    rect(c, x + 1, 153, 5, 3, "#8c7c64");
    rect(c, x, 148, 2, 7, "#4b6657");
    rect(c, x + 2, 145, 2, 10, "#6a7b61");
    rect(c, x + 4, 150, 3, 5, "#54745f");
  }
}
export function cityArt(cold: boolean) {
  const { canvas, c } = make(CITY_W, MAP_H),
    r = numbered(8752);
  skyline(c, r);
  pavement(c, r);
  drawStreet(c, r);
  drawShop(c, r, cold);
  return canvas;
}
export function roomArt(mode: "shelter" | "blackout" | "restored" | "night") {
  const { canvas, c } = make(ROOM_W, MAP_H),
    r = numbered(429);
  const low = mode === "blackout" || mode === "night";
  rect(c, 0, 0, ROOM_W, MAP_H, "#263638");
  rect(c, 6, 20, 371, 202, "#384744");
  rect(c, 10, 26, 363, 85, low ? "#4b5c59" : "#6a786f");
  for (let y = 34; y < 104; y += 10) {
    rect(c, 11, y, 362, 1, "rgba(24,39,38,.23)");
    for (let x = 12 + (y % 20 ? 0 : 12); x < 372; x += 24)
      rect(c, x, y, 1, 9, "rgba(35,44,42,.21)");
  }
  rect(c, 10, 85, 363, 7, low ? "#38524c" : "#4e6c5d");
  rect(c, 10, 92, 363, 2, "#959980");
  rect(c, 10, 106, 363, 101, low ? "#54635e" : "#768075");
  for (let y = 107; y < 204; y += 13) {
    rect(c, 10, y, 363, 1, low ? "#4a5653" : "#68716a");
    for (let x = 11 + ((y - 107) % 26 ? 0 : 13); x < 372; x += 25)
      rect(c, x, y, 1, 13, low ? "#485b55" : "#69746a");
  }
  for (let i = 0; i < 230; i++)
    rect(
      c,
      11 + r() * 358,
      110 + r() * 90,
      1 + r() * 3,
      1,
      "rgba(32,46,38,.10)",
    );
  for (let x = 16; x < 370; x += 92) {
    rect(c, x, 29, 4, 76, "#414f4b");
    rect(c, x + 1, 28, 2, 76, "#889184");
    rect(c, x - 2, 49, 8, 3, "#58635a");
  }
  for (let y = 17; y < 26; y += 5) {
    rect(c, 5, y, 371, 3, "#6f796d");
    rect(c, 6, y + 2, 370, 1, "#36453f");
  }
  // Stairs, numbered door and wall map.
  rect(c, 20, 44, 51, 65, "#344543");
  rect(c, 23, 47, 44, 59, "#263636");
  for (let i = 0; i < 6; i++) {
    rect(c, 25, 77 + i * 5, 39, 4, "#63736a");
    rect(c, 25, 77 + i * 5, 39, 1, "#98a18a");
  }
  rect(c, 29, 32, 34, 10, "#456852");
  letters(c, "출입구", 36, 33, 7, "#d5dcba");
  rect(c, 87, 44, 33, 29, "#40594f");
  rect(c, 89, 46, 29, 24, "#b5b69d");
  line(c, 93, 62, 111, 54, "#7b9581", 2);
  line(c, 96, 51, 96, 65, "#8b9a81", 2);
  rect(c, 106, 54, 3, 3, "#b97e59");
  rect(c, 132, 43, 55, 15, "#394c47");
  letters(c, "B1   대피 구역", 136, 46, 8, "#d0ceb0");
  // Battery box, switchboard, cable and a tabletop radio.
  rect(c, 281, 43, 34, 42, "#3d514c");
  rect(c, 283, 45, 30, 37, "#798679");
  rect(c, 287, 49, 10, 8, "#4e5f55");
  rect(c, 288, 50, 4, 3, mode === "restored" ? "#c3bd73" : "#ac8068");
  for (let x = 286; x < 309; x += 4) {
    rect(c, x, 66, 2, 7, "#52615a");
    rect(c, x, 74, 2, 1, "#b8b9a3");
  }
  rect(c, 303, 49, 6, 8, "#56645b");
  rect(c, 305, 49, 2, 3, "#cab58f");
  line(c, 315, 55, 337, 55, "#394c48", 2);
  line(c, 337, 55, 337, 25, "#394c48", 2);
  for (const x of [80, 176, 259]) {
    rect(c, x, 23, 37, 5, "#374841");
    rect(c, x + 3, 24, 31, 2, low ? "#7f8e7c" : "#e0d5a2");
    if (!low) lightCone(c, x + 18, 27, 150, 50, "rgba(234,217,156,.17)");
  }
  // Communal bench and blankets, seats show through behind the residents.
  for (const x of [76, 198]) {
    rect(c, x + 3, 98, 48, 12, "rgba(28,37,30,.25)");
    rect(c, x, 91, 49, 5, "#8d8067");
    rect(c, x, 97, 49, 6, "#88795e");
    rect(c, x, 98, 49, 1, "#aa9a77");
    rect(c, x + 3, 102, 3, 6, "#4e5348");
    rect(c, x + 43, 102, 3, 6, "#4e5348");
  }
  rect(c, 203, 93, 18, 8, "#677b79");
  rect(c, 203, 95, 18, 2, "#8d9d8b");
  rect(c, 224, 96, 9, 5, "#a49473");
  // Stores and six-packs of water along the wall.
  for (const [x, y] of [
    [327, 87],
    [342, 87],
    [333, 78],
    [348, 95],
    [321, 96],
  ])
    crate(c, x, y, 16);
  for (let i = 0; i < 3; i++) {
    const x = 22 + i * 9;
    rect(c, x, 160, 8, 18, "#536d70");
    rect(c, x + 1, 157, 6, 4, "#708e8c");
    rect(c, x + 2, 155, 4, 2, "#b7bc9f");
    rect(c, x + 2, 166, 5, 4, "#93a9a0");
    rect(c, x + 1, 173, 6, 2, "#809996");
  }
  // Trestle table with radio, notebook, enamel mugs and a lantern.
  rect(c, 125, 147, 71, 15, "rgba(29,40,32,.33)");
  rect(c, 123, 133, 71, 17, "#9b8b6b");
  rect(c, 123, 133, 71, 2, "#bbab88");
  rect(c, 125, 150, 3, 8, "#596055");
  rect(c, 189, 150, 3, 8, "#596055");
  rect(c, 129, 133, 20, 10, "#3c4944");
  rect(c, 131, 134, 7, 4, "#8d9c86");
  rect(c, 139, 135, 8, 2, "#b3ab85");
  for (let x = 131; x < 144; x += 3) rect(c, x, 140, 1, 2, "#747f6e");
  line(c, 132, 132, 138, 123, "#adb5a5");
  rect(c, 160, 137, 12, 6, "#d5c9a8");
  rect(c, 166, 137, 1, 6, "#978c79");
  rect(c, 175, 137, 4, 4, "#aebaae");
  if (mode === "restored") {
    rect(c, 184, 135, 7, 4, "#e4ce94");
    lightCone(c, 185, 136, 179, 37, "rgba(246,211,133,.3)");
  }
  // Sleeping mats, bags and walls below the cutaway edge.
  for (const x of [244, 273, 302]) {
    rect(c, x + 2, 155, 22, 39, "#4d5d56");
    rect(c, x, 153, 22, 38, "#8d8971");
    rect(c, x + 1, 153, 20, 8, "#bbb198");
    rect(c, x + 1, 164, 20, 25, x === 273 ? "#788e84" : "#77838a");
    for (let y = 167; y < 186; y += 7)
      rect(c, x + 2, y, 18, 1, "rgba(55,69,66,.23)");
  }
  rect(c, 12, 205, 359, 6, "#3b4d47");
  rect(c, 13, 205, 357, 2, "#788274");
  for (const x of [11, 189, 366]) {
    rect(c, x, 24, 4, 81, "#3b4e47");
    rect(c, x, 24, 1, 80, "#7b877a");
  }
  // Emergency provisions, exchange notes and traces of earlier use.
  rect(c, 122, 62, 15, 20, "#6a7365");
  rect(c, 123, 61, 12, 19, "#c8c6a6");
  rect(c, 125, 64, 8, 2, "#a06e58");
  for (let y = 69; y < 78; y += 3) rect(c, 125, y, 7, 1, "#87927f");
  rect(c, 139, 68, 6, 11, "#a9b3a0");
  rect(c, 140, 71, 4, 1, "#75887c");
  rect(c, 140, 74, 4, 1, "#75887c");
  for (const y of [76, 82, 88]) {
    rect(c, 326, y, 8, 2, "#b0a189");
    rect(c, 328, y, 1, 2, "#6c6b57");
  }
  for (const [x, y] of [
    [240, 154],
    [274, 190],
    [303, 185],
  ]) {
    rect(c, x, y, 7, 4, "#565e53");
    rect(c, x + 1, y - 1, 5, 1, "#727c6b");
  }
  rect(c, 346, 134, 16, 7, "#465953");
  rect(c, 348, 132, 12, 7, "#7c7964");
  rect(c, 348, 134, 12, 1, "#a1997d");
  rect(c, 354, 130, 3, 2, "#5b6559");
  // A first-aid cabinet and insulated heat pipes mark the underground setting.
  rect(c, 239, 50, 18, 18, "#3d514b");
  rect(c, 240, 50, 16, 16, "#bbc0a8");
  rect(c, 245, 54, 5, 8, "#a46e5b");
  rect(c, 243, 56, 9, 4, "#a46e5b");
  for (const [tx, ty] of [
    [22, 118],
    [77, 169],
    [195, 181],
    [218, 147],
    [315, 120],
  ]) {
    line(c, tx, ty, tx + 4, ty + 1, "#626e62");
    rect(c, tx + 5, ty + 1, 2, 1, "#899182");
  }
  poly(c, [123, 149, 194, 149, 202, 155, 131, 155], "rgba(26,39,31,.14)");
  if (low) {
    rect(c, 7, 26, 366, 176, "rgba(13,32,39,.27)");
    rect(c, 28, 32, 6, 3, "#bd9a6c");
    lightCone(c, 30, 35, 125, 36, "rgba(240,185,113,.14)");
  }
  return canvas;
}

export type Person = "player" | "customer" | "technician" | "resident";
export type Facing = "down" | "up" | "left" | "right";
export function personArt(role: Person, face: Facing, step: number) {
  const { canvas, c } = make(17, 26);
  const p: Record<Person, [string, string, string, string, string]> = {
    player: ["#378078", "#80ad97", "#263d42", "#342e2e", "#d7aa88"],
    customer: ["#b58348", "#dab165", "#394852", "#433935", "#d7ab87"],
    technician: ["#596d7d", "#8e9ea0", "#333f46", "#504f45", "#c79f80"],
    resident: ["#846d72", "#a88a87", "#404849", "#454240", "#bd9d87"],
  };
  const [cloth, hi, pants, hair, skin] = p[role],
    left = face === "left",
    side = left || face === "right",
    back = face === "up";
  const dx = left ? -1 : face === "right" ? 1 : 0,
    bob = step === 1 ? 0 : step === 2 ? 1 : 0;
  rect(c, 2, 23, 13, 2, "rgba(16,27,28,.38)");
  rect(c, 4, 22, 10, 4, "rgba(16,27,28,.20)");
  c.save();
  c.translate(0, bob);
  const s1 = step === 1 ? -1 : step === 2 ? 1 : 0,
    s2 = -s1;
  rect(c, 5, 17, 3, 6 + s1, pants);
  rect(c, 9, 17, 3, 6 + s2, pants);
  rect(c, 4 + dx, 22 + s1, 4, 2, "#273436");
  rect(c, 9 + dx, 22 + s2, 4, 2, "#273436");
  rect(c, 4, 10, 9, 9, cloth);
  rect(c, 3, 12, 3, 6, cloth);
  rect(c, 11, 12, 3, 6, cloth);
  rect(c, 3, 16, 2, 2, skin);
  rect(c, 12, 16, 2, 2, skin);
  rect(c, 5, 10, 7, 1, hi);
  rect(c, 4, 18, 9, 1, "#47554e");
  if (role === "player") {
    rect(c, 4, 11, 2, 6, "#345b58");
    rect(c, 7, 13, 5, 3, back ? "#b7ba9b" : "#54716c");
    if (!back) rect(c, 9, 13, 3, 1, "#dedac1");
  } else if (role === "customer") {
    rect(c, 3, 10, 10, 2, "#9b7547");
    rect(c, 5, 11, 6, 1, hi);
    if (back || side) {
      rect(c, 5, 12, 6, 6, "#785c47");
      rect(c, 6, 12, 4, 2, "#99815c");
    }
  } else if (role === "technician") {
    rect(c, 4, 12, 9, 2, "#c2b589");
    rect(c, 7, 10, 2, 8, "#596562");
  }
  if (side) {
    rect(c, 7 + dx, 12, 3, 6, cloth);
    rect(c, 7 + dx, 17, 3, 2, skin);
  }
  rect(c, 5 + dx, 3, 7, 7, hair);
  rect(c, 4 + dx, 4, 9, 4, hair);
  if (!back) {
    rect(c, 5 + dx, 6, 7, 4, skin);
    rect(c, 7 + dx, 9, 4, 2, skin);
    rect(c, 4 + dx, 5, 2, 3, hair);
    rect(c, 6 + dx, 5, 5, 1, hair);
    if (side) {
      rect(c, left ? 4 : 12, 7, 1, 2, skin);
      rect(c, left ? 5 : 11, 7, 1, 1, "#4d4941");
    } else {
      rect(c, 6, 7, 1, 1, "#544a40");
      rect(c, 10, 7, 1, 1, "#544a40");
    }
  } else {
    rect(c, 5, 6, 8, 3, hair);
    rect(c, 7, 9, 4, 1, skin);
  }
  if (role === "technician") {
    rect(c, 4 + dx, 3, 9, 3, "#a69c78");
    rect(c, 4 + dx, 5, 10, 1, "#d1bf8f");
  }
  if (role === "customer") {
    rect(c, 4 + dx, 4, 2, 6, hair);
    if (back) rect(c, 8, 8, 4, 3, hair);
  }
  c.restore();
  return canvas;
}
