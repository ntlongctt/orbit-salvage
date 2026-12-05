(function exposeCity(global) {
  'use strict';

  const edge = 20;
  const districts = { H: 'homes', M: 'market', P: 'park', C: 'core', L: 'lake', Q: 'plaza' };
  const plans = [
    {
      label: 'Khu phố nhỏ quanh hồ',
      grid: ['HMPH', 'HLPM', 'HMPH'],
      columnWidths: [324, 360, 344, 320], rowHeights: [316, 356, 328],
      boulevardsX: [], boulevardsY: [], spawn: [2, 1],
      asphalt: '#4c5860', park: '#9dc783', market: '#d7bb99',
      hint: 'Bắt đầu ở bờ đông hồ, hút cây trong công viên rồi ra đường gom xe.'
    },
    {
      label: 'Thị trấn thương mại',
      grid: ['HMPMH', 'HMMMH', 'PMQMP', 'HMMPM', 'HPHMH'],
      columnWidths: [340, 400, 448, 368, 340], rowHeights: [330, 390, 352, 378, 330],
      boulevardsX: [2, 4], boulevardsY: [2, 3], spawn: [3, 3],
      asphalt: '#514a59', park: '#a5c884', market: '#e3b782',
      hint: 'Hút xe dọc đại lộ để lên cỡ 3 rồi gom cửa hàng ở các dãy phố màu vàng nâu.'
    },
    {
      label: 'Vành nhà quanh quảng trường',
      grid: ['HHHCHHH', 'HMMCMHH', 'HCCMCCH', 'HCPQPCH', 'HCCMCCH', 'HMMHMHH', 'HHPHHHH'],
      columnWidths: [376, 336, 392, 488, 345, 358, 401], rowHeights: [324, 362, 372, 416, 340, 354, 374],
      boulevardsX: [1, 6], boulevardsY: [3, 6], spawn: [2, 6],
      asphalt: '#414e63', park: '#89bca3', market: '#d6b2a7',
      hint: 'Quét khu dân cư phía nam trước, rồi tiến vào cụm cao ốc quanh quảng trường.'
    },
    {
      label: 'Đại đô thị hai trung tâm',
      grid: ['CCCHMPMHCCC', 'CCHHMPMHHCC', 'CMHHMQMHHMC', 'MHHPMQMPHHM',
        'MHHPMQMPHHM', 'MHHMMQMMHHM', 'HHMPMPMPMHH', 'HHPHMPMHPHH'],
      columnWidths: [386, 362, 348, 352, 390, 514, 382, 352, 352, 370, 396],
      rowHeights: [352, 380, 406, 390, 410, 364, 374, 350],
      boulevardsX: [2, 5, 6, 9], boulevardsY: [2, 4, 6], spawn: [5, 4],
      asphalt: '#393f58', park: '#84ac88', market: '#caa5a4',
      hint: 'Từ quảng trường giữa đại lộ đôi, chọn một cụm cao ốc trước rồi băng sang cụm còn lại.'
    }
  ];
  const radii = [20, 31, 44, 58, 78, 101];
  const massSteps = [0, 32, 95, 210, 410, 700];
  const tokens = {
    street: { radius: 9, mass: 4, light: '#fde0a0' },
    tree: { radius: 16, mass: 8, light: '#d2ff91' },
    car: { radius: 26, mass: 15, light: '#b3efff' },
    shop: { radius: 39, mass: 28, light: '#ffd6aa' },
    house: { radius: 52, mass: 45, light: '#ffc9b0' },
    tower: { radius: 71, mass: 70, light: '#c3d7ff' }
  };
  const carColors = ['#f87565', '#52b8d1', '#f4c65c', '#f4f0de', '#b899ef', '#75ca91'];
  const roofs = ['#eb8b6c', '#f1bc68', '#79c3b2', '#8daee6', '#d69cbf'];

  function streetLines(lengths, boulevards) {
    const lines = [{ at: 0, half: 42 }];
    for (const length of lengths) {
      lines.push({ at: lines.at(-1).at + length, half: boulevards.includes(lines.length) ? 68 : 42 });
    }
    return lines;
  }

  function makeLayout(plan) {
    const xLines = streetLines(plan.columnWidths, plan.boulevardsX);
    const yLines = streetLines(plan.rowHeights, plan.boulevardsY);
    const width = xLines.at(-1).at;
    const height = yLines.at(-1).at;
    const cells = plan.grid.map((row, r) => Array.from(row, (kind, c) => {
      const x = xLines[c].at + xLines[c].half;
      const y = yLines[r].at + yLines[r].half;
      return {
        kind: districts[kind], x, y,
        w: xLines[c + 1].at - xLines[c + 1].half - x,
        h: yLines[r + 1].at - yLines[r + 1].half - y
      };
    }));
    const [col, row] = plan.spawn;
    const cell = cells[row][col];
    const start = { x: cell.x + cell.w * .306, y: cell.y + cell.h * .802 };
    return { ...plan, width, height, xLines, yLines, cells, start,
      blockCount: cells.length * cells[0].length,
      bounds: { left: edge, right: width - edge, top: edge, bottom: height - edge } };
  }

  function generate(random, layout) {
    const objects = [];
    const [startCol, startRow] = layout.spawn;
    function add(type, x, y, angle = 0, traffic = null) {
      objects.push({ type, x, y, angle, traffic, variant: Math.floor(random() * 30), height: 0, fall: 0 });
    }
    const jitter = amount => (random() * 2 - 1) * amount;
    layout.cells.forEach((line, row) => {
      line.forEach(({ kind, x, y, w, h }, col) => {
        function place(type, dx, dy) {
          add(type, x + (dx - 42) / 268 * w, y + (dy - 42) / 268 * h);
        }
        for (const edge of [63, 289]) {
          for (const offset of [94, 176, 258]) {
            place('street', offset + jitter(15), edge + jitter(3));
          }
        }
        if (kind === 'park') {
          for (const tx of [100, 174, 248]) {
            for (const ty of [105, 184, 249]) {
              if (col === startCol && row === startRow && tx === 100 && ty === 249) continue;
              place('tree', tx + jitter(8), ty + jitter(8));
            }
          }
          return;
        }
        for (const [tx, ty] of [[66, 116], [286, 232]]) place('tree', tx + jitter(3), ty + jitter(10));
        if (kind === 'lake') return;
        if (kind === 'plaza') {
          for (const [tx, ty] of [[101, 99], [252, 99], [101, 225], [252, 225]]) {
            place('tree', tx + jitter(5), ty + jitter(5));
          }
          return;
        }
        if (kind === 'core') {
          place('tower', 181 + jitter(12), 151 + jitter(14));
          place('shop', 111 + jitter(10), 242 + jitter(12));
          place('shop', 241 + jitter(10), 245 + jitter(12));
        } else {
          const front = kind === 'market' ? 'shop' : 'house';
          place(front, 116 + jitter(10), 134 + jitter(13));
          place(front, 238 + jitter(10), 134 + jitter(13));
          place(front === 'house' ? 'shop' : 'house', 177 + jitter(14), 239 + jitter(10));
        }
      });
    });
    function addTraffic(axis, streets, segments) {
      const isHorizontal = axis === 'x';
      streets.slice(1, -1).forEach((street, index) => {
        if (!isHorizontal && index % 2 && street.half === 42) return;
        for (const dir of [-1, 1]) {
          const speed = dir * (49 + random() * 17 + (street.half > 42 ? 12 : 0));
          const lane = street.at + dir * (isHorizontal ? 1 : -1) * street.half * .53;
          const angle = isHorizontal ? (dir < 0 ? Math.PI : 0) : dir * Math.PI / 2;
          segments.slice(0, -1).forEach((segment, i) => {
            const along = (segment.at + segments[i + 1].at) / 2 + jitter(72);
            add('car', isHorizontal ? along : lane, isHorizontal ? lane : along, angle, { axis, speed });
          });
        }
      });
    }
    addTraffic('x', layout.yLines, layout.xLines);
    addTraffic('y', layout.xLines, layout.yLines);
    return objects;
  }

  function moveTraffic(object, dt, layout) {
    const { axis, speed } = object.traffic;
    const size = axis === 'x' ? layout.width : layout.height;
    const span = size - edge * 2;
    object[axis] = edge + (object[axis] - edge + speed * dt + span) % span;
  }

  function rect(ctx, color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function rounded(ctx, color, x, y, w, h, radius) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }

  function oval(ctx, color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGround(ctx, view, layout) {
    rect(ctx, '#47665b', view.x, view.y, view.w, view.h);
    rect(ctx, layout.asphalt, 0, 0, layout.width, layout.height);
    const ground = { park: layout.park, core: '#a5adb8', market: layout.market,
      homes: '#afc68d', lake: '#abcf9a', plaza: '#d0ced9' };
    layout.cells.forEach((line, row) => {
      line.forEach(({ kind, x, y, w, h }, col) => {
        if (x + w < view.x - 140 || x > view.x + view.w + 140 ||
            y + h < view.y - 140 || y > view.y + view.h + 140) return;
        rounded(ctx, '#353b4a', x - 3, y, w + 6, h + 6, 20);
        rounded(ctx, '#e1d7bc', x, y, w, h, 17);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(w / 268, h / 268);
        rounded(ctx, ground[kind], 38, 38, 192, 192, 10);
        if (kind === 'park') {
          rect(ctx, '#dccca9', 119, 38, 27, 192);
          rect(ctx, '#dccca9', 38, 121, 192, 25);
          rounded(ctx, '#c5d7a3', 49, 52, 55, 40, 10);
          rounded(ctx, '#c5d7a3', 167, 176, 50, 36, 10);
        } else if (kind === 'lake') {
          oval(ctx, '#537f79', 134, 138, 80, 88);
          oval(ctx, '#6eaaa9', 134, 133, 76, 82);
          oval(ctx, '#8fc7bc', 121, 119, 53, 61);
          for (const [rx, ry] of [[98, 101], [137, 151], [112, 183]]) rounded(ctx, '#d2efcf', rx, ry, 26, 3, 1.5);
        } else if (kind === 'plaza') {
          for (let offset = 50; offset < 230; offset += 24) {
            rect(ctx, '#eee4dc', offset, 39, 2, 190);
            rect(ctx, '#eee4dc', 39, offset, 190, 2);
          }
          oval(ctx, '#9c9dac', 134, 134, 53, 46);
          oval(ctx, '#ece5d9', 134, 129, 50, 43);
          oval(ctx, '#87bebe', 134, 129, 37, 31);
          oval(ctx, '#c8e6df', 134, 124, 13, 11);
        }
        ctx.restore();
        const north = layout.yLines[row];
        const west = layout.xLines[col];
        for (let offset = 16; offset < w - 15; offset += 34) {
          if (row) rect(ctx, '#e0c789', x + offset, north.at - 1, 17, 2);
        }
        for (let offset = 16; offset < h - 15; offset += 34) {
          if (col) rect(ctx, '#e0c789', west.at - 1, y + offset, 2, 17);
        }
        if (row && north.half > 42) {
          rect(ctx, '#b0a59b', x, north.at - 7, w, 2);
          rect(ctx, '#b0a59b', x, north.at + 5, w, 2);
        }
        if (col && west.half > 42) {
          rect(ctx, '#b0a59b', west.at - 7, y, 2, h);
          rect(ctx, '#b0a59b', west.at + 5, y, 2, h);
        }
        if (row && col) {
          for (let stripe = -28; stripe <= 28; stripe += 11) {
            rect(ctx, '#efeee2', west.at + stripe, y + 6, 5, 20);
            rect(ctx, '#efeee2', west.at + stripe, north.at - north.half - 26, 5, 20);
            rect(ctx, '#efeee2', x + 6, north.at + stripe, 20, 5);
            rect(ctx, '#efeee2', west.at - west.half - 26, north.at + stripe, 20, 5);
          }
        }
      });
    });
  }

  function drawObject(ctx, object, x, y, fall) {
    const color = roofs[object.variant % roofs.length];
    const scale = 1 - fall * .94;
    ctx.save();
    ctx.translate(x, y + fall * 8);
    ctx.scale(scale, scale);
    ctx.rotate(object.angle + fall * 2);
    ctx.globalAlpha = 1 - fall * .82;
    switch (object.type) {
      case 'street':
        oval(ctx, '#333c3950', 3, 4, 10, 6);
        if (object.variant % 2) {
          rounded(ctx, '#ac6e42', -9, -6, 19, 12, 2);
          rect(ctx, '#f4cb77', -9, -7, 19, 6);
          rect(ctx, '#704c39', -5, 1, 11, 2);
        } else {
          rounded(ctx, '#407f72', -6, -10, 12, 16, 3);
          rounded(ctx, '#83d8a1', -7, -11, 14, 5, 2);
        }
        break;
      case 'tree':
        oval(ctx, '#38463055', 6, 5, 16, 8);
        rect(ctx, '#94624b', -3, -2, 6, 11);
        oval(ctx, '#38876b', 0, -8, 15, 15);
        oval(ctx, '#60b979', -4, -13, 12, 11);
        oval(ctx, '#a1d88a', -6, -16, 6, 5);
        break;
      case 'car': {
        const body = carColors[object.variant % carColors.length];
        const van = object.variant % 5 === 0;
        rounded(ctx, '#22283770', -23, -7, 51, 22, 6);
        rounded(ctx, body, -25, -12, 50, 24, van ? 4 : 8);
        rounded(ctx, '#344e67', 4, -9, 9, 18, 3);
        rounded(ctx, van ? '#fff0c7' : '#add8e7', -14, -9, van ? 18 : 16, 18, 4);
        rect(ctx, '#fff5c0', 20, -8, 4, 5);
        rect(ctx, '#fff5c0', 20, 3, 4, 5);
        break;
      }
      case 'shop':
        rounded(ctx, '#3a363748', -32, -17, 73, 48, 5);
        rounded(ctx, '#ecd7b2', -35, -26, 70, 48, 5);
        rect(ctx, color, -35, -29, 70, 29);
        rect(ctx, '#3b6374', -23, 5, 46, 14);
        for (let i = 0; i < 8; i++) rect(ctx, i % 2 ? '#fbecce' : color, -36 + i * 9, -1, 9, 11);
        rect(ctx, '#fff3d8', -13, -23, 26, 8);
        break;
      case 'house':
        rounded(ctx, '#3e3a3f47', -37, -25, 95, 73, 8);
        rounded(ctx, '#f6e1ba', -43, -36, 86, 75, 5);
        rect(ctx, '#586d79', -29, 17, 16, 15);
        rect(ctx, '#586d79', 13, 17, 16, 15);
        rect(ctx, '#9a654b', -6, 20, 12, 19);
        rect(ctx, color, -46, -47, 92, 62);
        rect(ctx, '#622f423e', -46, -16, 92, 31);
        rect(ctx, '#ffe1bb', -46, -18, 92, 3);
        rect(ctx, '#9b655d', 18, -36, 12, 14);
        break;
      case 'tower':
        rounded(ctx, '#252f4959', -46, -28, 118, 91, 7);
        rounded(ctx, '#5f7295', -58, -55, 116, 104, 6);
        rect(ctx, '#3d5678', 37, -59, 21, 108);
        for (let level = 0; level < 3; level++) {
          for (let bay = 0; bay < 6; bay++) {
            rect(ctx, (bay + level + object.variant) % 4 ? '#acdbe4' : '#ffdda1',
              -48 + bay * 15, 4 + level * 14, 10, 8);
          }
        }
        rounded(ctx, '#92a9ca', -60, -75, 119, 74, 6);
        rounded(ctx, '#c0d6e9', -53, -69, 103, 61, 3);
        rounded(ctx, color, -30, -56, 60, 34, 4);
        rect(ctx, '#647c9f', -10, -50, 20, 18);
        break;
    }
    ctx.restore();
  }

  function drawMinimap(ctx, viewportWidth, view, hole, layout) {
    const x = viewportWidth - 135;
    const y = 20;
    const scale = Math.min(106 / layout.width, 106 / layout.height);
    const mapHeight = layout.height * scale;
    rounded(ctx, '#192434ea', x - 8, y - 8, 122, mapHeight + 16, 10);
    const colors = { park: layout.park, core: '#a7adc8', lake: '#6eaaa9', plaza: '#dad8db',
      market: layout.market, homes: '#87916b' };
    for (const row of layout.cells) {
      for (const cell of row) rect(ctx, colors[cell.kind], x + cell.x * scale, y + cell.y * scale,
        cell.w * scale, cell.h * scale);
    }
    ctx.strokeStyle = '#f7f2d8';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + view.x * scale, y + view.y * scale, view.w * scale, view.h * scale);
    oval(ctx, '#dfff87', x + hole.x * scale, y + hole.y * scale, 3.5, 3.5);
  }

  const layouts = plans.map(makeLayout);
  for (const layout of layouts) {
    const caps = Object.fromEntries(Object.keys(tokens).map(type => [type, 0]));
    for (const { type } of generate(() => .5, layout)) caps[type]++;
    layout.caps = caps;
  }

  global.OrbitCity = { layouts, radii, massSteps, tokens, generate,
    moveTraffic, drawGround, drawObject, drawMinimap };
})(globalThis);
