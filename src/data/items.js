export const ITEM_DB = {
  // --- 补给品 ---
  'food_biscuit': { id: 'food_biscuit', name: '军用饼干', type: 'food', price: 15, effect: 15, desc: '硬得像石头，但能填饱肚子。', icon: '/items/biscuit.png' },
  'med_kit': { id: 'med_kit', name: '急救包', type: 'med', price: 120, effect: 80, desc: '居家旅行必备。', icon: '/items/medkit.png' },
  
  // --- 关键装备 (Key Items) ---
  'gear_mask': { id: 'gear_mask', name: '防毒面具', type: 'gear', price: 500, desc: '进入 [污染区] 的必要装备。', icon: '/items/mask.png' },
  'gear_card': { id: 'gear_card', name: '红色门禁卡', type: 'gear', price: 2000, desc: '印着最高机密。', icon: '/items/card.png' },

  // --- 新增：战斗装备 (属性装) ---
  'gear_armor_light': { 
    id: 'gear_armor_light', name: '凯夫拉背心', type: 'gear', price: 1000, 
    defense: 15, // <--- 新增属性：防御力
    desc: '轻型防弹衣，能抵挡小口径子弹。', icon: '/items/vest.png' // 记得去MJ生成 vest.png
  },

  // --- 杂物/战利品 ---
  'junk_screw': { id: 'junk_screw', name: '生锈螺丝', type: 'junk', price: 5, desc: '工业垃圾。', icon: '/items/screw.png' },
  'junk_plastic': { id: 'junk_plastic', name: '塑料瓶', type: 'junk', price: 2, desc: '可以回收。', icon: '/items/plastic.png' },
  'loot_gpu': { id: 'loot_gpu', name: 'RTX 4090 (损)', type: 'loot', price: 600, desc: '曾经的卡皇。', icon: '/items/gpu.png' },
  'loot_cpu': { id: 'loot_cpu', name: '量子芯片', type: 'loot', price: 800, desc: '贵重电子元件。', icon: '/items/cpu.png' },
  'gold_bar': { id: 'gold_bar', name: '金条', type: 'rare', price: 1500, desc: '硬通货。', icon: '/items/gold.png' },
  'files_secret': { id: 'files_secret', name: '机密文件', type: 'rare', price: 3000, desc: '关于这场灾难的真相...', icon: '/items/files.png' }
};

export const LOCATIONS = {
  'ruins': {
    id: 'ruins', name: '废弃超市', minLevel: 1, costHp: 5, reqItem: null, 
    baseDmg: 5, // 区域基础伤害
    desc: '低风险区域。', loot: ['junk_plastic', 'junk_screw', 'food_biscuit']
  },
  'factory': {
    id: 'factory', name: '化工厂遗址', minLevel: 3, costHp: 15, reqItem: 'gear_mask', 
    baseDmg: 20, // 伤害较高
    desc: '有毒气。', loot: ['junk_screw', 'loot_gpu', 'loot_cpu']
  },
  'military': {
    id: 'military', name: '第7区基地', minLevel: 5, costHp: 30, reqItem: 'gear_card', 
    baseDmg: 40, // 极度危险
    desc: '极度危险。', loot: ['med_kit', 'gold_bar', 'files_secret', 'gear_armor_light'] // 这里也能捡到防弹衣
  }
};