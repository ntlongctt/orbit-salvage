(function exposeCity(global) {
  'use strict';

  const block = 352;
  const columns = 8;
  const rows = 6;
  const width = columns * block;
  const height = rows * block;
  const road = 84;
  const start = { x: 4 * block + 124, y: 5 * block + 257 };
  const bounds = { left: 20, right: width - 20, top: 20, bottom: height - 20 };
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
  const caps = { street: 288, tree: 151, car: 128, shop: 66, house: 43, tower: 11 };
  const carColors = ['#f87565', '#52b8d1', '#f4c65c', '#f4f0de', '#b899ef', '#75ca91'];
  const roofs = ['#eb8b6c', '#f1bc68', '#79c3b2', '#8daee6', '#d69cbf'];

  function district(col, row) {
    if (col === 4 && row === 5) return 'park';
    if ((col + row * 3) % 7 === 0) return 'park';
    if (row <= 2 && col >= 2 && col <= 5) return 'core';
    return (col + row) % 2 === 0 ? 'market' : 'homes';
  }

  function generate(random) {
    const objects = [];
    function add(type, x, y, angle = 0, traffic = null) {
      objects.push({ type, x, y, angle, traffic, variant: Math.floor(random() * 30), height: 0, fall: 0 });
    }
    const jitter = amount => (random() * 2 - 1) * amount;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const x = col * block;
        const y = row * block;
        const kind = district(col, row);
        for (const edge of [63, 289]) {
          for (const offset of [94, 176, 258]) {
            add('street', x + offset + jitter(15), y + edge + jitter(3));
          }
        }
        if (kind === 'park') {
          for (const tx of [100, 174, 248]) {
            for (const ty of [105, 184, 249]) {
              if (col === 4 && row === 5 && tx === 100 && ty === 249) continue;
              add('tree', x + tx + jitter(8), y + ty + jitter(8));
            }
          }
        } else {
          for (const [tx, ty] of [[66, 116], [286, 232]]) {
            add('tree', x + tx + jitter(3), y + ty + jitter(10));
          }
          if (kind === 'core') {
            add('tower', x + 181 + jitter(12), y + 151 + jitter(14));
            add('shop', x + 111 + jitter(10), y + 242 + jitter(12));
            add('shop', x + 241 + jitter(10), y + 245 + jitter(12));
          } else {
            const front = kind === 'market' ? 'shop' : 'house';
            add(front, x + 116 + jitter(10), y + 134 + jitter(13));
            add(front, x + 238 + jitter(10), y + 134 + jitter(13));
            add(front === 'house' ? 'shop' : 'house', x + 177 + jitter(14), y + 239 + jitter(10));
          }
        }
      }
    }
    for (let row = 1; row < rows; row++) {
      for (const dir of [-1, 1]) {
        const speed = dir * (49 + random() * 17);
        for (let col = 0; col < columns; col++) {
          add('car', col * block + 164 + jitter(88), row * block + dir * 20,
            dir < 0 ? Math.PI : 0, { axis: 'x', speed });
        }
      }
    }
    for (let col = 1; col < columns; col += 2) {
      for (const dir of [-1, 1]) {
        const speed = dir * (53 + random() * 14);
        for (let row = 0; row < rows; row++) {
          add('car', col * block - dir * 20, row * block + 175 + jitter(90),
            dir * Math.PI / 2, { axis: 'y', speed });
        }
      }
    }
    return objects;
  }

  function moveTraffic(object, dt) {
    const { axis, speed } = object.traffic;
    const size = axis === 'x' ? width : height;
    const span = size - bounds.left * 2;
    object[axis] = bounds.left + (object[axis] - bounds.left + speed * dt + span) % span;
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

  function drawGround(ctx, view) {
    rect(ctx, '#47665b', view.x, view.y, view.w, view.h);
    rect(ctx, '#494e60', 0, 0, width, height);
    const firstCol = Math.max(0, Math.floor((view.x - 70) / block));
    const lastCol = Math.min(columns - 1, Math.floor((view.x + view.w + 70) / block));
    const firstRow = Math.max(0, Math.floor((view.y - 70) / block));
    const lastRow = Math.min(rows - 1, Math.floor((view.y + view.h + 70) / block));
    for (let row = firstRow; row <= lastRow; row++) {
      for (let col = firstCol; col <= lastCol; col++) {
        const x = col * block;
        const y = row * block;
        const kind = district(col, row);
        rounded(ctx, '#353b4a', x + 39, y + 42, 274, 274, 20);
        rounded(ctx, '#e1d7bc', x + 42, y + 42, 268, 268, 17);
        const ground = { park: '#97bf79', core: '#a5adb8', market: '#d7bb99', homes: '#afc68d' };
        rounded(ctx, ground[kind], x + 80, y + 80, 192, 192, 10);
        if (kind === 'park') {
          rect(ctx, '#dccca9', x + 161, y + 80, 27, 192);
          rect(ctx, '#dccca9', x + 80, y + 163, 192, 25);
          rounded(ctx, '#c5d7a3', x + 91, y + 94, 55, 40, 10);
          rounded(ctx, '#c5d7a3', x + 209, y + 218, 50, 36, 10);
        }
        for (let offset = 87; offset < 290; offset += 36) {
          rect(ctx, '#e0c789', x + offset, y - 1, 17, 2);
          rect(ctx, '#e0c789', x - 1, y + offset, 2, 17);
        }
        if (row && col) {
          for (let stripe = -28; stripe <= 28; stripe += 11) {
            rect(ctx, '#efeee2', x + stripe, y + 48, 5, 20);
            rect(ctx, '#efeee2', x + stripe, y - 68, 5, 20);
            rect(ctx, '#efeee2', x + 48, y + stripe, 20, 5);
            rect(ctx, '#efeee2', x - 68, y + stripe, 20, 5);
          }
        }
      }
    }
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

  function drawMinimap(ctx, viewportWidth, view, hole) {
    const x = viewportWidth - 135;
    const y = 20;
    const scale = 106 / width;
    const mapHeight = height * scale;
    rounded(ctx, '#192434ea', x - 8, y - 8, 122, mapHeight + 16, 10);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const kind = district(col, row);
        const color = kind === 'park' ? '#7aad79' : kind === 'core' ? '#a7adc8' : '#b59076';
        rect(ctx, color, x + (col * block + road / 2) * scale, y + (row * block + road / 2) * scale,
          (block - road) * scale, (block - road) * scale);
      }
    }
    ctx.strokeStyle = '#f7f2d8';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + view.x * scale, y + view.y * scale, view.w * scale, view.h * scale);
    oval(ctx, '#dfff87', x + hole.x * scale, y + hole.y * scale, 3.5, 3.5);
  }

  global.OrbitCity = { width, height, start, bounds, radii, massSteps, tokens, caps, generate,
    moveTraffic, drawGround, drawObject, drawMinimap };
})(globalThis);
