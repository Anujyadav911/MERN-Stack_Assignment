require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const sequelize = require("./config/db");
const { initRedis } = require("./config/redis");
const passport = require("passport");
require("./config/passport");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 200
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => res.json({ status: "ok", message: "MERN backend" }));
app.use("/auth", authRoutes);
app.use("/users", userRoutes);

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Server error" });
});

async function start() {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL connected");

    const forceSync = process.env.FORCE_SYNC === "true";
    await sequelize.sync({ alter: false, force: forceSync });
    console.log("✅ Database & tables synced");

    try {
      await initRedis();
    } catch (e) {
      console.warn("⚠️ Redis not initialized:", e.message);
    }

    const port = process.env.PORT || 5000;
    app.listen(port, () =>
      console.log(`🚀 Server running on http://localhost:${port}`)
    );
  } catch (err) {
    console.error("Startup error:", err.message || err);
    process.exit(1);
  }
}

start();
