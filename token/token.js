const crypto = require("crypto");
const fs = require("fs");

function generateToken(config) {
  const salt = fs.readFileSync("token/salt", "utf-8");

  if (!salt) {
    throw new Error("Salt Missing");
  }

  const configString = Object.keys(config)
    .map((key) => `${key}=${config[key]}`)
    .join("&");
  const dataToHash = configString + salt;
  const token = crypto.createHash("sha256").update(dataToHash).digest("hex");
  return token;
}

module.exports = generateToken;
