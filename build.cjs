const fs = require("node:fs");
fs.mkdirSync("dist/vendor", { recursive: true });
for (const name of [
  "index.html",
  "ride.js","cinema.js","rajwada.js","vegetation.js","map.js","monuments.js",
  "physics.js",
  "audio.js",
  "frontages.js",
  "street.js",
  "landmarks.js",
]) {
  const source = fs
    .readFileSync(name, "utf8")
    .replaceAll("./node_modules/three/build/", "./vendor/")
    .replaceAll("./node_modules/three/examples/jsm/loaders/", "./vendor/");
  fs.writeFileSync("dist/" + name, source);
}
for (const name of ["city.json", "expansion.json", "assets", "LICENSE", "CREDITS.md"])
  fs.cpSync(name, "dist/" + name, { recursive: true });
for (const file of [
  "build/three.module.js",
  "build/three.core.js",
  "examples/jsm/loaders/HDRLoader.js",
  "LICENSE",
]) {
  fs.copyFileSync(
    "node_modules/three/" + file,
    "dist/vendor/" + file.split("/").pop(),
  );
}

fs.cpSync("credits", "dist/credits", {recursive:true});
