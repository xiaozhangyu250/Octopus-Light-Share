const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('./config');
const { version } = require('./package.json');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: config.maxFileSize,
  cors: { origin: "*" }
});

const log = (...args) => { if (config.enableLog) console.log(...args); };

// 存储房间信息
const rooms = new Map();
const socketToRoom = new Map();

// 临时文件存储
const uploadDir = path.resolve(__dirname, config.uploadDir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 配置multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: config.maxFileSize }
});

// 生成4位数字码
function generateCode() {
  let code;
  do {
    code = Math.floor(1000 + Math.random() * 9000).toString();
  } while (rooms.has(code));
  return code;
}

// 清理过期房间
function cleanupExpiredRooms() {
  const now = Date.now();
  const expireMs = config.codeExpireTime * 1000;

  for (const [code, room] of rooms.entries()) {
    if (now - room.createdAt > expireMs && !room.receiverSocket) {
      if (room.creatorSocket) {
        room.creatorSocket.emit('room-expired');
      }
      cleanupRoom(code);
    }
  }
}

// 清理房间
function cleanupRoom(code) {
  const room = rooms.get(code);
  if (room) {
    if (room.files) {
      for (const [fileId, fileInfo] of room.files.entries()) {
        if (fs.existsSync(fileInfo.path)) {
          fs.unlinkSync(fileInfo.path);
        }
      }
    }
    rooms.delete(code);
  }
}

setInterval(cleanupExpiredRooms, config.cleanupInterval);

// 静态文件
app.use(express.static(path.join(__dirname, 'public')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use(express.json());

// 版本接口（供前端检查版本）
app.get('/api/version', (req, res) => {
  res.json({ version });
});

// 配置接口（向前端传递可调参数）
app.get('/api/config', (req, res) => {
  res.json({
    maxFileSize: config.maxFileSize,
    codeExpireTime: config.codeExpireTime
  });
});

// 文件上传接口
app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: '没有文件' });
  }

  const code = req.body.code;
  const room = rooms.get(code);

  if (!room) {
    fs.unlinkSync(req.file.path);
    return res.status(404).json({ error: '房间不存在' });
  }

  const fileId = Date.now().toString(36) + Math.random().toString(36).substr(2);
  const fileInfo = {
    id: fileId,
    originalName: req.file.originalname,
    path: req.file.path,
    size: req.file.size,
    mimetype: req.file.mimetype
  };

  if (!room.files) room.files = new Map();
  room.files.set(fileId, fileInfo);

  res.json({
    id: fileId,
    name: req.file.originalname,
    size: req.file.size
  });
});

// 文件下载接口
app.get('/download/:code/:fileId', (req, res) => {
  const { code, fileId } = req.params;
  const room = rooms.get(code);

  if (!room || !room.files || !room.files.has(fileId)) {
    return res.status(404).json({ error: '文件不存在' });
  }

  const fileInfo = room.files.get(fileId);
  res.download(fileInfo.path, fileInfo.originalName);
});

// Socket.IO 连接处理
io.on('connection', (socket) => {
  log('用户连接:', socket.id);

  socket.on('create-room', () => {
    const code = generateCode();
    rooms.set(code, {
      creatorSocket: socket,
      receiverSocket: null,
      createdAt: Date.now(),
      files: new Map()
    });
    socketToRoom.set(socket.id, code);
    socket.emit('room-created', { code, expiresIn: config.codeExpireTime });
    log('房间创建:', code);
  });

  socket.on('join-room', (code) => {
    const room = rooms.get(code);

    if (!room) {
      socket.emit('join-error', '动态码无效或已过期');
      return;
    }

    if (room.receiverSocket) {
      socket.emit('join-error', '该房间已被其他人连接');
      return;
    }

    const now = Date.now();
    if (now - room.createdAt > config.codeExpireTime * 1000) {
      socket.emit('join-error', '动态码已过期');
      cleanupRoom(code);
      return;
    }

    room.receiverSocket = socket;
    socketToRoom.set(socket.id, code);
    socket.emit('joined-room', { code });
    room.creatorSocket.emit('peer-connected');
    log('用户加入房间:', code);
  });

  socket.on('send-text', (data) => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;
    const target = socket === room.creatorSocket ? room.receiverSocket : room.creatorSocket;
    if (target) {
      target.emit('receive-text', {
        text: data.text,
        lang: data.lang || null,
        isCode: data.isCode || false,
        from: socket === room.creatorSocket ? 'sender' : 'receiver',
        timestamp: Date.now()
      });
    }
  });

  socket.on('file-uploaded', (data) => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;
    const target = socket === room.creatorSocket ? room.receiverSocket : room.creatorSocket;
    if (target) {
      target.emit('new-file', {
        id: data.id,
        name: data.name,
        size: data.size,
        from: socket === room.creatorSocket ? 'sender' : 'receiver',
        timestamp: Date.now()
      });
    }
  });

  socket.on('disconnect', () => {
    const code = socketToRoom.get(socket.id);
    if (code) {
      const room = rooms.get(code);
      if (room) {
        const other = socket === room.creatorSocket ? room.receiverSocket : room.creatorSocket;
        if (other) other.emit('peer-disconnected');
        cleanupRoom(code);
      }
      socketToRoom.delete(socket.id);
    }
    log('用户断开:', socket.id);
  });

  socket.on('leave-room', () => {
    const code = socketToRoom.get(socket.id);
    if (code) {
      const room = rooms.get(code);
      if (room) {
        const other = socket === room.creatorSocket ? room.receiverSocket : room.creatorSocket;
        if (other) other.emit('peer-disconnected');
        cleanupRoom(code);
      }
      socketToRoom.delete(socket.id);
    }
  });
});

server.listen(config.port, '0.0.0.0', () => {
  console.log(`Octopus Light Share v${version} running on http://0.0.0.0:${config.port}`);
});
