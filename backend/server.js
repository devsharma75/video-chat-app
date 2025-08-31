import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import authRoutes from "./routes/auth.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// Socket.IO setup
const io = new Server(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("User connected: ", socket.id);

  // Join meeting room
  socket.on("join-room", ({ meetingId, userId }) => {
    socket.join(meetingId);
    socket.to(meetingId).emit("user-connected", userId);
  });

  // WebRTC signaling for video call
  socket.on("offer", ({ offer, meetingId }) => {
    socket.to(meetingId).emit("offer", { offer });
  });

  socket.on("answer", ({ answer, meetingId }) => {
    socket.to(meetingId).emit("answer", { answer });
  });

  socket.on("ice-candidate", ({ candidate, meetingId }) => {
    socket.to(meetingId).emit("ice-candidate", { candidate });
  });

  // Chat messages
  socket.on("send-message", ({ meetingId, message, user }) => {
    io.to(meetingId).emit("receive-message", { message, user });
  });

  socket.on("disconnect", () => console.log("User disconnected"));
});

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
    server.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => console.log("MongoDB connection error:", err));
