// src/stores/gameStore.js
import { defineStore } from 'pinia';
import { reactive, ref, computed } from 'vue';
import { ITEM_DB, LOCATIONS } from '../data/items'; 

export const useGameStore = defineStore('game', () => {
  
  // --- 1. 核心状态 ---
  const player = reactive({
    name: 'biscuit',
    level: 1,
    hp: 100,
    maxHp: 100,
    money: 500,
    // 初始化仓库给点吃的
    stash: [{ ...ITEM_DB['food_biscuit'], uid: 'init_1' }], 
    backpack: [],
    backpackCapacity: 12 
  });

  const logs = ref(["系统重启...", "防御模块已加载。"]);
  const currentLocation = ref('ruins');
  
  // 死亡相关
  const isDead = ref(false);
  const deathReport = reactive({ cause: '', lostItems: [] });

  // --- 2. 辅助计算 ---
  const addLog = (msg) => {
    const time = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    logs.value.unshift(`[${time}] ${msg}`);
    if (logs.value.length > 50) logs.value.pop();
  };

  const isBackpackFull = computed(() => player.backpack.length >= player.backpackCapacity);

  // 计算防御力：遍历背包，累加 defense 属性
  const playerDefense = computed(() => {
    if (!player.backpack) return 0;
    return player.backpack.reduce((total, item) => {
      return total + (item.defense || 0);
    }, 0);
  });

  // --- 3. 核心动作 ---

  const handleDeath = (cause) => {
    deathReport.cause = cause;
    // 浅拷贝背包内容用于展示
    deathReport.lostItems = [...player.backpack]; 
    // 清空背包
    player.backpack = []; 
    
    isDead.value = true;
    player.hp = 0;
    addLog(`💀 致命伤：${cause}`);
    addLog("🛑 信号丢失... 特工确认阵亡。");
  };

  const respawn = () => {
    isDead.value = false;
    player.hp = player.maxHp;
    addLog("🚑 医疗无人机介入完成，特工重新部署。");
  };

  const scavenge = () => {
    // 死人不能动，背包满不能搜
    if (isDead.value) return;
    if (isBackpackFull.value) {
      addLog("🎒 背包已满！请整理空间。");
      return;
    }

    const map = LOCATIONS[currentLocation.value];
    
    // 装备门槛检查
    if (map.reqItem) {
      const hasGear = player.backpack.some(i => i.id === map.reqItem);
      if (!hasGear) {
        addLog(`⛔ 拒绝访问：背包内缺少 [${ITEM_DB[map.reqItem].name}]`);
        return;
      }
    }

    // 1. 扣除跑图体力
    player.hp -= map.costHp;
    
    // 2. 随机遭遇战逻辑
    if (Math.random() < 0.4) { // 40% 几率遇敌
      const rawDamage = (map.baseDmg || 5) + Math.floor(Math.random() * 10);
      
      // 减伤计算
      const def = playerDefense.value;
      const actualDamage = Math.max(1, rawDamage - def); // 至少扣1血

      player.hp -= actualDamage;

      if (def > 0) {
        addLog(`🛡️ 护甲生效！承受 ${actualDamage} 伤 (减免 ${Math.min(rawDamage, def)})`);
      } else {
        addLog(`⚔️ 遭遇战斗！受到 ${actualDamage} 点伤害`);
      }
    }

    // 死亡判定
    if (player.hp <= 0) {
      handleDeath(`在 [${map.name}] 牺牲`);
      return;
    }

    // 3. 掉落结算
    if (Math.random() < 0.3) player.level++; 
    
    const pool = map.loot;
    if (Math.random() > 0.3) { // 70% 几率捡到东西
      const itemId = pool[Math.floor(Math.random() * pool.length)];
      if (ITEM_DB[itemId]) {
        player.backpack.push({ ...ITEM_DB[itemId], uid: Date.now() + Math.random() });
        addLog(`📦 获得物资：${ITEM_DB[itemId].name}`);
      }
    } else {
      addLog(`💨 区域安全，但一无所获。`);
    }
  };

  const buy = (itemId) => {
    const product = ITEM_DB[itemId];
    if (!product) return;
    const cost = Math.floor(product.price * 1.5); 
    if (player.money >= cost) {
      player.money -= cost;
      // 这里的 uid 必须唯一
      player.stash.push({ ...product, uid: Date.now() + Math.random() });
      addLog(`🛒 购买成功：[${product.name}] 已发往仓库`);
    } else {
      addLog(`❌ 资金不足`);
    }
  };

  const useItem = (containerType, index) => {
    const container = containerType === 'stash' ? player.stash : player.backpack;
    const item = container[index];
    if (!item) return;

    // 装备不能直接吃
    if (item.type === 'gear') {
      addLog(`🛡️ 装备 [${item.name}] 请点击移动到背包以生效。`);
      return;
    }

    if (item.type === 'food' || item.type === 'med') {
      if (player.hp >= player.maxHp) {
        addLog("❤️ 生命值已满。");
        return;
      }
      const recover = item.effect || 10;
      player.hp = Math.min(player.hp + recover, player.maxHp);
      container.splice(index, 1);
      addLog(`🍽️ 使用 ${item.name}，恢复 ${recover}HP`);
    } else {
      player.money += item.price;
      container.splice(index, 1);
      addLog(`💰 出售 ${item.name}，获得 $${item.price}`);
    }
  };

  // --- 修复了这里的逻辑错误 ---
  const transferItem = (fromType, index) => {
    const source = fromType === 'stash' ? player.stash : player.backpack;
    const target = fromType === 'stash' ? player.backpack : player.stash;
    
    // 修正：从仓库到背包，检查 backpackCapacity；反之则无限(9999)
    const limit = fromType === 'stash' ? player.backpackCapacity : 9999; 

    if (target.length >= limit) {
      addLog(`❌ 目标容器已满！`);
      return;
    }
    
    // 移动逻辑
    const item = source[index];
    source.splice(index, 1);
    target.push(item);
  };

  const setLocation = (mapId) => {
    currentLocation.value = mapId;
    addLog(`🗺️ 目标切换：${LOCATIONS[mapId].name}`);
  };

  // 必须把 computed 属性 playerDefense 导出去！
  return { 
    player, logs, currentLocation, isBackpackFull, 
    isDead, deathReport, playerDefense,
    scavenge, buy, useItem, transferItem, setLocation, respawn 
  };
}, { persist: true });