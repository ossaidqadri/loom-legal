import type { ExtractedImage } from "./docx-image-extractor";

interface TipTapNode {
  type: string;
  attrs?: Record<string, any>;
  content?: TipTapNode[];
  marks?: any[];
  text?: string;
}

export interface PostProcessResult {
  content: TipTapNode;
  imagesRestored: number;
  imagesAlreadyPresent: number;
  warnings: string[];
}

export function postProcessTipTapContent(
  content: TipTapNode,
  extractedImages: Map<string, ExtractedImage>
): PostProcessResult {
  const result: PostProcessResult = {
    content: JSON.parse(JSON.stringify(content)),
    imagesRestored: 0,
    imagesAlreadyPresent: 0,
    warnings: [],
  };

  const usedImages = new Set<string>();

  function processNode(node: TipTapNode): void {
    if (node.type === "image") {
      const src = node.attrs?.src;

      // If image already has valid source, keep it
      if (src && isValidImageSrc(src)) {
        result.imagesAlreadyPresent++;
        return;
      }

      // Otherwise, inject extracted image (always available from local extraction)
      if (extractedImages.size > 0) {
        const image = findFirstUnusedImage(extractedImages, usedImages);
        if (image) {
          node.attrs = node.attrs || {};
          node.attrs.src = image.dataUrl;
          node.attrs.alt = image.filename;

          if (image.width && !node.attrs.width) {
            node.attrs.width = image.width;
          }
          if (image.height && !node.attrs.height) {
            node.attrs.height = image.height;
          }

          // Apply alignment from DOCX
          if (image.align && !node.attrs["data-align"]) {
            node.attrs["data-align"] = image.align;
          }

          usedImages.add(image.rId);
          result.imagesRestored++;
        }
      }
    }

    if (node.content) {
      for (const child of node.content) {
        processNode(child);
      }
    }
  }

  processNode(result.content);

  // Inject any extracted images that weren't used
  // (local extraction is the primary source of truth)
  const unusedImages = Array.from(extractedImages.values()).filter(
    img => !usedImages.has(img.rId)
  );

  if (unusedImages.length > 0) {
    console.log("[docx-post-processor] Injecting extracted images:", {
      count: unusedImages.length,
      images: unusedImages.map(img => ({
        rId: img.rId,
        filename: img.filename,
        width: img.width,
        height: img.height,
        align: img.align,
      })),
    });

    injectImages(result.content, unusedImages);
    result.imagesRestored += unusedImages.length;
  }

  return result;
}

function findFirstUnusedImage(
  images: Map<string, ExtractedImage>,
  usedImages: Set<string>
): ExtractedImage | undefined {
  for (const [rId, image] of images) {
    if (!usedImages.has(rId)) {
      return image;
    }
  }
  return undefined;
}

function injectImages(node: TipTapNode, images: ExtractedImage[]): boolean {
  // Insert into doc root after first paragraph
  if (node.type === "doc" && node.content) {
    let insertIndex = 0;

    for (let i = 0; i < node.content.length; i++) {
      if (node.content[i].type === "paragraph") {
        insertIndex = i + 1;
        break;
      }
    }

    for (const image of images) {
      const imageNode: TipTapNode = {
        type: "image",
        attrs: {
          src: image.dataUrl,
          alt: image.filename,
          ...(image.width && { width: image.width }),
          ...(image.height && { height: image.height }),
          ...(image.align && { "data-align": image.align }),
        },
      };

      node.content.splice(insertIndex, 0, imageNode);
      insertIndex++;
    }

    return true;
  }

  // Recurse into children
  if (node.content) {
    for (const child of node.content) {
      if (injectImages(child, images)) {
        return true;
      }
    }
  }

  return false;
}

function isValidImageSrc(src: string): boolean {
  return (
    src.startsWith("data:image/") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  );
}
