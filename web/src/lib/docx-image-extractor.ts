import JSZip from "jszip";

export interface ExtractedImage {
  rId: string;
  filename: string;
  contentType: string;
  base64: string;
  dataUrl: string;
  width?: number;
  height?: number;
  align?: "left" | "center" | "right";
}

export interface DocxImageExtractionResult {
  images: Map<string, ExtractedImage>;
  relationships: Map<string, string>;
  errors: string[];
}

export async function extractImagesFromDocx(
  file: File | ArrayBuffer
): Promise<DocxImageExtractionResult> {
  const result: DocxImageExtractionResult = {
    images: new Map(),
    relationships: new Map(),
    errors: [],
  };

  try {
    const zip = await JSZip.loadAsync(file);

    // Log all files in the DOCX for debugging
    const allFiles = Object.keys(zip.files).sort();
    const mediaRelatedFiles = allFiles.filter(f =>
      f.includes("media") || f.includes("image") || f.includes("_rels")
    );

    console.log("[docx-image-extractor] DOCX ZIP contents (media-related):", {
      totalFiles: allFiles.length,
      mediaFiles: mediaRelatedFiles,
      allWordRelated: allFiles.filter(f => f.startsWith("word/")).slice(0, 20),
    });

    // Parse relationships file to map rId -> filename
    const relsFile = zip.file("word/_rels/document.xml.rels");
    if (relsFile) {
      const relsXml = await relsFile.async("string");
      parseRelationships(relsXml, result);
    }

    // Extract images from word/media/
    const mediaFiles = Object.keys(zip.files).filter(
      (path) => path.startsWith("word/media/")
    );

    console.log("[docx-image-extractor] Media files found:", {
      count: mediaFiles.length,
      files: mediaFiles,
      relationshipsFound: Array.from(result.relationships.entries()),
    });

    for (const path of mediaFiles) {
      const file = zip.file(path);
      if (!file) continue;

      const data = await file.async("base64");
      const filename = path.replace("word/media/", "");
      const contentType = getContentType(filename);

      const image: ExtractedImage = {
        rId: "",
        filename,
        contentType,
        base64: data,
        dataUrl: `data:${contentType};base64,${data}`,
      };

      // Find rId for this image
      for (const [rId, target] of result.relationships) {
        if (target.endsWith(filename)) {
          image.rId = rId;
          result.images.set(rId, image);
          break;
        }
      }
    }

    // Parse document.xml for dimensions and alignment
    const docFile = zip.file("word/document.xml");
    if (docFile) {
      const docXml = await docFile.async("string");
      parseImageDimensions(docXml, result);
      parseImageAlignment(docXml, result);
    }
  } catch (error) {
    result.errors.push(
      error instanceof Error ? error.message : String(error)
    );
  }

  return result;
}

function parseRelationships(
  xml: string,
  result: DocxImageExtractionResult
): void {
  const relationshipRegex =
    /<Relationship\s+Id="([^"]+)"\s+Type="[^"]*image[^"]*"\s+Target="([^"]+)"/gi;

  let match;
  while ((match = relationshipRegex.exec(xml)) !== null) {
    const [, rId, target] = match;
    result.relationships.set(rId, target);
  }

  console.log("[docx-image-extractor] Parsed relationships:", {
    count: result.relationships.size,
    relationships: Array.from(result.relationships.entries()),
  });
}

function parseImageDimensions(
  xml: string,
  result: DocxImageExtractionResult
): void {
  // Parse wp:extent elements with cx and cy (EMUs)
  // EMUs: 914400 = 1 inch, at 96 DPI = 96 pixels
  const extentRegex =
    /<a:blip\s+r:embed="([^"]+)"[^>]*>[\s\S]*?<wp:extent\s+cx="(\d+)"\s+cy="(\d+)"/gi;

  let match;
  while ((match = extentRegex.exec(xml)) !== null) {
    const [, rId, cxEmu, cyEmu] = match;
    const image = result.images.get(rId);
    if (image) {
      image.width = Math.round((parseInt(cxEmu) / 914400) * 96);
      image.height = Math.round((parseInt(cyEmu) / 914400) * 96);
    }
  }
}

function parseImageAlignment(
  xml: string,
  result: DocxImageExtractionResult
): void {
  // Parse paragraph alignment for images
  // DOCX structure: <w:p><w:pPr><w:jc w:val="center"/></w:pPr>...<w:drawing><a:blip r:embed="rId5"/></w:drawing></w:p>

  // First, find all paragraphs containing images
  const paragraphRegex = /<w:p>[\s\S]*?<a:blip[^>]*r:embed="([^"]+)"[\s\S]*?<\/w:p>/gi;

  let match;
  const matchedRIds = new Set<string>();

  while ((match = paragraphRegex.exec(xml)) !== null) {
    const [paragraphBlock, rId] = match;
    const image = result.images.get(rId);

    if (image) {
      matchedRIds.add(rId);

      // Extract alignment from paragraph properties (<w:jc w:val="center"/>)
      // This appears before the drawing element
      const jcMatch = paragraphBlock.match(/<w:jc\s+w:val="([^"]+)"/i);

      if (jcMatch) {
        const alignValue = jcMatch[1];
        const alignMap: Record<string, "left" | "center" | "right"> = {
          left: "left",
          center: "center",
          right: "right",
          both: "left",
        };
        image.align = alignMap[alignValue] || "left";

        console.log("[docx-image-extractor] Parsed alignment:", {
          rId,
          filename: image.filename,
          align: image.align,
          paragraphHasJc: true,
        });
      } else {
        console.log("[docx-image-extractor] Image found but no alignment in paragraph:", {
          rId,
          filename: image.filename,
          paragraphPreview: paragraphBlock.substring(0, 200),
        });
      }
    }
  }

  console.log("[docx-image-extractor] Alignment parsing complete:", {
    totalImages: result.images.size,
    imagesWithAlignment: matchedRIds.size,
  });
}

function getContentType(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const types: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    bmp: "image/bmp",
    tiff: "image/tiff",
    tif: "image/tiff",
  };
  return types[ext || ""] || "application/octet-stream";
}
