require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");

const Routers = require("./Routes/routes");
const PORT = 3000;
const app = express();

mongoose
  .connect(process.env.MONGODBCONSECRET)
  .then(() => console.log("✅ Successfully Connected to Cloud MongoDB"))
  .catch((err) => console.error("❌ Could not connect to Cloud MongoDB:", err));

app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Cache-Control",
      "expires",
      "pragma",
    ],
    credentials: true,
  })
);

app.use("/api", Routers);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
