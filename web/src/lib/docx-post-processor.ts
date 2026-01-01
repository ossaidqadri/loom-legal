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
  let imageIndex = 0;

  function processNode(node: TipTapNode): void {
    if (node.type === "image") {
      const src = node.attrs?.src;

      if (src && isValidImageSrc(src)) {
        result.imagesAlreadyPresent++;
      } else {
        const image = findMatchingImage(extractedImages, usedImages, imageIndex);

        if (image) {
          node.attrs = node.attrs || {};
          node.attrs.src = image.dataUrl;

          if (image.width && !node.attrs.width) {
            node.attrs.width = image.width;
          }
          if (image.height && !node.attrs.height) {
            node.attrs.height = image.height;
          }

          usedImages.add(image.rId);
          result.imagesRestored++;
        } else {
          result.warnings.push(
            `Could not restore image at position ${imageIndex}`
          );
        }
      }
      imageIndex++;
    }

    if (node.content) {
      for (const child of node.content) {
        processNode(child);
      }
    }
  }

  processNode(result.content);

  return result;
}

function isValidImageSrc(src: string): boolean {
  return (
    src.startsWith("data:image/") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  );
}

function findMatchingImage(
  images: Map<string, ExtractedImage>,
  usedImages: Set<string>,
  index: number
): ExtractedImage | undefined {
  for (const [rId, image] of images) {
    if (!usedImages.has(rId)) {
      return image;
    }
  }
  return undefined;
}
