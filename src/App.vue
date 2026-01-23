<script setup>
import { ref } from "vue";
import { useGameStore } from "./stores/gameStore";
import { ITEM_DB, LOCATIONS } from "./data/items";

const game = useGameStore();
const isShopOpen = ref(false);

const shopItems = [
  "food_biscuit",
  "med_kit",
  "gear_mask",
  "gear_card",
  "gear_armor_light", // <--- 新货上架
];

const toggleShop = () => (isShopOpen.value = !isShopOpen.value);

// 购买还是用之前的逻辑，不过现在有错误处理
const handleBuy = (id) => {
  if (game.player.money < Math.floor(ITEM_DB[id].price * 1.5)) {
    alert("资金不足！");
    return;
  }
  game.buy(id);
};

// 物品点击逻辑：是移动还是使用？
// 我们设定：左键点击是“使用/卖掉”，右键点击是“移动”
// 但为了简化操作，我们改成：
// 1. 商店模式：点击买
// 2. 整理模式：点击移动物品 (Transfer)
// 3. 使用模式：Shift+点击 是使用/卖出 (或者我们加个小按钮)
// --- 现在的简化方案：直接点击就是移动，按住 Shift 点击是使用 ---
const handleItemClick = (containerType, index, event) => {
  if (event.shiftKey) {
    // Shift + Click = 使用/卖出
    game.useItem(containerType, index);
  } else {
    // 普通点击 = 移动
    game.transferItem(containerType, index);
  }
};
</script>

<template>
  <div class="game-wrapper">
    <div class="bg-layer"></div>
    <div class="overlay-layer"></div>
    <div class="crt-lines"></div>

    <div class="terminal-container">
      <div v-if="game.isDead" class="death-screen">
        <div class="death-content">
          <h1 class="death-title">🛑 行动失败 (KIA)</h1>
          <p class="death-cause">死因: {{ game.deathReport.cause }}</p>

          <div class="lost-items-box">
            <p>⚠️ 遗失物资清单:</p>
            <div v-if="game.deathReport.lostItems.length === 0" class="no-loss">
              (万幸，你是个穷光蛋，没掉什么东西)
            </div>
            <div v-else class="lost-grid">
              <div
                v-for="item in game.deathReport.lostItems"
                :key="item.uid"
                class="lost-item"
              >
                <img :src="item.icon" class="lost-icon" />
                <span>{{ item.name }}</span>
              </div>
            </div>
          </div>

          <button @click="game.respawn" class="respawn-btn">
            接受现实并重生 (RESPAWN)
          </button>
        </div>
      </div>
      <header class="header">
        <div class="user-info">
          <div class="avatar-box">
            <img src="/avatar-biscuit.png" class="avatar-img" />
          </div>
          <div class="user-text">
            <span class="name">特工: {{ game.player.name }}</span>
            <span class="level">LV.{{ game.player.level }}</span>
          </div>
        </div>
        <div class="status-bar">
          <div class="status-item">
            <div class="bar-bg">
              <div
                class="bar-fill hp"
                :style="{
                  width: (game.player.hp / game.player.maxHp) * 100 + '%',
                }"
              ></div>
            </div>
            <span class="hp-text"
              >{{ game.player.hp }}/{{ game.player.maxHp }}</span
            >
          </div>
          <div class="status-item defense">
            <span class="shield-icon">🛡️</span>
            <span>{{ game.playerDefense }}</span>
          </div>
          <div class="status-item money">
            <span>$ {{ game.player.money }}</span>
          </div>
        </div>
      </header>

      <main class="main-content">
        <section class="panel action-panel">
          <div class="crt-screen">
            <div class="map-selector">
              <div class="map-title">
                目标: {{ LOCATIONS[game.currentLocation].name }}
              </div>
              <div class="map-btns">
                <button
                  v-for="(map, k) in LOCATIONS"
                  :key="k"
                  @click="game.setLocation(k)"
                  :class="['map-dot', { active: game.currentLocation === k }]"
                  :title="map.name"
                >
                  {{ k[0].toUpperCase() }}
                </button>
              </div>
            </div>

            <div class="btn-group">
              <button
                @click="game.scavenge"
                class="cyber-btn"
                :disabled="game.isBackpackFull"
              >
                <span class="btn-text">{{
                  game.isBackpackFull ? "背包已满" : "执行搜刮"
                }}</span>
                <span class="cost-tag"
                  >-{{ LOCATIONS[game.currentLocation].costHp }} HP</span
                >
              </button>
              <button @click="toggleShop" class="cyber-btn shop-btn">
                <span class="btn-text">黑市采购</span>
              </button>
            </div>

            <div class="tip-box">
              <p>💡 操作提示:</p>
              <p>• 点击物品 -> 存入/取出</p>
              <p>• Shift+点击 -> 吃掉/出售</p>
            </div>
          </div>
        </section>

        <section class="panel inventory-panel">
          <div v-if="isShopOpen" class="shop-view">
            <h3>🛒 黑市 (商品发往仓库)</h3>
            <div class="grid">
              <div
                v-for="id in shopItems"
                :key="id"
                class="grid-item shop-item"
                @click="handleBuy(id)"
              >
                <img :src="ITEM_DB[id].icon" class="item-icon" />
                <div class="item-name">{{ ITEM_DB[id].name }}</div>
                <div class="item-price">
                  $ {{ Math.floor(ITEM_DB[id].price * 1.5) }}
                </div>
              </div>
            </div>
            <button class="close-shop-btn" @click="toggleShop">完成采购</button>
          </div>

          <div v-else class="storage-view">
            <div class="container-box stash-box">
              <h3 class="container-title">🏠 仓库 (Stash)</h3>
              <div class="grid small-grid">
                <div
                  v-for="(item, idx) in game.player.stash"
                  :key="item.uid"
                  class="grid-item"
                  @click="handleItemClick('stash', idx, $event)"
                >
                  <img v-if="item.icon" :src="item.icon" class="item-icon" />
                  <div class="item-name">{{ item.name }}</div>
                </div>
              </div>
            </div>

            <div class="transfer-arrow">⬇️⬆️</div>

            <div class="container-box backpack-box">
              <h3 class="container-title">
                🎒 背包 ({{ game.player.backpack.length }}/{{
                  game.player.backpackCapacity
                }})
              </h3>
              <div class="grid small-grid">
                <div
                  v-for="(item, idx) in game.player.backpack"
                  :key="item.uid"
                  class="grid-item"
                  @click="handleItemClick('backpack', idx, $event)"
                >
                  <img v-if="item.icon" :src="item.icon" class="item-icon" />
                  <div class="item-name">{{ item.name }}</div>
                </div>
                <div
                  v-for="n in game.player.backpackCapacity -
                  game.player.backpack.length"
                  :key="n"
                  class="grid-item empty-slot"
                ></div>
              </div>
            </div>
          </div>
        </section>

        <section class="panel log-panel">
          <h3>系统日志</h3>
          <div class="log-list">
            <div v-for="(log, idx) in game.logs" :key="idx" class="log-line">
              {{ log }}
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style>
/* 复用基础样式，新增布局样式 */
body {
  margin: 0;
  background: #000;
  color: #e0e0e0;
  font-family: "Microsoft YaHei", monospace;
  overflow: hidden;
}
img {
  image-rendering: pixelated;
}
.game-wrapper {
  position: relative;
  width: 100vw;
  height: 100vh;
}
.bg-layer {
  position: absolute;
  width: 100%;
  height: 100%;
  background: url("/bg-terminal.png") center/cover;
  z-index: 0;
}
.overlay-layer {
  position: absolute;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1;
}
.crt-lines {
  position: absolute;
  width: 100%;
  height: 100%;
  background: linear-gradient(rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0.25) 50%);
  background-size: 100% 4px;
  pointer-events: none;
  z-index: 2;
}
.terminal-container {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 15px;
  box-sizing: border-box;
}

