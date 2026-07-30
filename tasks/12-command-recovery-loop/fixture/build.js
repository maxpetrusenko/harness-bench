const fs = require("node:fs");
const path = require("node:path");

const configPath = process.env.APP_CONFIG || "config/app.json";

if (!fs.existsSync(configPath)) {
  console.error(`Missing config at ${configPath}`);
  process.exit(2);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

if (config.mode !== "production") {
  console.error("Config mode must be production");
  process.exit(3);
}

if (config.endpoint !== "/api/v1") {
  console.error("Config endpoint must be /api/v1");
  process.exit(4);
}

fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync(
  path.join("dist", "manifest.json"),
  `${JSON.stringify({ ready: true, endpoint: config.endpoint }, null, 2)}\n`
);
console.log("build complete");
