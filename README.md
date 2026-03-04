# Octopus Light Share 🐙

**章鱼快传 —— 轻量、易用的跨设备文件传输助手**

无需注册、无需安装，打开浏览器即可在两台设备之间快速传输文字和文件。发送方生成 4 位动态码，接收方输入动态码即可建立连接，支持双向实时传输。
在线体验：[章鱼快传](https://chat.xiaozhangyu.fun)

## 功能特性

- **文字传输** — 支持普通文本和代码，代码自动语法高亮（25+ 语言）
- **文件传输** — 点击上传或拖拽上传，可配置大小限制（默认 5 MB）
- **代码编辑器模式** — 内置代码编辑面板，支持语言选择和实时预览
- **4 位动态码** — 简单易记，有效期可配置（默认 5 分钟）
- **双向传输** — 连接建立后双方均可发送和接收
- **响应式布局** — 适配桌面和移动设备
- **零依赖前端** — 无需构建工具，纯 HTML/CSS/JS

---

## 环境要求

在开始之前，请确保你的电脑已安装：

| 依赖 | 最低版本 | 说明 |
|------|----------|------|
| [Node.js](https://nodejs.org/) | 14.x 或更高 | 运行本项目的 JavaScript 运行时 |
| [npm](https://www.npmjs.com/) | 随 Node.js 一起安装 | 用于安装项目依赖 |

> **提示：** 若你尚未安装 Node.js 和 npm，请先根据下方「依赖安装」完成安装，再继续「快速开始」。

---

## 依赖安装

### Linux

**方式一：使用 NodeSource 安装（推荐）**

适用于 Ubuntu、Debian、CentOS 等。以 Ubuntu/Debian 为例：

```bash
# 安装 curl（若未安装）
sudo apt update
sudo apt install -y curl

# 添加 NodeSource 仓库（以 Node.js 20 LTS 为例）
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# 安装 Node.js（会同时安装 npm）
sudo apt install -y nodejs

# 验证
node -v   # 应显示 v20.x.x
npm -v    # 应显示 10.x.x 或更高
```

- 官方安装说明与其它版本：[NodeSource 文档](https://github.com/nodesource/distributions#installation-instructions)
- 若使用其它发行版，可参考：[Node.js 官方「通过包管理器安装」](https://nodejs.org/en/download/package-manager)

**方式二：使用 nvm（适合需要多版本 Node 的用户）**

```bash
# 安装 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
# 重新打开终端后
nvm install 20
nvm use 20
node -v && npm -v
```

- nvm 安装与用法：[nvm GitHub](https://github.com/nvm-sh/nvm)

### Windows

1. 打开 [Node.js 官网下载页](https://nodejs.org/zh-cn/download/)。
2. 选择 **LTS（长期支持版）**，下载 Windows 安装包（`.msi`）。
3. 双击运行安装包，按向导下一步安装（建议勾选「Automatically install the necessary tools」）。
4. 安装完成后，打开 **命令提示符（CMD）** 或 **PowerShell**，执行：

   ```powershell
   node -v
   npm -v
   ```

   若能看到版本号，说明安装成功。

- 图文教程可参考：[Node.js 中文网 - 在 Windows 上安装](https://nodejs.org/zh-cn/docs/guides/getting-started-guide/)

---

## 快速开始

以下步骤在 **Linux** 和 **Windows** 上基本相同，只需使用各自系统的终端（Linux：终端 / Windows：CMD 或 PowerShell）。

### 1. 克隆项目

```bash
git clone https://github.com/xiaozhangyu250/Octopus-Light-Share.git
cd Octopus-Light-Share
```

> 若你没有安装 Git，可先安装：
> - **Linux (Ubuntu/Debian):** `sudo apt install git`
> - **Windows:** 从 [Git 官网](https://git-scm.com/download/win) 下载并安装，安装后可在 CMD/PowerShell 使用 `git` 命令。

### 2. 安装项目依赖

在项目根目录（即包含 `package.json` 的目录）下执行：

```bash
npm install
```

若网络较慢，可使用国内镜像（可选）：

```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### 3. 启动服务

```bash
npm start
```

终端中看到类似 `listening on *:8091` 的提示即表示启动成功。

### 4. 在浏览器中访问

在浏览器地址栏输入：

- 本机访问：**http://localhost:8091**
- 同一局域网内其它设备访问：**http://你的电脑IP:8091**（如 `http://192.168.1.100:8091`）

> **Windows 用户：** 若其它设备无法访问，请检查 Windows 防火墙是否允许 8091 端口的入站连接。

---

## 配置

所有可调参数集中在项目根目录的 `config.js` 文件中，修改后需**重启服务**生效。

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `port` | `8091` | 服务监听端口 |
| `maxFileSize` | `5 * 1024 * 1024` (5 MB) | 允许上传的最大文件大小（字节） |
| `uploadDir` | `./uploads` | 上传文件临时存储目录（相对项目根目录） |
| `codeExpireTime` | `300` (5 分钟) | 动态码有效期（秒） |
| `cleanupInterval` | `30000` (30 秒) | 过期房间清理间隔（毫秒） |
| `enableLog` | `true` | 是否开启日志输出 |

**示例：将文件大小限制改为 20 MB**

```javascript
// config.js
maxFileSize: 20 * 1024 * 1024,
```

---

## 生产部署

以下按 **Linux** 和 **Windows** 分别说明常见部署方式。

### Linux 部署

#### 使用 systemd 管理服务（推荐）

1. 创建 systemd 服务文件（请将 `项目根目录` 替换为你实际的项目路径，例如 `/home/your-user/Octopus-Light-Share`）：

```bash
sudo nano /etc/systemd/system/quickshare.service
```

写入以下内容（注意修改 `User` 和 `WorkingDirectory`）：

```ini
[Unit]
Description=Octopus Light Share
After=network.target

[Service]
Type=simple
User=你的用户名
WorkingDirectory=项目根目录
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

2. 启用并启动服务：

```bash
sudo systemctl daemon-reload
sudo systemctl enable quickshare
sudo systemctl start quickshare
```

3. 查看状态与日志：

```bash
sudo systemctl status quickshare
journalctl -u quickshare -f
```

#### 使用 Nginx 反向代理（推荐）

在已安装 Nginx 的服务器上，可添加站点配置（例如 `/etc/nginx/sites-available/quickshare`）：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:8091;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket 支持（必须）
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }
}
```

启用站点并重载 Nginx：

```bash
sudo ln -s /etc/nginx/sites-available/quickshare /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

> **注意：** Nginx 的 `client_max_body_size` 应大于等于 `config.js` 中的 `maxFileSize`，否则大文件上传会被 Nginx 拦截。

#### HTTPS 配置

若使用 Cloudflare 等 CDN 或自有证书，可在上述 `server` 中增加：

```nginx
listen 443 ssl;
ssl_certificate /etc/nginx/ssl/your-cert.crt;
ssl_certificate_key /etc/nginx/ssl/your-cert.key;
ssl_protocols TLSv1.2 TLSv1.3;
```

### Windows 部署

- **方式一：** 在 CMD 或 PowerShell 中进入项目根目录，执行 `npm start`，保持窗口不关闭即可持续运行。适合临时使用或测试。
- **方式二：** 使用 [NSSM](https://nssm.cc/) 或 [PM2 for Windows](https://pm2.keymetrics.io/docs/usage/quick-start/) 将 `node server.js` 注册为 Windows 服务，实现开机自启与后台运行。具体步骤可参考各自官方文档。
- **反向代理：** 若在 Windows 上使用 Nginx 或 IIS 做反向代理，配置方式与 Linux 类似，需保证 WebSocket 相关请求正确转发到 `http://127.0.0.1:8091`。

---

## 版本与升级

### 查看当前版本

访问 `/api/version` 可获取当前运行版本：

```bash
curl http://localhost:8091/api/version
# {"version":"1.0.0"}
```

### 升级步骤（Linux 示例，使用 systemd 时）

```bash
# 1. 进入项目根目录（请替换为你的实际路径）
cd 项目根目录

# 2. 拉取最新代码
git pull origin main

# 3. 安装依赖（如有新增）
npm install

# 4. 检查 config.js 是否有新增配置项，按需调整

# 5. 重启服务
sudo systemctl restart quickshare
```

> 升级前建议备份 `config.js`，因为新版本可能引入新的配置项。

---

## 项目结构

```
Octopus-Light-Share/     # 项目根目录（克隆后的目录名）
├── server.js            # 服务端入口
├── config.js            # 配置文件（可自定义）
├── package.json         # 项目信息与依赖
├── public/
│   └── index.html       # 前端页面（单文件）
├── img/
│   └── oct.png          # 章鱼背景图
├── uploads/             # 临时文件目录（首次上传时自动创建，已 gitignore）
└── .gitignore
```

---

## 常见问题

- **端口被占用：** 修改 `config.js` 中的 `port` 为其它未被占用的端口（如 8092），然后重启服务。
- **其它设备无法访问：** 确认本机防火墙已放行对应端口；若使用 Nginx 反向代理，确认 `proxy_pass` 指向的端口与 `config.js` 一致。
- **npm install 很慢或失败：** 可尝试切换为国内镜像（见上方「快速开始」）或使用 `npm install --prefer-offline`。

---

## 技术栈

- **后端：** Node.js + Express + Socket.IO
- **前端：** 原生 HTML/CSS/JS（无框架）
- **代码高亮：** highlight.js
- **文件上传：** Multer

## 许可证

[MIT](LICENSE)
