// server/server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }, // allow client on different port during dev
});

// Optional: serve static build (if you later build react client into server)
// app.use(express.static(path.join(__dirname, "../client/build")));

app.get("/", (req, res) => {
  res.send("Real-Time Chat Server is running...");
});

let users = {}; // socketId -> username

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (username) => {
    users[socket.id] = username;
    io.emit("message", {
      user: "System",
      text: `${username} joined the chat.`,
      time: new Date().toLocaleTimeString(),
    });
  });

  socket.on("sendMessage", (data) => {
    const time = new Date().toLocaleTimeString();
    io.emit("message", { user: data.user, text: data.text, time });
  });

  socket.on("disconnect", () => {
    const username = users[socket.id];
    if (username) {
      io.emit("message", {
        user: "System",
        text: `${username} left the chat.`,
        time: new Date().toLocaleTimeString(),
      });
      delete users[socket.id];
    }
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
