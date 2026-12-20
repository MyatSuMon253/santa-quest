// Keep the deployed build streamable while providing a self-contained file for friends.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8");
const html = read("dist/index.html");
const tracks = readdirSync("dist/voice")
  .filter((file) => file.endsWith(".mp3"))
  .map((file) => {
    const data = readFileSync("dist/voice/" + file).toString("base64");
    return (
      '<script type="application/octet-stream" id="voice-' +
      file.slice(0, -4) +
      '">data:audio/mpeg;base64,' +
      data +
      "</script>"
    );
  });
const license = ["jersey-10", "noto-sans-myanmar"]
  .map((font) => read("node_modules/@fontsource/" + font + "/LICENSE"))
  .join("\n");
const standalone = html
  .replace("<html ", "<html data-offline ")
  .replace(
    /<link rel="stylesheet"[^>]+href="\.\/([^"]+)"[^>]*>/,
    (_, path) => "<style>" + read("dist/" + path) + "</style>",
  )
  .replace(
    /<script type="module"[^>]+src="\.\/([^"]+)"[^>]*><\/script>/,
    (_, path) =>
      '<script type="module">' +
      read("dist/" + path).replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(
    "</body>",
    () => tracks.join("\n") + "\n<!-- " + license + " -->\n</body>",
  );
if (standalone.includes("./assets/")) throw Error("An asset was not embedded");
writeFileSync("dist/north-pole-arcade.html", standalone);
