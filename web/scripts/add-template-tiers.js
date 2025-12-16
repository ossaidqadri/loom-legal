/**
 * Script to add tier field to templates
 * Marks first 10 as "free" and remaining as "pro"
 */

import fs from "fs";
import path from "path";

const templatesPath = path.join(process.cwd(), "src/data/templates.json");

// Read templates
const data = fs.readFileSync(templatesPath, "utf-8");
const templates = JSON.parse(data);

// Add tier field
const updatedTemplates = templates.map((template, index) => ({
  ...template,
  tier: index < 10 ? "free" : "pro",
}));

// Write back
fs.writeFileSync(
  templatesPath,
  JSON.stringify(updatedTemplates, null, 2),
  "utf-8"
);

console.log(`Added tier field to ${updatedTemplates.length} templates`);
console.log(`Free tier templates: ${updatedTemplates.filter((t) => t.tier === "free").length}`);
console.log(`Pro tier templates: ${updatedTemplates.filter((t) => t.tier === "pro").length}`);
