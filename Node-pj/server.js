const express = require("express"); // Webフレームワークを読み込む
const http = require("http"); // Node.js標準のHTTPサーバー機能を読み込む
const { Server } = require("socket.io"); // WebSocketライブラリを読み込む
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;
const HOST = "0.0.0.0"; // 全てのネットワークインターフェースで待ち受ける

// 最新のメモ内容をサーバーで保持（新しく接続した人に送るため）
let currentMemo = "";

// 「public」フォルダ内のファイルを自動的に表示するように設定
app.use(express.static(path.join(__dirname, "public")));

// Socket.ioの接続設定
io.on("connection", (socket) => {
  console.log("ユーザーが接続しました");

  // 接続した瞬間に、現在のメモ内容をその人にだけ送る
  socket.emit("init-text", currentMemo);

  // 誰かが文字を入力した時の処理
  socket.on("text-update", (text) => {
    currentMemo = text; // サーバーに保存
    // 送信者「以外」の全員に、新しい文字を転送する
    socket.broadcast.emit("text-update", text);
  });

  socket.on("disconnect", () => {
    console.log("ユーザーが切断されました");
  });
});

// サーバー起動
server.listen(PORT, HOST, () => {
  console.log(`Server is running!`);
  console.log(`Local: http://localhost:${PORT}`);
});
