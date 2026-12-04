(function exposeOrbitConfig(global) {
  const KEY = 'orbit-salvage-config-v1';
  const TYPES = ['scrap', 'crystal', 'cell', 'lens', 'hazard'];
  const MAPS = {
    garden: { label: 'Vườn tinh thể', description: 'Hai vành tinh thể cân đối, dễ làm quen.' },
    depot: { label: 'Kho tiếp vận', description: 'Các cột vật phẩm dày, có lõi lỗi xen kẽ.' },
    gateway: { label: 'Cổng quỹ đạo', description: 'Các vành đồng tâm, nhịp chơi dồn dập.' }
  };
  const DEFAULT_CONFIG = {
    version: 1,
    items: {
      scrap: { label: 'Mảnh vụn', points: 1 },
      crystal: { label: 'Tinh thể', points: 3 },
      cell: { label: 'Pin năng lượng', points: 7 },
      lens: { label: 'Thấu kính', points: 10 },
      hazard: { label: 'Lõi lỗi', points: 0 }
    },
    stages: [
      { name: 'Vườn tinh thể', seconds: 52, map: 'garden', goals: { crystal: 24, cell: 6 } },
      { name: 'Kho tiếp vận', seconds: 64, map: 'depot', goals: { cell: 13, lens: 6 } },
      { name: 'Cổng quỹ đạo', seconds: 53, map: 'gateway', goals: { crystal: 29, lens: 10 } }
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
    for (const type of TYPES) {
      const item = source.items?.[type];
      if (!item) continue;
      const label = String(item.label ?? '').trim();
      if (label) config.items[type].label = label.slice(0, 32);
      config.items[type].points = boundedNumber(item.points, config.items[type].points, 0, 999);
    }
    config.stages = config.stages.map((stage, index) => {
      const incoming = source.stages?.[index] || {};
      const goals = { ...stage.goals };
      for (const type of ['scrap', 'crystal', 'cell', 'lens']) {
        if (Object.hasOwn(incoming.goals || {}, type)) goals[type] = boundedNumber(incoming.goals[type], goals[type] || 0, 0, 999);
      }
      const name = String(incoming.name ?? '').trim();
      return {
        name: name ? name.slice(0, 36) : stage.name,
        seconds: boundedNumber(incoming.seconds, stage.seconds, 10, 300),
        map: Object.hasOwn(MAPS, incoming.map) ? incoming.map : stage.map,
        goals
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
    maps: clone(MAPS),
    default: clone(DEFAULT_CONFIG),
    normalize,
    get,
    save,
    reset
  };
})(window);
