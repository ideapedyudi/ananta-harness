// Keep only the locales the app ships UI translations for (id/en);
// the remaining Chromium locale packs (~48 MB) are removed from the pack.
const fs = require("node:fs");
const path = require("node:path");

const KEEP_LOCALES = new Set(["en-US.pak", "id.pak"]);

module.exports = async function afterPack(context) {
  const localesDir = path.join(context.appOutDir, "locales");
  if (!fs.existsSync(localesDir)) return;
  for (const file of fs.readdirSync(localesDir)) {
    if (!KEEP_LOCALES.has(file)) {
      fs.rmSync(path.join(localesDir, file), { force: true });
    }
  }
};
