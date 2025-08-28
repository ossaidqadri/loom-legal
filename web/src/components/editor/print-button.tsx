'use client';
import { useStore } from '@nanostores/react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Printer, FileText } from 'lucide-react';
import { editorInstance, pageSettingsState } from '@/state/editor';
import { 
  generatePageCSS, 
  getPageDimensions,
  type PageSettings,
  type PageSizeId,
  type Orientation 
} from '@/lib/page-config';

export function PrintButton() {
  const editor = useStore(editorInstance);
  const pageSettings = useStore(pageSettingsState);

  // Convert nano store format to PageSettings
  const getCurrentPageSettings = (): PageSettings => ({
    pageSize: pageSettings.pageSize as PageSizeId,
    orientation: pageSettings.orientation as Orientation,
    margins: {
      top: pageSettings.marginTop,
      right: pageSettings.marginRight,
      bottom: pageSettings.marginBottom,
      left: pageSettings.marginLeft,
    },
    customDimensions: pageSettings.pageSize === 'custom' ? {
      width: pageSettings.customWidth,
      height: pageSettings.customHeight,
    } : undefined
  });

  const handlePrint = () => {
    if (!editor) return;

    const settings = getCurrentPageSettings();
    const pageDimensions = getPageDimensions(settings);
    
    // Generate precise @page CSS that matches our configuration
    const pageCSS = generatePageCSS(settings);
    
    // Create comprehensive print CSS
    const printCSS = `
      ${pageCSS}
      
      @media print {
        /* Reset all default margins and padding */
        * {
          margin: 0 !important;
          padding: 0 !important;
          box-sizing: border-box !important;
        }
        
        html, body {
          height: 100% !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif !important;
          font-size: 12pt !important;
          line-height: 1.4 !important;
        }
        
        /* Hide all pagination UI elements */
        .rm-page-break,
        .rm-pagination-gap,
        .rm-page-header,
        .rm-page-footer,
        .rm-first-page-header,
        [data-rm-pagination] {
          display: none !important;
        }
        
        /* Clean content container */
        .print-content {
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        
        /* Reset editor styling completely */
        .ProseMirror,
        .editor-content {
          all: unset !important;
          display: block !important;
          font-family: inherit !important;
          font-size: inherit !important;
          line-height: inherit !important;
          color: black !important;
          background: white !important;
        }
        
        /* Typography that matches screen rendering */
        .ProseMirror h1 {
          font-size: 24pt !important;
          font-weight: bold !important;
          margin: 18pt 0 12pt 0 !important;
          line-height: 1.2 !important;
        }
        
        .ProseMirror h2 {
          font-size: 18pt !important;
          font-weight: 600 !important;
          margin: 14pt 0 10pt 0 !important;
          line-height: 1.3 !important;
        }
        
        .ProseMirror p {
          font-size: 12pt !important;
          line-height: 1.6 !important;
          margin: 6pt 0 !important;
          orphans: 2 !important;
          widows: 2 !important;
        }
        
        .ProseMirror ul, .ProseMirror ol {
          margin: 6pt 0 !important;
          padding-left: 18pt !important;
        }
        
        .ProseMirror li {
          margin: 3pt 0 !important;
        }
        
        .ProseMirror blockquote {
          margin: 12pt 0 !important;
          padding-left: 12pt !important;
          border-left: 3pt solid #666 !important;
          font-style: italic !important;
          color: #444 !important;
        }
        
        .ProseMirror code {
          font-family: 'Courier New', Courier, monospace !important;
          font-size: 11pt !important;
          background: #f5f5f5 !important;
          padding: 1pt 2pt !important;
          border-radius: 2pt !important;
        }
        
        .ProseMirror table {
          border-collapse: collapse !important;
          width: 100% !important;
          margin: 12pt 0 !important;
        }
        
        .ProseMirror th, .ProseMirror td {
          border: 1pt solid #000 !important;
          padding: 6pt !important;
          text-align: left !important;
        }
        
        .ProseMirror th {
          font-weight: bold !important;
          background: #f0f0f0 !important;
        }
        
        /* Page break controls */
        .ProseMirror h1, .ProseMirror h2 {
          page-break-after: avoid !important;
          break-after: avoid !important;
        }
        
        .ProseMirror table {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
      }
    `;

    // Add print CSS to head
    const printStyleElement = document.createElement('style');
    printStyleElement.textContent = printCSS;
    document.head.appendChild(printStyleElement);

    // Get clean editor content without pagination elements
    const editorContent = editor.getHTML();
    
    // Clean the HTML content of pagination artifacts
    const cleanContent = editorContent
      .replace(/<div[^>]*data-rm-pagination[^>]*>.*?<\/div>/gs, '')
      .replace(/<div[^>]*class="[^"]*rm-page-break[^"]*"[^>]*>.*?<\/div>/gs, '')
      .replace(/<div[^>]*class="[^"]*rm-pagination-gap[^"]*"[^>]*>.*?<\/div>/gs, '')
      .replace(/<div[^>]*class="[^"]*rm-page-header[^"]*"[^>]*>.*?<\/div>/gs, '')
      .replace(/<div[^>]*class="[^"]*rm-page-footer[^"]*"[^>]*>.*?<\/div>/gs, '');
    
    // Create optimized print document
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Document - ${pageDimensions.width.toFixed(1)}" × ${pageDimensions.height.toFixed(1)}"</title>
            <style>
              ${printCSS}
            </style>
          </head>
          <body>
            <div class="print-content">
              <div class="ProseMirror">
                ${cleanContent}
              </div>
            </div>
          </body>
        </html>
      `);
      
      printWindow.document.close();
      
      // Wait for content to load, then print
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          // Don't close the window immediately - let user choose
          // printWindow.close();
        }, 250);
      };
      
      // Fallback timeout in case onload doesn't fire
      setTimeout(() => {
        if (printWindow && !printWindow.closed) {
          printWindow.print();
        }
      }, 1000);
      
      // Remove print CSS from original document
      setTimeout(() => {
        if (document.head.contains(printStyleElement)) {
          document.head.removeChild(printStyleElement);
        }
      }, 2000);
    }
  };

  const handlePrintPreview = () => {
    if (!editor) return;
    
    const settings = getCurrentPageSettings();
    const pageDimensions = getPageDimensions(settings);
    
    // Create print preview in a new window (same as print but without auto-print)
    const editorContent = editor.getHTML();
    const cleanContent = editorContent
      .replace(/<div[^>]*data-rm-pagination[^>]*>.*?<\/div>/gs, '')
      .replace(/<div[^>]*class="[^"]*rm-page-break[^"]*"[^>]*>.*?<\/div>/gs, '')
      .replace(/<div[^>]*class="[^"]*rm-pagination-gap[^"]*"[^>]*>.*?<\/div>/gs, '')
      .replace(/<div[^>]*class="[^"]*rm-page-header[^"]*"[^>]*>.*?<\/div>/gs, '')
      .replace(/<div[^>]*class="[^"]*rm-page-footer[^"]*"[^>]*>.*?<\/div>/gs, '');
    
    const pageCSS = generatePageCSS(settings);
    
    const previewWindow = window.open('', '_blank', 'width=800,height=600');
    if (previewWindow) {
      previewWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Print Preview - ${pageDimensions.width.toFixed(1)}" × ${pageDimensions.height.toFixed(1)}"</title>
            <style>
              ${pageCSS}
              
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
                line-height: 1.4;
                margin: 20px;
                background: #f5f5f5;
              }
              
              .preview-container {
                max-width: 800px;
                margin: 0 auto;
                background: white;
                padding: ${settings.margins.top}in ${settings.margins.right}in ${settings.margins.bottom}in ${settings.margins.left}in;
                box-shadow: 0 0 10px rgba(0,0,0,0.1);
                min-height: ${pageDimensions.height - settings.margins.top - settings.margins.bottom}in;
              }
              
              .preview-header {
                background: #e5e7eb;
                padding: 10px;
                margin: -20px -20px 20px -20px;
                border-radius: 6px 6px 0 0;
                font-size: 14px;
                color: #374151;
              }
              
              .ProseMirror h1 {
                font-size: 24pt;
                font-weight: bold;
                margin: 18pt 0 12pt 0;
                line-height: 1.2;
              }
              
              .ProseMirror h2 {
                font-size: 18pt;
                font-weight: 600;
                margin: 14pt 0 10pt 0;
                line-height: 1.3;
              }
              
              .ProseMirror p {
                font-size: 12pt;
                line-height: 1.6;
                margin: 6pt 0;
              }
              
              .ProseMirror ul, .ProseMirror ol {
                margin: 6pt 0;
                padding-left: 18pt;
              }
              
              .ProseMirror blockquote {
                margin: 12pt 0;
                padding-left: 12pt;
                border-left: 3pt solid #666;
                font-style: italic;
                color: #444;
              }
            </style>
          </head>
          <body>
            <div class="preview-container">
              <div class="preview-header">
                <strong>Print Preview</strong> - ${settings.pageSize.toUpperCase()} 
                (${pageDimensions.width.toFixed(1)}" × ${pageDimensions.height.toFixed(1)}") 
                - Margins: ${settings.margins.top}"/${settings.margins.right}"/${settings.margins.bottom}"/${settings.margins.left}"
              </div>
              <div class="ProseMirror">
                ${cleanContent}
              </div>
            </div>
          </body>
        </html>
      `);
      previewWindow.document.close();
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 sm:h-8 sm:w-8 p-0 transition-all hover:bg-muted"
          aria-label="Print options"
        >
          <Printer className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" />
          Print / Save as PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handlePrintPreview}>
          <FileText className="h-4 w-4 mr-2" />
          Print Preview
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}