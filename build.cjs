const fs = require("node:fs");
fs.mkdirSync("dist/vendor", { recursive: true });
for (const name of [
  "index.html",
  "water.js",
  "roadwork.js",
  "ride.js","cinema.js","post.js","atmosphere.js","palace.js","storefronts.js","vehicles.js","life.js","rajwada.js","vegetation.js","map.js","monuments.js",
  "physics.js",
  "kit.js",
  "fixes.js",
  "metro.js",
  "vijaynagar.js",
  "khajrana.js",
  "citadel.js",
  "lalbagh.js",
  "annapurna.js",
  "gandhihall.js",
  "stadium.js",
  "chappan.js",
  "shrines.js",
  "junction.js",
  "railway.js",
  "airport.js",
  "zoo.js",
  "museum.js",
  "park.js",
  "hanuman.js",
  "bijasan.js",
  "sirpur.js",
  "kingedward.js",
  "nehru.js",
  "busstand.js",
  "mgm.js",
  "holkarcollege.js",
  "iskcon.js",
  "festival.js",
  "postcard.js",
  "buffers.js",
  "officer.js",
  "passport.js",
  "weather.js",
  "mirror.js",
  "shafts.js",
  "particles.js",
  "floodlight.js",
  "sarafa.js",
  "navigate.js",
  "delivery.js",
  "garage.js",
  "fares.js",
  "flyovers.js",
  "roadsides.js",
  "install.js",
  "daylight.js",
  "radio.js",
  "audio.js",
  "frontages.js",
  "street.js",
  "people.js",
  "landmarks.js",
]) {
  const source = fs
    .readFileSync(name, "utf8")
    .replaceAll("./node_modules/three/build/", "./vendor/")
    .replaceAll("./node_modules/three/examples/jsm/loaders/", "./vendor/")
    .replaceAll("./node_modules/three/examples/jsm/postprocessing/", "./vendor/")
    .replaceAll("./node_modules/postprocessing/build/index.js", "./vendor/postprocessing.js")
    .replaceAll("./node_modules/n8ao/dist/", "./vendor/");
  fs.writeFileSync("dist/" + name, source);
}
for (const name of ["city.json", "terrain.json", "expansion.json", "base.json", "routes.json", "corrections.json", "tiles", "assets", "manifest.webmanifest", "icons", "LICENSE", "CREDITS.md"])
  fs.cpSync(name, "dist/" + name, { recursive: true });
for (const file of [
  "build/three.module.js",
  "build/three.core.js",
  "examples/jsm/loaders/HDRLoader.js",
  "examples/jsm/postprocessing/Pass.js",
  "LICENSE",
]) {
  fs.copyFileSync(
    "node_modules/three/" + file,
    "dist/vendor/" + file.split("/").pop(),
  );
}

// Post-processing vendors and their licences.
fs.copyFileSync("node_modules/postprocessing/build/index.js", "dist/vendor/postprocessing.js");
fs.copyFileSync("node_modules/postprocessing/LICENSE.md", "dist/vendor/LICENSE-postprocessing.md");
fs.copyFileSync("node_modules/n8ao/dist/N8AO.js", "dist/vendor/N8AO.js");
fs.copyFileSync("node_modules/n8ao/LICENSE", "dist/vendor/LICENSE-n8ao");

fs.cpSync("credits", "dist/credits", {recursive:true});

// Tell the browser about every file it needs at the start, so that they load
// side by side instead of one after another. Phones take the small textures;
// the split matches quality() in post.js.
const phone = "(any-pointer: coarse), (max-width: 759px)",
  hint = (href, how) => `  <link rel="${how ? "preload" : "modulepreload"}" href="${href}"${how ? ` ${how}` : ""} />`,
  sheets = fs.readdirSync("assets/pbr/1k").map((file) => file.replace(".webp", "")),
  hints = [
    ...fs.readdirSync("dist").filter((file) => file.endsWith(".js")).map((file) => hint(file)),
    ...["three.module.js", "three.core.js", "postprocessing.js", "N8AO.js", "HDRLoader.js", "Pass.js"].map((file) => hint("vendor/" + file)),
    ...["city.json", "terrain.json", "expansion.json", "base.json", "corrections.json", "tiles/index.json"].map((file) => hint(file, 'as="fetch" crossorigin')),
    hint("assets/sky_1k.hdr", `as="fetch" crossorigin media="${phone}"`),
    ...sheets.map((name) => hint(`assets/pbr/1k/${name}.webp`, `as="image" crossorigin fetchpriority="low" media="${phone}"`)),
  ],
  page = fs.readFileSync("dist/index.html", "utf8");
// The import map has to come before the first module.
fs.writeFileSync("dist/index.html", page.replace("</script>", ["</script>", ...hints].join("\n")));
