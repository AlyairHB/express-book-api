const express = require("express");
const cors = require("cors");

const routes = require("./routes/googleDrive.routes");

const app = express();

app.use(cors());
app.use(express.json());

const appEnabled = () => {
  const value = String(process.env.APP_ENABLED ?? "true")
    .trim()
    .toLowerCase();
  return ["1", "false", "yes", "si", "on", "activo"].includes(value);
};

const status = (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(appEnabled());
};

app.get("/", status);
app.get("/health", status);

app.use("/api", routes);

module.exports = app;