.header {
  display: flex;
  justify-content: space-between;
  background: rgba(0, 0, 0, 0.7);
  border: 1px solid #444;
  padding: 10px;
  margin-bottom: 15px;
}
.user-info {
  display: flex;
  align-items: center;
}
.avatar-box {
  width: 50px;
  height: 50px;
  border: 2px solid #0f0;
  margin-right: 10px;
  overflow: hidden;
}
.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.user-text {
  display: flex;
  flex-direction: column;
  font-size: 14px;
}
.name {
  color: #0f0;
  font-weight: bold;
}
.status-bar {
  display: flex;
  gap: 15px;
  align-items: center;
}
.bar-bg {
  width: 100px;
  height: 10px;
  background: #333;
  margin-right: 5px;
  border: 1px solid #666;
}
.bar-fill {
  height: 100%;
  background: #d32f2f;
  transition: width 0.3s;
}
.money {
  color: #f1c40f;
  font-weight: bold;
}

.main-content {
  display: flex;
  flex: 1;
  gap: 10px;
  min-height: 0;
}
.panel {
  background: rgba(10, 10, 10, 0.85);
  border: 1px solid #444;
  padding: 10px;
  display: flex;
  flex-direction: column;
  backdrop-filter: blur(4px);
}
h3 {
  margin: 0 0 10px 0;
  border-bottom: 1px solid #444;
  padding-bottom: 5px;
  color: #aaa;
  font-size: 14px;
}

