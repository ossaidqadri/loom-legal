const mammoth = require("mammoth");
const fs = require("fs");
const path = require("path");

async function testImageExtraction() {
  const filePath = path.join(__dirname, "penguin.docx");
  const buffer = fs.readFileSync(filePath);

  console.log("File size:", buffer.length, "bytes");
  console.log("Processing penguin.docx...\n");

  const options = {
    convertImage: mammoth.images.imgElement(async (image) => {
      console.log("=== IMAGE FOUND ===");
      console.log("Content Type:", image.contentType);

      try {
        const imgBuffer = await image.readAsBuffer();
        console.log("Buffer size:", imgBuffer.length, "bytes");

        // Convert to base64
        const base64 = imgBuffer.toString("base64");
        console.log("Base64 length:", base64.length);
        console.log("Base64 preview:", base64.substring(0, 100) + "...");

        return { src: `data:${image.contentType};base64,${base64}` };
      } catch (error) {
        console.error("Error reading image:", error);
        return { src: "" };
      }
    }),
  };

  const result = await mammoth.convertToHtml({ buffer }, options);

  console.log("\n=== CONVERSION RESULT ===");
  console.log("HTML length:", result.value.length);
  console.log("Messages:", result.messages);

  // Check for images in HTML
  const imgTags = result.value.match(/<img[^>]*>/g) || [];
  console.log("\nImage tags found:", imgTags.length);

  if (imgTags.length > 0) {
    console.log("\nFirst image tag:");
    console.log(imgTags[0].substring(0, 200) + "...");
  }

  // Save HTML to file
  fs.writeFileSync("output.html", result.value);
  console.log("\nSaved output to output.html");
}

testImageExtraction().catch(console.error);
