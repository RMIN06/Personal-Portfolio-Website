/* Original editorial PNG covers for repositories without product screenshots.
 * The two existing product PNGs remain unchanged.
 */
const sharp = require("sharp");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(
  path.join(__dirname, "../src/lib/projects.ts"),
  "utf8",
);
const entries = [
  ...source.matchAll(
    /slug: "([^"]+)"[\s\S]*?title: "([^"]+)"[\s\S]*?tagline: "([^"]+)"[\s\S]*?accent: "([^"]+)"/g,
  ),
];
const escape = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;");
async function main() {
  for (const [, slug, title, tagline, color] of entries) {
    const destination = path.join(
      __dirname,
      "../public/projects",
      `${slug}.png`,
    );
    if (fs.existsSync(destination)) continue;
    const words = title.split(" ");
    const split = Math.ceil(words.length / 2);
    const line1 = words.slice(0, split).join(" ");
    const line2 = words.slice(split).join(" ");
    const symbol =
      slug.includes("ai") || slug.includes("rag") || slug.includes("gmail")
        ? "✳"
        : slug.includes("solar")
          ? "☀"
          : slug.includes("transit")
            ? "↗"
            : "⌘";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="960" viewBox="0 0 1200 960"><defs><radialGradient id="g"><stop stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="#171918" stop-opacity="0"/></radialGradient><pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="${color}" stroke-opacity=".13"/></pattern></defs><rect width="1200" height="960" fill="#1c211d"/><rect width="1200" height="960" fill="url(#grid)"/><ellipse cx="940" cy="350" rx="600" ry="600" fill="url(#g)"/><g fill="none" stroke="${color}" opacity=".6"><ellipse cx="940" cy="290" rx="240" ry="100" transform="rotate(-40 940 290)"/><ellipse cx="940" cy="290" rx="240" ry="100" transform="rotate(20 940 290)"/><ellipse cx="940" cy="290" rx="240" ry="100" transform="rotate(80 940 290)"/></g><circle cx="940" cy="290" r="36" fill="${color}"/><text x="75" y="100" font-family="Arial,sans-serif" font-size="20" fill="#b6c0ad" letter-spacing="3">MUHAMMAD IBRAHIM / EXPERIMENTS</text><text x="75" y="495" font-family="Arial,sans-serif" font-weight="700" font-size="150" fill="${color}">${symbol}</text><text x="75" y="645" font-family="Arial,sans-serif" font-size="76" font-weight="600" fill="#f0f0e8" letter-spacing="-3">${escape(line1)}</text><text x="75" y="735" font-family="Arial,sans-serif" font-size="76" font-weight="600" fill="#f0f0e8" letter-spacing="-3">${escape(line2)}</text><path d="M75 800H1125" stroke="#ffffff" stroke-opacity=".15"/><text x="75" y="860" font-family="Arial,sans-serif" font-size="23" fill="#b6c0ad">${escape(tagline.split("·")[0].trim())}</text><text x="1090" y="865" font-family="Arial,sans-serif" font-size="45" fill="${color}">↗</text></svg>`;
    await sharp(Buffer.from(svg)).png().toFile(destination);
    console.log(`Created ${slug}.png`);
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
