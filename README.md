# 🐭 Rat Ops: Operation Biscuit

> "在废土中，贪婪是唯一的死罪，也是唯一的生存方式。"

A text-based extraction RPG inspired by **Escape from Tarkov** and **Delta Force**. Built with Electron + Vue 3 + Pinia.

## 🎮 Features (核心特性)

- **High-Stakes Extraction**: Bring gear into the raid. If you die, you lose everything in your backpack.
- **Dual Storage System**: Manage your secure **Stash** (Safe) vs. risky **Backpack** (Active).
- **Risk & Reward**: Deeper exploration yields better loot (GPU, Gold Bars) but increases combat risk.
- **Dynamic Combat**: RNG-based encounters mitigated by Gear Stats (Armor/Weapons).
- **Persistent Progression**: Auto-save system powered by Pinia.

## 🛠️ Tech Stack

- **Core**: Vue 3, Vite, Electron
- **State Management**: Pinia + Persistence Plugin
- **Style**: CSS3 (CRT/Terminal Aesthetic)

## 🚀 How to Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

rat-ops-pc/
├── electron/        # [主进程] 这里是管窗口、管系统文件的 (Node.js 环境)
│   └── main.js      # 程序的入口，比如定义窗口多大
├── src/             # [渲染进程] 这里是写 Vue 界面的 (网页环境)
│   ├── App.vue      # 你的主界面
│   ├── main.js      # Vue 的挂载点
│   ├── components/  # 放组件的地方
│   └── stores/      # (我们需要新建这个) 放游戏数据的地方
├── index.html       # 网页入口
└── package.json     # 项目配置

Electron 就像一个浏览器壳子。

Src 里面写的其实就是普通的 Vue 网页。

区别在于，有了 Electron，你的网页可以读取电脑硬盘、修改文件。

## 品牌标志

<img src="docs/brand/biscuit-smile.svg" width="40" height="40" alt="Biscuit Lab 笑脸饼干">

本项目统一使用 Biscuit Lab 的 [C 款「笑脸饼干」](docs/brand/biscuit-smile.svg) 作为品牌标志，保留项目名称。
