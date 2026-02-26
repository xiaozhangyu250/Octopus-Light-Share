# Octopus Light Share 🐙

**章鱼快传 —— 轻量、易用的跨设备文件传输助手**

无需注册、无需安装，打开浏览器即可在两台设备之间快速传输文字和文件。发送方生成 4 位动态码，接收方输入动态码即可建立连接，支持双向实时传输。

## 功能特性

- **文字传输** — 支持普通文本和代码，代码自动语法高亮（25+ 语言）
- **文件传输** — 点击上传或拖拽上传，可配置大小限制（默认 5 MB）
- **代码编辑器模式** — 内置代码编辑面板，支持语言选择和实时预览
- **4 位动态码** — 简单易记，有效期可配置（默认 5 分钟）
- **双向传输** — 连接建立后双方均可发送和接收
- **响应式布局** — 适配桌面和移动设备
- **零依赖前端** — 无需构建工具，纯 HTML/CSS/JS

## 快速开始

### 环境要求

- Node.js >= 14
- npm

### 安装

```bash
git clone https://github.com/xiaozhangyu250/Octopus-Light-Share.git
cd Octopus-Light-Share
npm install
```

### 启动

```bash
npm start
```

服务默认运行在 `http://localhost:8091`，在浏览器中打开即可使用。

## 配置

所有可调参数集中在 `config.js` 文件中，修改后需重启服务生效。

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `port` | `8091` | 服务监听端口 |
| `maxFileSize` | `5 * 1024 * 1024` (5 MB) | 允许上传的最大文件大小（字节） |
| `uploadDir` | `./uploads` | 上传文件临时存储目录 |
| `codeExpireTime` | `300` (5 分钟) | 动态码有效期（秒） |
| `cleanupInterval` | `30000` (30 秒) | 过期房间清理间隔（毫秒） |
| `enableLog` | `true` | 是否开启日志输出 |

**示例：将文件大小限制改为 20 MB**

```javascript
// config.js
maxFileSize: 20 * 1024 * 1024,
```

## 生产部署

### 使用 systemd 管理服务

创建服务文件 `/etc/systemd/system/quickshare.service`：

```ini
[Unit]
Description=Octopus Light Share
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/octopus-light-share
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

启用并启动：

```bash
sudo systemctl daemon-reload
sudo systemctl enable quickshare
sudo systemctl start quickshare
```

### 使用 Nginx 反向代理（推荐）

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

> **注意：** Nginx 的 `client_max_body_size` 应大于等于 `config.js` 中的 `maxFileSize`，否则大文件上传会被 Nginx 拦截。

### HTTPS 配置

如果使用 Cloudflare 等 CDN，可配置 Origin Certificate：

```nginx
listen 443 ssl;
ssl_certificate /etc/nginx/ssl/your-cert.crt;
ssl_certificate_key /etc/nginx/ssl/your-cert.key;
ssl_protocols TLSv1.2 TLSv1.3;
```

## 版本与升级

### 查看当前版本

访问 `/api/version` 接口可获取当前运行版本：

```bash
curl http://localhost:8091/api/version
# {"version":"1.0.0"}
```

### 升级步骤

```bash
# 1. 进入项目目录
cd /path/to/octopus-light-share

# 2. 拉取最新代码
git pull origin main

# 3. 安装依赖（如有新增）
npm install

# 4. 检查 config.js 是否有新增配置项，按需调整

# 5. 重启服务
sudo systemctl restart quickshare
```

> 升级前建议备份 `config.js`，因为新版本可能引入新的配置项。

## 项目结构

```
octopus-light-share/
├── server.js          # 服务端入口
├── config.js          # 配置文件（可自定义）
├── package.json       # 项目信息与依赖
├── public/
│   └── index.html     # 前端页面（单文件）
├── img/
│   └── oct.png        # 章鱼背景图
├── uploads/           # 临时文件目录（自动创建，已 gitignore）
└── .gitignore
```

## 技术栈

- **后端：** Node.js + Express + Socket.IO
- **前端：** 原生 HTML/CSS/JS（无框架）
- **代码高亮：** highlight.js
- **文件上传：** Multer

## 许可证

[MIT](LICENSE)
