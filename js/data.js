(function () {
  'use strict';

  const Sprout = (window.Sprout = window.Sprout || {});

  const CONFIG = Object.freeze({
    GRID_COLS: 12,
    GRID_ROWS: 8,
    TILE: 60,
    VIEW_W: 720,
    VIEW_H: 480,
    BASE_HP: 20,
    SELL_RATE: 0.7,
    SKILL_COOLDOWN: 34,
    SKILL_RADIUS: 112,
    SKILL_DAMAGE: 125,
    THREE_STAR_HP: 17,
    TWO_STAR_HP: 10,
    SAVE_KEY: 'star-sprout-guard.save.v1',
    MAX_SUBSTEPS: 8
  });

  const PALETTES = {
    meadow: {
      grassA: '#28543f',
      grassB: '#2e6047',
      grassC: '#376c4e',
      grassDark: '#1b3d30',
      leaf: '#71c55d',
      leafDark: '#3f8a4b',
      flower: '#ffc6d9',
      flowerAlt: '#ffe08a',
      water: '#2c6170',
      waterLight: '#55a0a8',
      pathA: '#956a47',
      pathB: '#a97a50',
      pathDark: '#60452f',
      stone: '#7d8f78',
      fog: 'rgba(10, 28, 28, .12)',
      glow: '#f6d56b'
    },
    creek: {
      grassA: '#234b45',
      grassB: '#29584f',
      grassC: '#32655a',
      grassDark: '#163a37',
      leaf: '#69c2a0',
      leafDark: '#347961',
      flower: '#b6d7ff',
      flowerAlt: '#ffe5a7',
      water: '#1e4f68',
      waterLight: '#59a4bd',
      pathA: '#8a7159',
      pathB: '#a08768',
      pathDark: '#554334',
      stone: '#728b8c',
      fog: 'rgba(11, 35, 49, .14)',
      glow: '#8fe8e6'
    },
    grove: {
      grassA: '#3d315b',
      grassB: '#48396a',
      grassC: '#544478',
      grassDark: '#2b2345',
      leaf: '#80cf81',
      leafDark: '#4b8e6c',
      flower: '#ef9ce5',
      flowerAlt: '#80e3da',
      water: '#3f3f77',
      waterLight: '#7f7dd3',
      pathA: '#78634f',
      pathB: '#8b7459',
      pathDark: '#4c3c36',
      stone: '#817b8d',
      fog: 'rgba(30, 18, 54, .16)',
      glow: '#baf083'
    },
    ruins: {
      grassA: '#3b4139',
      grassB: '#464c40',
      grassC: '#535846',
      grassDark: '#292d27',
      leaf: '#93c277',
      leafDark: '#57744b',
      flower: '#8de3dd',
      flowerAlt: '#efbd78',
      water: '#263f58',
      waterLight: '#527f9f',
      pathA: '#796f60',
      pathB: '#8b806d',
      pathDark: '#4e493e',
      stone: '#8e8b7c',
      fog: 'rgba(25, 25, 29, .18)',
      glow: '#84e5df'
    },
    endless: {
      grassA: '#28354d',
      grassB: '#303f59',
      grassC: '#394a66',
      grassDark: '#1a2436',
      leaf: '#71c9b0',
      leafDark: '#3d7a70',
      flower: '#f4b4e7',
      flowerAlt: '#ffe290',
      water: '#253f64',
      waterLight: '#5d91b8',
      pathA: '#675b68',
      pathB: '#7b6d76',
      pathDark: '#413942',
      stone: '#7e8297',
      fog: 'rgba(8, 20, 38, .18)',
      glow: '#a9d5ff'
    }
  };

  const TOWERS = {
    pea: {
      id: 'pea',
      name: '豌豆弩手',
      short: '豌豆',
      role: '单体速射',
      blurb: '便宜、稳定，专门点名跑得最快的小虫。',
      cost: 60,
      upgradeCosts: [55, 95],
      attack: 'projectile',
      color: '#84db6a',
      dark: '#397b49',
      accent: '#d8ff9b',
      stats: [
        { damage: 13, cooldown: 0.62, range: 132, projectileSpeed: 510, shots: 1 },
        { damage: 21, cooldown: 0.53, range: 148, projectileSpeed: 540, shots: 1 },
        { damage: 33, cooldown: 0.45, range: 166, projectileSpeed: 580, shots: 2 }
      ]
    },
    cannon: {
      id: 'cannon',
      name: '萝卜重炮',
      short: '重炮',
      role: '范围爆破',
      blurb: '把一整筐萝卜砸进虫群里，满级还能砸晕敌人。',
      cost: 105,
      upgradeCosts: [90, 140],
      attack: 'areaProjectile',
      color: '#ff9b57',
      dark: '#8f422f',
      accent: '#ffe29a',
      stats: [
        { damage: 34, cooldown: 1.75, range: 145, projectileSpeed: 260, splash: 52, stun: 0 },
        { damage: 52, cooldown: 1.6, range: 160, projectileSpeed: 290, splash: 60, stun: 0 },
        { damage: 74, cooldown: 1.42, range: 176, projectileSpeed: 320, splash: 70, stun: 0.45 }
      ]
    },
    frost: {
      id: 'frost',
      name: '薄荷冰晶',
      short: '冰晶',
      role: '减速控场',
      blurb: '发射带霜的薄荷晶片，让整条路都慢下来。',
      cost: 80,
      upgradeCosts: [70, 110],
      attack: 'slowProjectile',
      color: '#78dff2',
      dark: '#2a6989',
      accent: '#d7fbff',
      stats: [
        { damage: 7, cooldown: 1.05, range: 126, projectileSpeed: 420, slow: 0.38, slowDuration: 1.7, freezeChance: 0 },
        { damage: 11, cooldown: 0.92, range: 142, projectileSpeed: 450, slow: 0.47, slowDuration: 2.0, freezeChance: 0 },
        { damage: 16, cooldown: 0.78, range: 160, projectileSpeed: 480, slow: 0.58, slowDuration: 2.4, freezeChance: 0.18, freezeDuration: 0.7 }
      ]
    },
    sun: {
      id: 'sun',
      name: '向阳花房',
      short: '向阳花',
      role: '星币生产',
      blurb: '定时产出星币。越早种下，金色回响越丰厚。',
      cost: 75,
      upgradeCosts: [60, 100],
      attack: 'income',
      color: '#ffd75e',
      dark: '#a06a29',
      accent: '#fff4b5',
      stats: [
        { damage: 0, cooldown: 7.2, range: 0, income: 12, interval: 7.2 },
        { damage: 0, cooldown: 6.6, range: 0, income: 20, interval: 6.6 },
        { damage: 0, cooldown: 5.8, range: 0, income: 31, interval: 5.8 }
      ]
    },
    tesla: {
      id: 'tesla',
      name: '闪电菇',
      short: '闪电菇',
      role: '连锁打击',
      blurb: '电流会在虫群之间跳跃，适合应付成堆的敌人。',
      cost: 130,
      upgradeCosts: [105, 160],
      attack: 'chain',
      color: '#f3ed83',
      dark: '#6b6840',
      accent: '#fffbb0',
      stats: [
        { damage: 15, cooldown: 1.35, range: 130, chains: 3 },
        { damage: 23, cooldown: 1.18, range: 146, chains: 4 },
        { damage: 36, cooldown: 1.0, range: 164, chains: 6 }
      ]
    }
  };

  const TOWER_ORDER = ['pea', 'cannon', 'frost', 'sun', 'tesla'];

  const ENEMIES = {
    slime: {
      id: 'slime',
      name: '露滴团',
      hp: 46,
      speed: 30,
      reward: 6,
      damage: 1,
      radius: 13,
      armor: 0,
      color: '#72d66e'
    },
    runner: {
      id: 'runner',
      name: '赤足虫',
      hp: 34,
      speed: 58,
      reward: 7,
      damage: 1,
      radius: 11,
      armor: 0,
      color: '#ff9860'
    },
    beetle: {
      id: 'beetle',
      name: '铁壳虫',
      hp: 125,
      speed: 25,
      reward: 11,
      damage: 2,
      radius: 15,
      armor: 4,
      color: '#7396c5'
    },
    moth: {
      id: 'moth',
      name: '月蛾',
      hp: 75,
      speed: 46,
      reward: 9,
      damage: 1,
      radius: 12,
      armor: 0,
      hover: true,
      color: '#d8a6ff'
    },
    brute: {
      id: 'brute',
      name: '荆棘兽',
      hp: 520,
      speed: 20,
      reward: 32,
      damage: 4,
      radius: 19,
      armor: 6,
      color: '#9ab24c'
    },
    boss: {
      id: 'boss',
      name: '月蚀蜗牛',
      hp: 3800,
      speed: 16,
      reward: 160,
      damage: 6,
      radius: 26,
      armor: 10,
      boss: true,
      color: '#b287ed'
    }
  };

  const levels = [
    {
      id: 'meadow',
      number: '1-1',
      name: '萤火草甸',
      subtitle: '风吹过第一片星光',
      difficulty: '轻松',
      difficultyClass: 'easy',
      theme: 'meadow',
      startingCoins: 170,
      hpGrowth: 0.095,
      hpExp: 1.085,
      speedGrowth: 0.0045,
      speedCap: 0.2,
      waveBonusGrowth: 2,
      route: [[0, 2], [9, 2], [9, 4], [2, 4], [2, 6], [10, 6]],
      spots: [
        [1, 0], [3, 0], [5, 0], [7, 0], [10, 0],
        [1, 3], [4, 3], [6, 3], [8, 3], [10, 3],
        [1, 5], [4, 5], [6, 5], [8, 5], [11, 5],
        [1, 7], [4, 7], [6, 7], [8, 7], [11, 7],
        [11, 1]
      ],
      waves: [
        { name: '试探', groups: [{ type: 'slime', count: 6, gap: 0.95 }], bonus: 12 },
        { name: '两只脚更快', groups: [{ type: 'slime', count: 8, gap: 0.8 }, { type: 'runner', count: 3, gap: 0.7, delay: 3.5 }], bonus: 14 },
        { name: '硬壳来客', groups: [{ type: 'slime', count: 10, gap: 0.7 }, { type: 'runner', count: 5, gap: 0.6, delay: 2 }, { type: 'beetle', count: 2, gap: 1.5, delay: 7 }], bonus: 16 },
        { name: '振翅之夜', groups: [{ type: 'beetle', count: 4, gap: 1.3 }, { type: 'runner', count: 8, gap: 0.45, delay: 2 }, { type: 'moth', count: 3, gap: 0.9, delay: 7 }], bonus: 18 },
        { name: '虫潮上涌', groups: [{ type: 'slime', count: 12, gap: 0.5 }, { type: 'moth', count: 6, gap: 0.7, delay: 3 }, { type: 'beetle', count: 4, gap: 1.2, delay: 7 }], bonus: 20 },
        { name: '荆棘脚印', groups: [{ type: 'runner', count: 12, gap: 0.4 }, { type: 'beetle', count: 6, gap: 1, delay: 3 }, { type: 'brute', count: 1, gap: 1, delay: 8 }], bonus: 22 },
        { name: '月影重叠', groups: [{ type: 'moth', count: 10, gap: 0.5 }, { type: 'slime', count: 10, gap: 0.45, delay: 2 }, { type: 'beetle', count: 6, gap: 0.9, delay: 5 }, { type: 'runner', count: 8, gap: 0.4, delay: 9 }], bonus: 26 },
        { name: '蜗牛王登场', groups: [{ type: 'boss', count: 1, gap: 1, delay: 2 }, { type: 'slime', count: 8, gap: 0.8 }, { type: 'runner', count: 6, gap: 0.5 }, { type: 'beetle', count: 3, gap: 1.2, delay: 6 }], bonus: 50, boss: true }
      ]
    },
    {
      id: 'creek',
      number: '1-2',
      name: '月溪浅滩',
      subtitle: '水声会藏住虫子的脚步',
      difficulty: '普通',
      difficultyClass: 'normal',
      theme: 'creek',
      startingCoins: 190,
      hpGrowth: 0.13,
      hpExp: 1.14,
      speedGrowth: 0.0055,
      speedCap: 0.24,
      waveBonusGrowth: 2,
      route: [[0, 0], [6, 0], [6, 2], [1, 2], [1, 4], [8, 4], [8, 6], [4, 6], [4, 7], [11, 7]],
      spots: [
        [2, 1], [4, 1], [8, 1], [10, 1],
        [3, 3], [5, 3], [7, 3], [9, 3], [11, 3],
        [2, 5], [5, 5], [7, 5], [9, 5], [10, 5], [11, 5],
        [1, 7], [2, 7], [9, 6], [10, 6], [11, 6]
      ],
      water: [[0, 4], [0, 5], [0, 6], [0, 7], [3, 1], [5, 1]],
      waves: [
        { name: '浅滩初响', groups: [{ type: 'slime', count: 7, gap: 0.85 }], bonus: 13 },
        { name: '湿漉漉的脚印', groups: [{ type: 'runner', count: 8, gap: 0.55 }, { type: 'slime', count: 6, gap: 0.9, delay: 2 }], bonus: 15 },
        { name: '铁壳渡水', groups: [{ type: 'beetle', count: 4, gap: 1.2 }, { type: 'slime', count: 8, gap: 0.7, delay: 3 }], bonus: 17 },
        { name: '翅膀拍水', groups: [{ type: 'moth', count: 8, gap: 0.55 }, { type: 'runner', count: 6, gap: 0.6, delay: 4 }], bonus: 19 },
        { name: '溪谷惊雷', groups: [{ type: 'beetle', count: 5, gap: 1.1 }, { type: 'slime', count: 10, gap: 0.55, delay: 2 }, { type: 'brute', count: 1, delay: 8 }], bonus: 22 },
        { name: '月蛾扑灯', groups: [{ type: 'moth', count: 10, gap: 0.45 }, { type: 'beetle', count: 4, gap: 1, delay: 4 }], bonus: 24 },
        { name: '荆棘逆流', groups: [{ type: 'brute', count: 2, gap: 2.2 }, { type: 'runner', count: 12, gap: 0.38, delay: 2 }, { type: 'slime', count: 8, gap: 0.6, delay: 6 }], bonus: 28 },
        { name: '铁甲潮汐', groups: [{ type: 'beetle', count: 8, gap: 0.9 }, { type: 'moth', count: 8, gap: 0.6, delay: 3 }], bonus: 30 },
        { name: '巨影浮水', groups: [{ type: 'brute', count: 3, gap: 1.8 }, { type: 'beetle', count: 6, gap: 0.9, delay: 3 }, { type: 'runner', count: 10, gap: 0.35, delay: 7 }], bonus: 34 },
        { name: '月蚀涨潮', groups: [{ type: 'boss', count: 1, delay: 2 }, { type: 'brute', count: 2, gap: 2, delay: 4 }, { type: 'runner', count: 8, gap: 0.45, delay: 1 }, { type: 'beetle', count: 4, gap: 1.1, delay: 7 }], bonus: 58, boss: true }
      ]
    },
    {
      id: 'grove',
      number: '1-3',
      name: '蘑菇秘境',
      subtitle: '孢子发亮时，别相信安静',
      difficulty: '挑战',
      difficultyClass: 'hard',
      theme: 'grove',
      startingCoins: 215,
      hpGrowth: 0.16,
      hpExp: 1.18,
      speedGrowth: 0.0065,
      speedCap: 0.28,
      waveBonusGrowth: 2,
      route: [[0, 1], [10, 1], [10, 3], [2, 3], [2, 5], [8, 5], [8, 7], [5, 7]],
      spots: [
        [2, 0], [5, 0], [8, 0],
        [1, 2], [5, 2], [7, 2], [9, 2], [11, 2],
        [4, 4], [6, 4], [9, 4], [11, 4],
        [3, 6], [5, 6], [7, 6],
        [1, 7], [3, 7], [9, 7], [10, 7], [11, 7]
      ],
      waves: [
        { name: '孢子苏醒', groups: [{ type: 'slime', count: 8, gap: 0.75 }], bonus: 14 },
        { name: '轻足入林', groups: [{ type: 'runner', count: 10, gap: 0.45 }, { type: 'moth', count: 4, gap: 0.8, delay: 3 }], bonus: 17 },
        { name: '铁甲成排', groups: [{ type: 'beetle', count: 5, gap: 1 }, { type: 'slime', count: 10, gap: 0.55, delay: 2 }], bonus: 19 },
        { name: '月光迷航', groups: [{ type: 'moth', count: 10, gap: 0.4 }, { type: 'brute', count: 1, delay: 4 }], bonus: 22 },
        { name: '双重铁壳', groups: [{ type: 'beetle', count: 8, gap: 0.8 }, { type: 'runner', count: 10, gap: 0.35, delay: 4 }], bonus: 25 },
        { name: '蜗牛巡林', groups: [{ type: 'boss', count: 1, delay: 2 }, { type: 'slime', count: 10, gap: 0.5, delay: 2 }], bonus: 45, boss: true },
        { name: '荆棘王座', groups: [{ type: 'brute', count: 3, gap: 1.6 }, { type: 'moth', count: 8, gap: 0.5, delay: 4 }], bonus: 30 },
        { name: '虫潮没膝', groups: [{ type: 'beetle', count: 10, gap: 0.65 }, { type: 'slime', count: 12, gap: 0.4, delay: 3 }], bonus: 33 },
        { name: '刺背狂奔', groups: [{ type: 'brute', count: 4, gap: 1.4 }, { type: 'runner', count: 14, gap: 0.28, delay: 2 }], bonus: 36 },
        { name: '三重月影', groups: [{ type: 'moth', count: 12, gap: 0.35 }, { type: 'beetle', count: 8, gap: 0.7, delay: 3 }, { type: 'brute', count: 2, gap: 1.6, delay: 6 }], bonus: 40 },
        { name: '秘林总攻', groups: [{ type: 'brute', count: 5, gap: 1.25 }, { type: 'beetle', count: 10, gap: 0.65, delay: 2 }, { type: 'moth', count: 10, gap: 0.4, delay: 5 }], bonus: 45 },
        { name: '月蚀之核', groups: [{ type: 'boss', count: 1, delay: 2 }, { type: 'brute', count: 3, gap: 1.4, delay: 3 }, { type: 'beetle', count: 8, gap: 0.7, delay: 6 }, { type: 'moth', count: 10, gap: 0.35, delay: 9 }], bonus: 70, boss: true }
      ]
    },
    {
      id: 'ruins',
      number: '1-4',
      name: '星陨遗迹',
      subtitle: '最后一道光，落在萝卜叶尖',
      difficulty: '噩梦',
      difficultyClass: 'nightmare',
      theme: 'ruins',
      startingCoins: 245,
      hpGrowth: 0.19,
      hpExp: 1.13,
      speedGrowth: 0.0075,
      speedCap: 0.32,
      waveBonusGrowth: 2,
      route: [[0, 3], [3, 3], [3, 1], [6, 1], [6, 5], [1, 5], [1, 7], [11, 7]],
      spots: [
        [1, 0], [4, 0], [5, 0], [7, 0], [9, 0],
        [2, 2], [4, 2], [5, 2], [8, 2], [10, 2], [11, 2],
        [2, 4], [4, 4], [7, 4], [8, 4], [10, 4], [11, 4],
        [2, 6], [3, 6], [5, 6], [7, 6], [8, 6], [9, 6], [10, 6]
      ],
      waves: [
        { name: '遗迹回声', groups: [{ type: 'beetle', count: 5, gap: 1.05 }, { type: 'runner', count: 6, gap: 0.55, delay: 2 }], bonus: 16 },
        { name: '无光虫潮', groups: [{ type: 'slime', count: 14, gap: 0.45 }, { type: 'moth', count: 6, gap: 0.65, delay: 3 }], bonus: 19 },
        { name: '荆棘开路', groups: [{ type: 'brute', count: 2, gap: 1.8 }, { type: 'runner', count: 12, gap: 0.32, delay: 2 }], bonus: 22 },
        { name: '铁壳星屑', groups: [{ type: 'beetle', count: 8, gap: 0.7 }, { type: 'moth', count: 10, gap: 0.4, delay: 3 }], bonus: 25 },
        { name: '第一声蚀响', groups: [{ type: 'boss', count: 1, delay: 2 }, { type: 'slime', count: 15, gap: 0.38, delay: 1 }], bonus: 48, boss: true },
        { name: '荆棘列阵', groups: [{ type: 'brute', count: 4, gap: 1.3 }, { type: 'beetle', count: 10, gap: 0.6, delay: 3 }], bonus: 30 },
        { name: '月蛾风暴', groups: [{ type: 'moth', count: 16, gap: 0.28 }, { type: 'runner', count: 16, gap: 0.25, delay: 3 }], bonus: 33 },
        { name: '第二声蚀响', groups: [{ type: 'boss', count: 1, delay: 2 }, { type: 'brute', count: 2, gap: 1.8, delay: 4 }, { type: 'beetle', count: 6, gap: 0.75, delay: 6 }], bonus: 52, boss: true },
        { name: '虫海覆城', groups: [{ type: 'beetle', count: 14, gap: 0.48 }, { type: 'slime', count: 18, gap: 0.28, delay: 2 }], bonus: 38 },
        { name: '刺背巨兽', groups: [{ type: 'brute', count: 5, gap: 1.1 }, { type: 'moth', count: 14, gap: 0.3, delay: 3 }], bonus: 41 },
        { name: '赤足奔雷', groups: [{ type: 'runner', count: 24, gap: 0.2 }, { type: 'beetle', count: 10, gap: 0.5, delay: 4 }], bonus: 45 },
        { name: '第三次月蚀', groups: [{ type: 'boss', count: 1, delay: 2 }, { type: 'brute', count: 4, gap: 1.4, delay: 3 }, { type: 'moth', count: 10, gap: 0.35, delay: 6 }], bonus: 58, boss: true },
        { name: '星陨前夜', groups: [{ type: 'brute', count: 6, gap: 1 }, { type: 'beetle', count: 14, gap: 0.45, delay: 2 }, { type: 'runner', count: 14, gap: 0.22, delay: 5 }], bonus: 52 },
        { name: '守住最后的光', groups: [{ type: 'boss', count: 2, gap: 5, delay: 2 }, { type: 'brute', count: 4, gap: 1.3, delay: 3 }, { type: 'beetle', count: 10, gap: 0.55, delay: 7 }, { type: 'moth', count: 10, gap: 0.35, delay: 10 }], bonus: 100, boss: true, finale: true }
      ]
    }
  ];

  const endlessLevel = {
    id: 'endless',
    number: '∞',
    name: '星夜无尽',
    subtitle: '今晚的虫潮，没有尽头',
    difficulty: '无尽',
    difficultyClass: 'endless',
    theme: 'endless',
    startingCoins: 265,
    hpGrowth: 0.14,
    hpExp: 1.16,
    speedGrowth: 0.01,
    speedCap: 0.38,
    endless: true,
    route: [[0, 0], [2, 0], [2, 4], [7, 4], [7, 1], [10, 1], [10, 6], [5, 6], [5, 7], [11, 7]],
    spots: [
      [1, 2], [3, 1], [4, 1], [5, 1], [9, 2], [11, 2],
      [0, 3], [3, 3], [5, 3], [8, 3], [9, 3], [11, 3],
      [3, 5], [4, 5], [6, 5], [8, 5], [9, 5], [11, 5],
      [1, 6], [2, 6], [3, 6], [4, 6], [2, 7], [0, 5]
    ],
    water: [[0, 6], [0, 7], [11, 0]],
    waves: []
  };

  const LEVELS = levels.concat([endlessLevel]);

  const ENDLESS_WAVE_NAMES = [
    '虫潮初醒', '露水惊雷', '铁壳集结', '群蛾乱舞', '蚀月回声',
    '荆棘涨潮', '星屑风暴', '断桥虫影', '月下围城', '长夜将明'
  ];

  function cellKey(c, r) {
    return c + ',' + r;
  }

  function expandRoute(route) {
    const cells = [];
    const seen = new Set();

    function add(c, r) {
      const key = cellKey(c, r);
      if (!seen.has(key)) {
        seen.add(key);
        cells.push([c, r]);
      }
    }

    if (!route || !route.length) return cells;
    add(route[0][0], route[0][1]);

    for (let i = 1; i < route.length; i += 1) {
      let [c, r] = route[i - 1];
      const [targetC, targetR] = route[i];
      if (c !== targetC && r !== targetR) {
        throw new Error('Route segments must be axis-aligned: ' + route);
      }
      const stepC = Math.sign(targetC - c);
      const stepR = Math.sign(targetR - r);
      while (c !== targetC || r !== targetR) {
        c += stepC;
        r += stepR;
        add(c, r);
      }
    }
    return cells;
  }

  function routePoints(level) {
    return level.route.map(([c, r]) => ({
      x: (c + 0.5) * CONFIG.TILE,
      y: (r + 0.5) * CONFIG.TILE
    }));
  }

  function getLevel(id) {
    return LEVELS.find((level) => level.id === id) || LEVELS[0];
  }

  function getEndlessWave(waveNumber) {
    const wave = Math.max(1, Math.floor(waveNumber));
    const groups = [];
    const isBoss = wave % 5 === 0;
    const unlockTier = Math.min(4, Math.floor(wave / 3));
    const baseSlime = 6 + Math.min(24, wave * 2);

    groups.push({ type: 'slime', count: Math.max(3, Math.round(baseSlime * 0.55)), gap: Math.max(0.22, 0.85 - wave * 0.018) });

    if (wave >= 2) {
      groups.push({
        type: 'runner',
        count: Math.min(22, 3 + Math.floor(wave * 1.15)),
        gap: Math.max(0.16, 0.55 - wave * 0.012),
        delay: 2
      });
    }
    if (wave >= 4 && unlockTier >= 1) {
      groups.push({
        type: 'beetle',
        count: Math.min(14, 2 + Math.floor(wave * 0.55)),
        gap: Math.max(0.35, 0.9 - wave * 0.012),
        delay: 4
      });
    }
    if (wave >= 7 && unlockTier >= 2) {
      groups.push({
        type: 'moth',
        count: Math.min(16, 3 + Math.floor(wave * 0.6)),
        gap: Math.max(0.2, 0.55 - wave * 0.01),
        delay: 5
      });
    }
    if (wave >= 9 && unlockTier >= 3) {
      groups.push({
        type: 'brute',
        count: Math.min(6, 1 + Math.floor(wave / 4)),
        gap: Math.max(0.8, 1.8 - wave * 0.02),
        delay: 6
      });
    }
    if (isBoss) {
      groups.push({
        type: 'boss',
        count: wave >= 20 ? 2 : 1,
        gap: 4,
        delay: wave >= 20 ? 1 : 3
      });
    }

    return {
      name: ENDLESS_WAVE_NAMES[(wave - 1) % ENDLESS_WAVE_NAMES.length] + (wave > ENDLESS_WAVE_NAMES.length ? ' · ' + wave : ''),
      groups,
      bonus: 12 + Math.min(58, wave * 3),
      boss: isBoss,
      endlessWave: wave
    };
  }

  Sprout.CONFIG = CONFIG;
  Sprout.PALETTES = PALETTES;
  Sprout.TOWERS = TOWERS;
  Sprout.TOWER_ORDER = TOWER_ORDER;
  Sprout.ENEMIES = ENEMIES;
  Sprout.LEVELS = LEVELS;
  Sprout.getLevel = getLevel;
  Sprout.getEndlessWave = getEndlessWave;
  Sprout.expandRoute = expandRoute;
  Sprout.routePoints = routePoints;
  Sprout.cellKey = cellKey;
})();
