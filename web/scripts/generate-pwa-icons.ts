import sharp from "sharp";
import { readFileSync, mkdirSync } from "fs";
import { join } from "path";

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const sourceLogo = join(process.cwd(), "public/logo-new.svg");
const outputDir = join(process.cwd(), "public/icons");

async function generateIcons() {
  try {
    mkdirSync(outputDir, { recursive: true });

    const svgBuffer = readFileSync(sourceLogo);
    console.log(`Generating PWA icons from ${sourceLogo}...`);

    for (const size of sizes) {
      // Standard icons
      await sharp(svgBuffer)
        .resize(size, size, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
        .png()
        .toFile(join(outputDir, `icon-${size}x${size}.png`));
      console.log(`Created icon-${size}x${size}.png`);

      // Maskable icons (192 and 512 only with safe zone)
      if (size === 192 || size === 512) {
        const padding = Math.floor(size * 0.1); // 10% safe zone
        const innerSize = size - padding * 2;

        await sharp(svgBuffer)
          .resize(innerSize, innerSize, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
          .extend({
            top: padding,
            bottom: padding,
            left: padding,
            right: padding,
            background: { r: 26, g: 26, b: 26, alpha: 1 }
          })
          .png()
          .toFile(join(outputDir, `icon-${size}x${size}-maskable.png`));
        console.log(`Created icon-${size}x${size}-maskable.png`);
      }
    }

    // Apple Touch Icon (180x180)
    await sharp(svgBuffer)
      .resize(180, 180, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(join(outputDir, "apple-icon-180x180.png"));
    console.log(`Created apple-icon-180x180.png`);

    console.log("✓ All PWA icons generated successfully!");
  } catch (error) {
    console.error("Error generating icons:", error);
    process.exit(1);
  }
}

generateIcons();
