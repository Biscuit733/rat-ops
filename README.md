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