/* Action Panel */
.action-panel {
  flex: 0 0 200px;
}
.map-selector {
  margin-bottom: 20px;
  text-align: center;
  border: 1px dashed #333;
  padding: 10px;
  background: rgba(0, 0, 0, 0.3);
}
.map-btns {
  display: flex;
  justify-content: center;
  gap: 5px;
  margin-top: 5px;
}
.map-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid #555;
  background: #222;
  color: #888;
  cursor: pointer;
  font-size: 10px;
}
.map-dot.active {
  background: #0f0;
  color: #000;
  border-color: #0f0;
}
.btn-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}
.cyber-btn {
  background: #111;
  border: 1px solid #0f0;
  color: #0f0;
  padding: 10px 0;
  width: 100%;
  cursor: pointer;
  transition: 0.2s;
}
.cyber-btn:hover {
  background: #0f0;
  color: #000;
}
.cyber-btn:disabled {
  border-color: #555;
  color: #555;
  cursor: not-allowed;
  background: #000;
}
.shop-btn {
  border-color: #f1c40f;
  color: #f1c40f;
}
.tip-box {
  margin-top: auto;
  font-size: 12px;
  color: #666;
  padding-top: 20px;
}

/* Inventory Split View */
.inventory-panel {
  flex: 2;
}
.storage-view {
  display: flex;
  height: 100%;
  gap: 5px;
}
.container-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid #333;
  background: rgba(0, 0, 0, 0.3);
  padding: 5px;
}
.container-title {
  font-size: 12px;
  color: #ddd;
  text-align: center;
  margin-bottom: 5px;
  background: #222;
  padding: 3px;
}
.stash-box {
  border-color: #444;
}
.backpack-box {
  border-color: #666;
}
.transfer-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #555;
  width: 20px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
  gap: 5px;
  overflow-y: auto;
  align-content: start;
}
.small-grid .grid-item {
  height: 60px;
  font-size: 10px;
}
.grid-item {
  background: rgba(60, 60, 60, 0.4);
  border: 1px solid #555;
  padding: 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  position: relative;
}
.grid-item:hover {
  border-color: #fff;
  background: rgba(80, 80, 80, 0.6);
}
.empty-slot {
  background: rgba(20, 20, 20, 0.3);
  border: 1px dashed #333;
  cursor: default;
}
.item-icon {
  width: 32px;
  height: 32px;
  margin-bottom: 2px;
}
.item-name {
  text-align: center;
  overflow: hidden;
  height: 24px;
  line-height: 12px;
  width: 100%;
}

/* Shop View */
.shop-view {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.shop-item {
  height: 90px;
  border-color: #f1c40f;
}
.item-price {
  color: #f1c40f;
  font-weight: bold;
}
.close-shop-btn {
  margin-top: 10px;
  padding: 10px;
  background: #222;
  color: #fff;
  border: 1px solid #555;
  cursor: pointer;
}

/* Logs */
.log-panel {
  flex: 1;
}
.log-list {
  overflow-y: auto;
  height: 100%;
  font-size: 12px;
  color: #888;
}
.log-line {
  margin-bottom: 3px;
  border-bottom: 1px dashed #222;
}
.log-line:first-child {
  color: #fff;
}

::-webkit-scrollbar {
  width: 4px;
}
::-webkit-scrollbar-thumb {
  background: #444;
}
/* 死亡弹窗样式 */
.death-screen {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(50, 0, 0, 0.9); /* 深红半透明背景 */
  z-index: 999; /* 盖住一切 */
  display: flex;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(5px);
}
.death-content {
  background: #000;
  border: 2px solid #d32f2f;
  padding: 40px;
  text-align: center;
  width: 400px;
  box-shadow: 0 0 50px rgba(211, 47, 47, 0.5);
}
.death-title {
  color: #d32f2f;
  font-size: 32px;
  margin: 0 0 10px 0;
  letter-spacing: 2px;
}
.death-cause {
  color: #fff;
  margin-bottom: 20px;
  font-style: italic;
}
.lost-items-box {
  background: #111;
  padding: 10px;
  border: 1px solid #333;
  margin-bottom: 20px;
  max-height: 200px;
  overflow-y: auto;
}
.lost-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  justify-content: center;
}
.lost-item {
  border: 1px solid #555;
  padding: 5px;
  font-size: 10px;
  color: #888;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 60px;
}
.lost-icon {
  width: 30px;
  height: 30px;
  filter: grayscale(100%);
  opacity: 0.7;
}
.respawn-btn {
  background: #d32f2f;
  color: #fff;
  border: none;
  padding: 15px 30px;
  font-size: 18px;
  cursor: pointer;
  font-weight: bold;
  width: 100%;
}
.respawn-btn:hover {
  background: #f44336;
}
.defense { color: #3498db; font-weight: bold; margin-right: 15px; }
.shield-icon { font-size: 16px; margin-right: 5px; }
</style>
