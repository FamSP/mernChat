const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
dotenv.config();
const { app, server } = require("./lib/socket");

const messageRouter = require("./routers/message.router.js");
const userRouter = require("./routers/user.router.js");

const PORT = process.env.PORT;
const DB_URL = process.env.DB_URL;
const cookieParser = require("cookie-parser");

app.use(
  cors({
    // เพื่อให้ใช้งานคุกกี้ได้
    credentials: true,
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "x-access-token"],
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Welcome API");
});

if (!DB_URL) {
  console.error("DB_URL is missing. Please set it in your .env file");
} else {
  mongoose
    .connect(DB_URL)
    .then(() => {
      console.log("MongoDB connected successfully");
    })
    .catch((error) => {
      console.error("MongoDB connection error:", error.message);
    });
}

app.use("/api/v1/user", userRouter);
app.use("/api/v1/message", messageRouter);
server.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});
