(function exposeOrbitConfig(global) {
  const KEY = 'orbit-salvage-config-v1';
  const ORBIT_GOALS = ['scrap', 'crystal', 'cell', 'lens'];
  const CITY_GOALS = Object.keys(global.OrbitCity.tokens);
  const TYPES = [...ORBIT_GOALS, 'hazard', ...CITY_GOALS];
  const MAPS = {
    garden: { label: 'Vườn tinh thể', description: 'Hai vành tinh thể cân đối, dễ làm quen.' },
    depot: { label: 'Kho tiếp vận', description: 'Các cột vật phẩm dày, có lõi lỗi xen kẽ.' },
    gateway: { label: 'Cổng quỹ đạo', description: 'Các vành đồng tâm, nhịp chơi dồn dập.' },
    city: { label: 'Thành phố', description: 'Bốn bản đồ, từ công viên quanh hồ đến đại lộ cao ốc.' }
  };
  const DEFAULT_CONFIG = {
    version: 3,
    items: {
      scrap: { label: 'Mảnh vụn', points: 1 },
      crystal: { label: 'Tinh thể', points: 3 },
      cell: { label: 'Pin năng lượng', points: 7 },
      lens: { label: 'Thấu kính', points: 10 },
      hazard: { label: 'Lõi lỗi', points: 0 },
      street: { label: 'Đồ ven đường', points: 2 },
      tree: { label: 'Cây xanh', points: 5 },
      car: { label: 'Xe cộ', points: 12 },
      shop: { label: 'Cửa hàng', points: 25 },
      house: { label: 'Nhà', points: 40 },
      tower: { label: 'Cao ốc', points: 75 }
    },
    stages: [
      {
        name: 'Vườn tinh thể', seconds: 48, map: 'garden', goals: { crystal: 32, cell: 10 },
        generation: { mode: 'dynamic', seed: 1201, minDistance: 12, retries: 100, randomizeEachRun: true }
      },
      {
        name: 'Kho tiếp vận', seconds: 60, map: 'depot', goals: { cell: 18, lens: 10 },
        generation: { mode: 'dynamic', seed: 2401, minDistance: 14, retries: 110, randomizeEachRun: true }
      },
      {
        name: 'Cổng quỹ đạo', seconds: 72, map: 'gateway', goals: { crystal: 40, lens: 15 },
        generation: { mode: 'dynamic', seed: 3601, minDistance: 14, retries: 120, randomizeEachRun: true }
      },
      {
        name: 'Công viên ven phố', seconds: 65, map: 'city', cityLayout: 0, goals: { tree: 6, car: 8 },
        generation: { mode: 'dynamic', seed: 4101, randomizeEachRun: true }
      },
      {
        name: 'Phố mua sắm', seconds: 68, map: 'city', cityLayout: 1, goals: { car: 14, shop: 9 },
        generation: { mode: 'dynamic', seed: 4701, randomizeEachRun: true }
      },
      {
        name: 'Khu đô thị', seconds: 75, map: 'city', cityLayout: 2, goals: { car: 24, shop: 16, house: 14, tower: 7 },
        generation: { mode: 'dynamic', seed: 5401, randomizeEachRun: true }
      },
      {
        name: 'Đại lộ cao ốc', seconds: 65, map: 'city', cityLayout: 3, goals: { car: 32, shop: 22, house: 18, tower: 9 },
        generation: { mode: 'dynamic', seed: 6101, randomizeEachRun: true }
      }
    ]
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function boundedNumber(value, fallback, min, max) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.round(Math.max(min, Math.min(max, number))) : fallback;
  }

  function normalize(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const config = clone(DEFAULT_CONFIG);
    const version = Number(source.version || 1);
    for (const type of TYPES) {
      const item = source.items?.[type];
      if (!item) continue;
      const label = String(item.label ?? '').trim();
      if (label) config.items[type].label = label.slice(0, 32);
      config.items[type].points = boundedNumber(item.points, config.items[type].points, 0, 999);
    }
    config.stages = config.stages.map((stage, index) => {
      const city = stage.map === 'city';
      // The single city stage from v2 became the third city stage in v3.
      const sourceIndex = city && version < 3 ? (stage.cityLayout === 2 ? 3 : -1) : index;
      const incoming = source.stages?.[sourceIndex] || {};
      const balance = version < 2 ? {} : incoming;
      const goals = { ...stage.goals };
      for (const type of city ? CITY_GOALS : ORBIT_GOALS) {
        if (Object.hasOwn(balance.goals || {}, type)) {
          const max = city ? global.OrbitCity.layouts[stage.cityLayout].caps[type] : 999;
          goals[type] = boundedNumber(balance.goals[type], goals[type] || 0, 0, max);
        }
      }
      let name = String(incoming.name ?? '').trim();
      if (city && version === 2 && name === 'Thành phố') name = '';
      return {
        name: name ? name.slice(0, 36) : stage.name,
        seconds: boundedNumber(balance.seconds, stage.seconds, 10, 300),
        map: !city && incoming.map !== 'city' && Object.hasOwn(MAPS, incoming.map) ? incoming.map : stage.map,
        ...(city ? { cityLayout: stage.cityLayout } : {}),
        goals,
        generation: {
          mode: balance.generation?.mode === 'preset' ? 'preset' : 'dynamic',
          seed: boundedNumber(balance.generation?.seed, stage.generation.seed, 0, 4294967295),
          ...(city ? {} : {
            minDistance: boundedNumber(balance.generation?.minDistance, stage.generation.minDistance, 6, 32),
            retries: boundedNumber(balance.generation?.retries, stage.generation.retries, 10, 240)
          }),
          randomizeEachRun: balance.generation?.randomizeEachRun !== false
        }
      };
    });
    return config;
  }

  function get() {
    try {
      const saved = global.localStorage.getItem(KEY);
      return saved ? normalize(JSON.parse(saved)) : clone(DEFAULT_CONFIG);
    } catch {
      return clone(DEFAULT_CONFIG);
    }
  }

  function save(config) {
    const normalized = normalize(config);
    global.localStorage.setItem(KEY, JSON.stringify(normalized));
    return clone(normalized);
  }

  function reset() {
    global.localStorage.removeItem(KEY);
    return clone(DEFAULT_CONFIG);
  }

  global.OrbitConfig = {
    key: KEY,
    types: TYPES.slice(),
    orbitGoals: ORBIT_GOALS.slice(),
    cityGoals: CITY_GOALS.slice(),
    maps: clone(MAPS),
    default: clone(DEFAULT_CONFIG),
    normalize,
    get,
    save,
    reset
  };
})(window);
