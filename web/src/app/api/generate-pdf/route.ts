import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

async function getChromiumConfig() {
  // Check for system Chromium (GCP Cloud Run with Alpine)
  const systemChromiumPath = process.env.CHROMIUM_PATH;

  if (systemChromiumPath) {
    return {
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--disable-software-rasterizer",
        "--disable-extensions",
        "--no-first-run",
        "--headless=new",
      ],
      executablePath: systemChromiumPath,
      headless: true,
    };
  }

  // Fall back to @sparticuz/chromium (Vercel/local)
  return {
    args: chromium.args,
    defaultViewport: chromium.defaultViewport,
    executablePath: await chromium.executablePath(),
    headless: chromium.headless,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { htmlContent, pageSettings, documentTitle } = body;

    if (!htmlContent) {
      return NextResponse.json(
        { success: false, error: "No HTML content provided" },
        { status: 400 },
      );
    }

    // Launch Puppeteer with appropriate Chromium config
    const chromiumConfig = await getChromiumConfig();
    const browser = await puppeteer.launch(chromiumConfig);

    try {
      const page = await browser.newPage();

      // Set viewport to match page dimensions (convert inches to pixels at 96 DPI)
      // Explicitly disable touch events to prevent Emulation.setTouchEmulationEnabled crash
      const width = Math.floor(pageSettings.width * 96);
      const height = Math.floor(pageSettings.height * 96);
      await page.setViewport({
        width,
        height,
        hasTouch: false,
        isMobile: false,
      });

      // Create full HTML document with proper styling
      const fullHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${documentTitle || "Document"}</title>
            <style>
              * {
                box-sizing: border-box;
              }

              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                font-size: 12pt;
                line-height: 1.6;
                color: #000;
                background: #fff;
                margin: 0;
                word-wrap: break-word;
                overflow-wrap: break-word;
              }

              h1 {
                font-size: 2em;
                font-weight: bold;
                margin: 0.67em 0;
                line-height: 1.25;
              }

              h2 {
                font-size: 1.5em;
                font-weight: 600;
                margin: 0.75em 0;
                line-height: 1.25;
              }

              h3 {
                font-size: 1.17em;
                font-weight: 600;
                margin: 0.83em 0;
                line-height: 1.25;
              }

              p {
                margin: 16px 0;
                line-height: 1.6;
              }

              strong, b {
                font-weight: 700;
              }

              em, i {
                font-style: italic;
              }

              u {
                text-decoration: underline;
              }

              s, del {
                text-decoration: line-through;
              }

              ul, ol {
                margin: 16px 0;
                padding-left: 1.5em;
                line-height: 1.6;
              }

              li {
                margin: 4px 0;
                line-height: 1.6;
              }

              blockquote {
                margin: 16px 0;
                padding-left: 1em;
                border-left: 0.25em solid #dfe2e5;
                color: #6a737d;
                line-height: 1.6;
              }

              code {
                font-family: 'Courier New', monospace;
                background-color: #f6f8fa;
                padding: 0.2em 0.4em;
                border-radius: 3px;
                font-size: 85%;
              }

              pre {
                background-color: #f6f8fa;
                padding: 16px;
                border-radius: 6px;
                overflow-x: auto;
              }

              pre code {
                background: none;
                padding: 0;
              }

              table {
                border-collapse: collapse;
                width: 100%;
                margin: 1em 0;
              }

              th, td {
                border: 1px solid #d0d7de;
                padding: 6px 12px;
                text-align: left;
              }

              th {
                font-weight: 600;
                background-color: #f6f8fa;
              }

              a {
                color: #0969da;
                text-decoration: none;
              }

              a:hover {
                text-decoration: underline;
              }

              hr {
                border: none;
                border-top: 1px solid #d0d7de;
                margin: 24px 0;
              }

              /* Text alignment classes */
              [style*="text-align: left"] {
                text-align: left;
              }

              [style*="text-align: center"] {
                text-align: center;
              }

              [style*="text-align: right"] {
                text-align: right;
              }

              [style*="text-align: justify"] {
                text-align: justify;
              }
            </style>
          </head>
          <body>
            ${htmlContent}
          </body>
        </html>
      `;

      // Set content
      await page.setContent(fullHTML, {
        waitUntil: "networkidle0",
      });

      // Generate PDF
      const pdfBuffer = await page.pdf({
        width: `${pageSettings.width}in`,
        height: `${pageSettings.height}in`,
        printBackground: true,
        margin: {
          top: `${pageSettings.marginTop}in`,
          right: `${pageSettings.marginRight}in`,
          bottom: `${pageSettings.marginBottom}in`,
          left: `${pageSettings.marginLeft}in`,
        },
        preferCSSPageSize: false,
      });

      // Close browser
      await browser.close();

      // Sanitize filename
      const sanitizedTitle = (documentTitle || "document")
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase();
      const filename = `${sanitizedTitle}.pdf`;

      // Convert Uint8Array to Buffer for NextResponse
      const buffer = Buffer.from(pdfBuffer);

      // Return PDF with proper headers
      return new NextResponse(buffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Content-Length": buffer.length.toString(),
        },
      });
    } catch (error) {
      await browser.close();
      throw error;
    }
  } catch (error) {
    console.error("PDF generation error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to generate PDF",
      },
      { status: 500 },
    );
  }
}
