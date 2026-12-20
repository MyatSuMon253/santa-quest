const white = "#fff9e8",
  gold = "#ffca39",
  red = "#ed3649",
  ink = "#151431";
export function painter(c: CanvasRenderingContext2D) {
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string | CanvasGradient,
  ) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function disk(x: number, y: number, r: number, color: string) {
    for (let i = -r; i <= r; i++) {
      let w = Math.round(Math.sqrt(r * r - i * i));
      rect(x - w, y + i, w * 2 + 1, 1, color);
    }
  }
  function star(x: number, y: number, r: number, color = gold) {
    rect(x - r, y, 2 * r + 1, 1, color);
    rect(x, y - r, 1, 2 * r + 1, color);
    if (r >= 3) rect(x - 1, y - 1, 3, 3, white);
  }
  function santa(x: number, y: number) {
    c.save();
    c.translate(x, y);
    disk(0, 2, 8, ink);
    disk(0, 3, 7, "#c7dcff");
    disk(0, 4, 6, white);
    rect(-6, -3, 13, 7, "#ffb489");
    rect(-4, 0, 2, 2, ink);
    rect(3, 0, 2, 2, ink);
    rect(-6, 2, 3, 2, "#f27a70");
    rect(4, 2, 3, 2, "#f27a70");
    rect(-1, 4, 3, 2, ink);
    rect(-5, 3, 5, 2, white);
    rect(1, 3, 5, 2, white);
    rect(-1, 2, 3, 2, "#eb7464");
    rect(-7, -6, 15, 4, red);
    rect(-5, -8, 14, 4, red);
    rect(-2, -10, 9, 3, red);
    rect(-5, -6, 3, 2, "#ff7866");
    rect(-8, -4, 17, 3, white);
    disk(9, -5, 2, white);
    c.restore();
  }

  function tree(x: number, y: number, h: number, snow = true) {
    rect(x - 1, y - h, 3, h, "#403451");
    for (let i = 0; i < h * 0.93; i++) {
      let w = Math.floor((i % Math.ceil(h * 0.31)) * 0.42 + i * 0.19);
      rect(
        x - w,
        y - h + i,
        w * 2 + 1,
        1,
        i < h * 0.32 ? "#308a98" : "#18516c",
      );
      rect(x, y - h + i, w + 1, 1, "#113553");
      if (snow && i % Math.ceil(h * 0.31) < h * 0.13)
        rect(x - w, y - h + i, w * 2 + 1, 1, "#bcdafa");
    }
  }
  function sky() {
    const a = c.canvas,
      W = (a.width = Math.ceil(innerWidth / 3)),
      H = (a.height = Math.ceil(innerHeight / 3));

    let g = c.createLinearGradient(0, 0, 0, H);
    ["#080f2b", "#182e5c", "#5866a0", "#ffaf9a"].forEach((v, i) =>
      g.addColorStop([0, 0.64, 0.92, 1][i], v),
    );
    rect(0, 0, W, H, g);
    for (let i = 0; i < (W * H) / 480; i++)
      star(
        Math.random() * W,
        Math.random() * H,
        i % 19 ? 0 : 1,
        [white, "#7085af", "#485e8b"][i % 3],
      );
    let mx = W * 0.83,
      my = H * 0.18;
    if (W > 270) {
      disk(mx, my, 11, "#ffedab");
      disk(mx - 4, my - 4, 10, "#101e42");
    }
    for (let j = 0; j < 2; j++)
      for (let x = 0; x < W; x++) {
        let h = Math.floor(
          H * (0.16 - j * 0.05) +
            Math.cos(x * 0.056 + j) * 6 +
            Math.sin(x * 0.031) * 4,
        );
        rect(x, H - h, 1, h, j ? "#203968" : "#415781");
      }
    for (let x = 0; x < W; x += 5)
      tree(
        x,
        H - 5,
        Math.floor(
          9 + Math.random() * 20 + 20 * Math.pow(Math.abs((2 * x) / W - 1), 5),
        ),
        false,
      );
    for (let x = 0; x < W; x++) {
      let h = Math.floor(
        9 + Math.sin(x * 0.036) * 3 + 10 * Math.pow((2 * x) / W - 1, 2),
      );
      rect(x, H - h, 1, h, "#91b6eb");
      rect(x, H - h, 1, 3, "#daedff");
    }
    for (let x of [W * 0.08, W * 0.92]) {
      let y = H - 16;
      rect(x - 12, y - 12, 25, 14, "#61384a");
      rect(x + 6, y - 21, 4, 10, "#583750");
      for (let i = 0; i < 13; i++) {
        rect(x - 4 - i, y - 24 + i, 9 + 2 * i, 1, "#ac4653");
        rect(x - 4 - i, y - 24 + i, 5, 1, white);
        rect(x + i, y - 24 + i, 5, 1, white);
      }
      for (let k of [-9, 4]) {
        rect(x + k, y - 8, 6, 6, "#ff9647");
        rect(x + k + 1, y - 8, 4, 5, "#ffe580");
      }
      rect(x - 2, y - 6, 4, 8, "#301f3b");
    }
    for (let x of [3, W - 6, W * 0.055, W * 0.95])
      tree(x, H - 6, x < 5 || x > W - 8 ? 57 : 39);
  }

  function gift(x: number, y: number, color = red) {
    rect(x - 13, y - 10, 27, 25, ink);
    rect(x - 12, y - 9, 25, 23, color);
    rect(x - 12, y - 6, 25, 5, "#41103666");
    rect(x + 9, y - 5, 4, 19, "#70174677");
    rect(x - 10, y, 2, 11, "#ffffff55");
    rect(x - 15, y - 11, 31, 8, ink);
    rect(x - 14, y - 10, 29, 5, color);
    rect(x - 14, y - 10, 29, 1, "#ffffff77");
    for (let s of [-1, 1]) {
      disk(x + s * 5, y - 14, 5, ink);
      disk(x + s * 5, y - 14, 4, gold);
      disk(x + s * 5, y - 14, 2, "#b74925");
    }
    rect(x - 3, y - 11, 7, 25, "#ed8921");
    rect(x - 2, y - 11, 4, 25, gold);
    rect(x - 2, y - 10, 2, 5, white);
  }
  function man(x: number, y: number) {
    disk(x, y + 7, 12, ink);
    disk(x, y + 7, 11, "#abcdf7");
    disk(x - 1, y + 6, 10, white);
    disk(x, y - 7, 10, ink);
    disk(x, y - 7, 9, white);
    rect(x - 6, y - 22, 13, 8, ink);
    rect(x - 6, y - 17, 13, 3, red);
    rect(x - 10, y - 15, 21, 3, ink);
    for (let i of [-4, 3]) rect(x + i, y - 9, 2, 3, ink);
    rect(x, y - 6, 7, 2, "#ff8231");
    rect(x, y - 4, 4, 1, "#ef6022");
    rect(x - 9, y, 19, 4, red);
    rect(x + 4, y + 1, 4, 10, red);
    for (let i of [6, 11]) rect(x - 2, y + i, 3, 3, ink);
  }
  function sleigh(x: number, y: number) {
    santa(x, y - 7);
    rect(x - 16, y - 2, 31, 11, ink);
    rect(x - 15, y - 1, 29, 8, red);
    rect(x - 16, y - 3, 32, 2, gold);
    rect(x + 13, y - 6, 4, 11, red);
    rect(x + 14, y - 7, 5, 3, gold);
    for (let i of [-9, 8]) rect(x + i, y + 8, 3, 5, gold);
    rect(x - 17, y + 12, 34, 2, gold);
    rect(x + 16, y + 9, 3, 4, gold);
  }
  function cookie(x: number, y: number, width = 34) {
    const l = x - Math.floor(width / 2);
    rect(l, y - 2, width, 6, ink);
    rect(l + 2, y - 4, width - 4, 9, ink);
    rect(l + 1, y - 2, width - 2, 5, "#c96622");
    rect(l + 3, y - 3, width - 6, 4, "#ffbf52");
    rect(l + 5, y - 3, width - 10, 1, "#ffec9e");
    for (let i = 5; i < width - 3; i += 7)
      rect(l + i, y - 2 + (i % 3), 3, 2, "#762f22");
  }
  function deer(x: number, y: number, step = 0) {
    const brown = "#ba602f",
      light = "#f7a450";
    for (let s of [-1, 1]) {
      let leg = x + s * (7 + step);
      rect(leg - 2, y + 5, 5, 10, brown);
      rect(leg - 2, y + 13, 5, 3, ink);
      rect(x + 7 + s * 6, y - 21, 3, 10, "#6d322a");
      rect(x + 7 + s * 6 + Math.min(0, s * 5), y - 17, 7, 3, "#6d322a");
      rect(x + 7 + s * 11, y - 20, 3, 5, "#6d322a");
    }
    disk(x - 13, y, 4, white);
    rect(x - 11, y - 3, 22, 11, brown);
    rect(x - 9, y - 3, 17, 7, light);
    rect(x + 3, y - 10, 9, 17, brown);
    rect(x + 2, y - 3, 12, 4, red);
    disk(x + 11, y + 1, 2, gold);
    disk(x + 8, y - 9, 8, ink);
    disk(x + 8, y - 9, 7, light);
    disk(x, y - 12, 3, brown);
    rect(x + 10, y - 12, 2, 4, ink);
    rect(x + 9, y - 7, 10, 5, "#ffe2a1");
    disk(x + 18, y - 8, 3, red);
    rect(x + 17, y - 10, 2, 2, white);
  }
  function penguin(x: number, y: number) {
    for (const s of [-1, 1]) {
      disk(x + s * 10, y + 4, 4, ink);
      rect(x + s * 6 - 3, y + 12, 7, 4, "#ff9625");
    }
    disk(x, y + 4, 11, ink);
    disk(x, y - 5, 10, ink);
    disk(x, y + 6, 8, white);
    for (let s of [-1, 1]) {
      disk(x + s * 4, y - 4, 5, white);
      rect(x + s * 4 - 1, y - 6, 2, 3, ink);
      rect(x + s * 6 - 1, y - 2, 3, 1, "#ff9074");
    }
    rect(x - 2, y - 3, 5, 2, "#ff9729");
    rect(x - 10, y + 1, 21, 4, red);
    rect(x + 5, y + 4, 4, 6, red);
    rect(x - 8, y - 17, 17, 6, "#32bbb8");
    rect(x - 11, y - 13, 23, 4, "#64f8d0");
    disk(x - 3, y - 18, 3, white);
  }
  function icon(id: Sprite, x: number, y: number) {
    switch (id) {
      case "circuit":
        rect(x - 18, y - 18, 37, 37, ink);
        for (let i = 0; i < 9; i++) {
          const cx = x + (i % 3) * 12 - 12,
            cy = y + Math.floor(i / 3) * 12 - 12;
          rect(cx - 5, cy - 5, 11, 11, "#23426a");
          disk(cx, cy, 4, i % 2 ? "#356993" : gold);
          if (i % 2 === 0) star(cx, cy, 2, white);
        }
        return;
      case "market":
        rect(x - 16, y - 6, 33, 24, ink);
        rect(x - 14, y - 4, 29, 20, "#aa4422");
        rect(x - 11, y - 2, 23, 13, white);
        rect(x - 9, y, 19, 9, "#21756c");
        for (let i = 0; i < 5; i++) {
          const sx = x - 16 + i * 8;
          rect(sx - 4, y - 15, 8, 11, i % 2 ? white : red);
          disk(sx, y - 5, 4, i % 2 ? white : red);
        }
        rect(x - 19, y - 18, 39, 4, gold);
        rect(x - 18, y + 12, 37, 4, gold);
        disk(x + 9, y + 9, 8, ink);
        disk(x + 9, y + 9, 7, gold);
        star(x + 9, y + 9, 4);
        return;
      case "bells":
        disk(x, y + 15, 5, ink);
        disk(x, y + 15, 3, gold);
        disk(x, y - 14, 5, ink);
        disk(x, y - 14, 3, gold);
        disk(x, y - 3, 13, ink);
        disk(x, y - 3, 11, gold);
        rect(x - 13, y - 3, 27, 15, ink);
        rect(x - 11, y - 3, 23, 14, gold);
        rect(x + 7, y - 6, 4, 15, "#f47827");
        rect(x - 8, y - 7, 3, 11, white);
        rect(x - 16, y + 8, 33, 7, ink);
        rect(x - 14, y + 9, 29, 4, "#f79015");
        for (const s of [-1, 1]) disk(x + s * 5, y - 14, 5, red);
        disk(x, y - 13, 3, "#ac1a41");
        return;
      case "flight":
        for (let i = 0; i < 40; i++)
          rect(
            x - 20 + i,
            y - 16 + Math.sin(i * 0.19) * 4,
            1,
            12,
            ["#41ffc1", "#4acbed", "#ac88ff"][Math.floor(i / 14)],
          );
        sleigh(x, y + 6);
        return;
      case "frost":
        disk(x, y, 19, ink);
        disk(x, y, 17, "#3f71ca");
        for (let i = -15; i <= 15; i++) {
          rect(x + i, y - 1, 1, 3, white);
          rect(x - 1, y + i, 3, 1, white);
          if (Math.abs(i) < 11)
            for (let s of [-1, 1])
              rect(x + i - 1, y + s * i - 1, 3, 3, "#c3faff");
        }
        disk(x, y, 5, "#79e6ff");
        star(x, y, 4, white);
        return;
      case "sprint":
        rect(x - 10, y + 6, 8, 12, ink);
        rect(x + 2, y + 6, 8, 12, ink);
        rect(x - 9, y - 3, 18, 17, red);
        rect(x - 9, y + 8, 18, 3, ink);
        rect(x - 2, y + 8, 5, 3, gold);
        disk(x - 12, y + 3, 4, white);
        disk(x + 12, y + 3, 4, white);
        santa(x, y - 8);
        return;
      case "magic":
        for (const [dx, dy, r] of [
          [-14, 3, 4],
          [12, -15, 4],
          [0, -4, 10],
          [15, 9, 3],
        ]) {
          disk(x + dx, y + dy, Math.floor(r * 0.7), "#ff9400");
          star(x + dx, y + dy, r);
          disk(x + dx, y + dy, Math.floor(r * 0.45), gold);
          star(x + dx, y + dy, Math.floor(r / 2), white);
        }
        rect(x - 12, y + 12, 25, 8, "#8b3219");
        rect(x - 14, y + 10, 29, 4, gold);
        rect(x - 2, y + 10, 5, 10, red);
        return;
      case "build":
        man(x, y + 2);
        rect(x - 10, y - 20, 21, 11, "#f14256");
        rect(x - 12, y - 13, 25, 4, white);
        disk(x + 5, y - 21, 3, white);
        rect(x - 9, y + 2, 19, 4, "#039583");
        rect(x + 4, y + 3, 4, 10, "#039583");
        return;
      case "santa":
        return santa(x, y);
      case "catch":
        return gift(x, y + 2);
      case "drop":
        return sleigh(x, y + 2);
      case "snow":
        return man(x, y + 2);
      case "run":
        return deer(x - 2, y + 3);
      case "maze":
        return penguin(x, y + 2);
      case "stack":
        for (let i = 0; i < 4; i++)
          cookie(x + [0, -3, 3, 1][i], y + 13 - i * 9);
        return;
      case "match":
        for (const side of [-1, 1]) {
          c.save();
          c.translate(x + side * 10, y);
          c.rotate(side * 0.21);
          rect(-13, -17, 27, 36, ink);
          rect(-11, -15, 23, 32, white);
          rect(-9, -13, 19, 28, side < 0 ? "#763cc3" : red);
          disk(0, 0, 4, gold);
          star(0, 0, 7, gold);
          c.restore();
        }
        return;
      case "lights":
        rect(x - 3, y + 13, 7, 8, "#783f2c");
        for (let n = 0; n < 3; n++)
          for (let i = 0; i < 14; i++) {
            const w = Math.floor(i * 0.72) + n * 3;
            rect(
              x - w,
              y - 16 + n * 9 + i,
              w * 2 + 1,
              1,
              i >= 12 ? "#073d42" : "#13a874",
            );
            rect(
              x,
              y - 16 + n * 9 + i,
              w + 1,
              1,
              i >= 12 ? "#063149" : "#0c765a",
            );
          }
        for (let n = 0; n < 14; n++)
          disk(
            x + Math.round(Math.sin(n * 2) * (0.69 * n + 1)),
            y - 11 + n * 2,
            1,
            [gold, "#ff5362", white][n % 3],
          );
        disk(x, y - 17, 3, gold);
        star(x, y - 17, 6);
    }
  }
  function scenery(id: GameId) {
    const g = c.createLinearGradient(0, 0, 0, 64);
    const [top, bottom] = PALETTES[id];
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    rect(0, 0, 120, 64, g);
    for (let k = 0; k < 50; k++)
      star((k * 47 + 7) % 120, (k * k * 17 + 9 * k + 3) % 52, 0, "#ffffff99");
    for (let x = 0; x < 120; x++)
      rect(x, 46 + Math.sin(x * 0.11) * 6, 1, 28, "#28366542");
    for (let x of [0, 13, 22, 28, 95, 106, 119])
      tree(x, 57, 18 + (((x + id.length) * 7) % 21));
    for (let x = 0; x < 120; x++)
      rect(x, 52 + Math.sin(x * 0.12) * 2, 1, 16, "#c5e2ff");
    rect(41, 55, 38, 3, "#88b1e1");
    star(28, 15, 3);
    star(89, 34, 2, white);
    star(80, 10, 1, white);
  }
  return {
    rect,
    star,
    sky,
    icon,
    scenery,
    gift,
    tree,
    deer,
    cookie,
    man,
    sleigh,
    disk,
    penguin,
  };
}

const PALETTES = {
  circuit: ["#113544", "#0befbf"],
  bells: ["#57289c", "#f65387"],
  market: ["#8d2936", "#ffbb59"],
  flight: ["#17215a", "#62ebbd"],
  frost: ["#234997", "#97d9ff"],
  sprint: ["#953353", "#ffae76"],
  magic: ["#48237f", "#e786ee"],
  build: ["#096396", "#81ebea"],
  catch: ["#115085", "#59dae0"],
  match: ["#552993", "#ee87c1"],
  drop: ["#243a89", "#ff936c"],
  lights: ["#045468", "#37dc9a"],
  snow: ["#4c419c", "#a2a6fc"],
  run: ["#a52e62", "#ffb676"],
  stack: ["#843255", "#ffb853"],
  maze: ["#2251a7", "#56e1f5"],
};
export type GameId = keyof typeof PALETTES;
export type Sprite = GameId | "santa";
