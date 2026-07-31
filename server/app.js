const express = require("express");
const app = express();
const socketConnection = require("./message-sockets-connection");

const { Server } = require("socket.io");
const http = require("http");
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://reel-nest-frontend.vercel.app",
      "https://rdjn9mkg-5173.inc1.devtunnels.ms",
    ],
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true, // Allows the backend to receive/send cookies
    allowedHeaders: ["Content-Type", "Authorization"],
  },
});

socketConnection(io);

const PORT = process.env.PORT || 3000;

server.listen(PORT, function () {
  console.log(`🚀 Server is running on port ${PORT}...`);
});

module.exports = server;
