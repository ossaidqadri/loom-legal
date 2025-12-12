# Docling Document Conversion Architecture Plan

## Overview

Replace current mammoth/pdf2json document conversion with IBM Docling for enterprise-grade document processing. Docling provides AI-powered layout analysis, table extraction, and semantic structure detection.

## Architecture

```
┌─────────────────────┐      HTTP/JSON       ┌────────────────────────────────┐
│  lexa-ui            │ ──────────────────►  │  lexa-docling-service          │
│  Next.js App        │                      │  GCP Cloud Run                 │
│  (convert-document  │ ◄──────────────────  │  Python + FastAPI + Docling    │
│   API route)        │   TipTap JSON        │                                │
└─────────────────────┘                      └────────────────────────────────┘
```

## Cost & Licensing

| Component | License | Cost |
|-----------|---------|------|
| Docling | MIT | Free |
| Layout Analysis Model (RT-DETR/DocLayNet) | Apache 2.0 | Free (bundled) |
| TableFormer (table extraction) | Apache 2.0 | Free (bundled) |
| Tesseract OCR (optional) | Apache 2.0 | Free |
| FastAPI/Uvicorn | MIT/BSD | Free |

**Infrastructure Costs (GCP only):**
- Cloud Run compute (pay per request/CPU time)
- Artifact Registry (container storage, minimal)
- Network egress (if high volume)

All AI models run locally inside the container. No external API calls.

---

## Repository Structure

**Separate repository for the Docling service:**

```
github.com/your-org/
├── lexa-ui/                  # Existing Next.js app (this repo)
└── lexa-docling-service/     # New Python microservice
```

**Docling Service Structure:**

```
lexa-docling-service/
├── Dockerfile
├── requirements.txt
├── cloudbuild.yaml           # GCP Cloud Build config
├── main.py                   # FastAPI app entry
├── converter/
│   ├── __init__.py
│   ├── docling_processor.py  # Docling conversion logic
│   └── tiptap_mapper.py      # DoclingDocument → TipTap JSON mapper
├── models/
│   ├── __init__.py
│   └── schemas.py            # Pydantic request/response models
└── tests/
    └── test_converter.py
```

---

## DoclingDocument to TipTap JSON Mapping

### Node Type Mapping

| Docling Type | Docling Properties | TipTap Node |
|--------------|-------------------|-------------|
| `TitleItem` | text, formatting | `heading` level=1 |
| `SectionHeaderItem` | text, level (1-100), formatting | `heading` level=1-6 (clamped) |
| `TextItem` (PARAGRAPH) | text, formatting, hyperlink | `paragraph` with marks |
| `TextItem` (TEXT) | text, formatting | `paragraph` with marks |
| `ListItem` | text, enumerated, marker | `bulletList`/`orderedList` + `listItem` |
| `TableItem` | data.table_cells, num_rows, num_cols | `table` + `tableRow` + `tableCell`/`tableHeader` |
| `PictureItem` | image.uri, captions | `image` with base64 src |
| `GroupItem` (LIST) | children | nested list structure |
| `GroupItem` (SECTION) | children | traversed recursively |

### Formatting to TipTap Marks

| Docling Formatting | TipTap Mark |
|--------------------|-------------|
| `bold: true` | `{ type: 'bold' }` |
| `italic: true` | `{ type: 'italic' }` |
| `underline: true` | `{ type: 'underline' }` |
| `strikethrough: true` | `{ type: 'strike' }` |
| `hyperlink: "url"` | `{ type: 'link', attrs: { href: "url" } }` |
| `script: SUB` | `{ type: 'subscript' }` |
| `script: SUPER` | `{ type: 'superscript' }` |

### Table Cell Mapping

```python
TableCell {
    text: str
    row_span: int
    col_span: int
    column_header: bool  # → tableHeader node
    row_header: bool
}
```

Maps to:
```json
{
  "type": "tableHeader" | "tableCell",
  "attrs": { "colspan": N, "rowspan": N },
  "content": [{ "type": "paragraph", "content": [...] }]
}
```

---

## API Contract

### Endpoint: POST /convert

**Request:**
```json
{
  "file": "<base64 encoded file content>",
  "filename": "document.docx",
  "mimetype": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "options": {
    "extract_images": true,
    "ocr_enabled": false,
    "include_raw_docling": false
  }
}
```

**Supported Mimetypes:**
- `application/pdf`
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (DOCX)
- `application/msword` (DOC - limited support)
- `application/vnd.openxmlformats-officedocument.presentationml.presentation` (PPTX)
- `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (XLSX)

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "tiptapContent": {
      "type": "doc",
      "content": [
        {
          "type": "heading",
          "attrs": { "level": 1 },
          "content": [{ "type": "text", "text": "Document Title" }]
        },
        {
          "type": "paragraph",
          "content": [
            { "type": "text", "text": "Some ", "marks": [] },
            { "type": "text", "text": "bold", "marks": [{ "type": "bold" }] },
            { "type": "text", "text": " text." }
          ]
        }
      ]
    },
    "metadata": {
      "pageCount": 5,
      "wordCount": 1500,
      "hasImages": true,
      "hasTables": true,
      "processingTimeMs": 2340
    },
    "doclingDocument": null
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Unsupported file format",
  "code": "UNSUPPORTED_FORMAT"
}
```

---

## Implementation Details

### Python Docling Processor

```python
# converter/docling_processor.py
from docling.document_converter import DocumentConverter
from docling_core.types.doc import DoclingDocument
import tempfile
import base64

class DoclingProcessor:
    def __init__(self):
        self.converter = DocumentConverter()

    def convert(self, file_base64: str, filename: str, mimetype: str) -> DoclingDocument:
        # Decode base64 to temp file
        file_bytes = base64.b64decode(file_base64)

        with tempfile.NamedTemporaryFile(suffix=self._get_extension(mimetype), delete=False) as tmp:
            tmp.write(file_bytes)
            tmp_path = tmp.name

        try:
            result = self.converter.convert(tmp_path)
            return result.document
        finally:
            os.unlink(tmp_path)

    def _get_extension(self, mimetype: str) -> str:
        mapping = {
            "application/pdf": ".pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
            "application/msword": ".doc",
        }
        return mapping.get(mimetype, ".bin")
```

### TipTap Mapper

```python
# converter/tiptap_mapper.py
from docling_core.types.doc import (
    DoclingDocument, TextItem, SectionHeaderItem, TableItem,
    PictureItem, ListItem, GroupItem, DocItemLabel
)

class TipTapMapper:
    def __init__(self, doc: DoclingDocument):
        self.doc = doc

    def map(self) -> dict:
        content = []

        for ref in self.doc.body.children:
            node = self._map_item(ref)
            if node:
                if isinstance(node, list):
                    content.extend(node)
                else:
                    content.append(node)

        return {"type": "doc", "content": content}

    def _map_item(self, ref) -> dict | list | None:
        item = self._resolve_ref(ref)
        if item is None:
            return None

        # Section Headers -> Heading
        if isinstance(item, SectionHeaderItem):
            return self._map_heading(item)

        # Paragraphs
        if isinstance(item, TextItem) and item.label in [DocItemLabel.PARAGRAPH, DocItemLabel.TEXT]:
            return self._map_paragraph(item)

        # Lists
        if isinstance(item, ListItem):
            return self._map_list_item(item)

        # Tables
        if isinstance(item, TableItem):
            return self._map_table(item)

        # Pictures
        if isinstance(item, PictureItem):
            return self._map_picture(item)

        # Groups (sections, chapters) - recurse into children
        if isinstance(item, GroupItem):
            return self._map_group(item)

        return None

    def _map_heading(self, item: SectionHeaderItem) -> dict:
        level = min(max(item.level, 1), 6)  # Clamp to 1-6
        return {
            "type": "heading",
            "attrs": {"level": level},
            "content": self._text_with_marks(item.text, item.formatting)
        }

    def _map_paragraph(self, item: TextItem) -> dict:
        content = self._text_with_marks(item.text, item.formatting)

        # Handle hyperlinks
        if item.hyperlink:
            for c in content:
                if "marks" not in c:
                    c["marks"] = []
                c["marks"].append({"type": "link", "attrs": {"href": str(item.hyperlink)}})

        return {"type": "paragraph", "content": content}

    def _map_table(self, item: TableItem) -> dict:
        rows = []

        for row_idx in range(item.data.num_rows):
            cells = []
            for col_idx in range(item.data.num_cols):
                cell = item.data.grid[row_idx][col_idx]
                if cell is None:
                    continue

                # Skip cells that are part of a span (handled by colspan/rowspan)
                if cell.start_row_offset_idx != row_idx or cell.start_col_offset_idx != col_idx:
                    continue

                cell_type = "tableHeader" if cell.column_header else "tableCell"
                cells.append({
                    "type": cell_type,
                    "attrs": {
                        "colspan": cell.col_span or 1,
                        "rowspan": cell.row_span or 1
                    },
                    "content": [{
                        "type": "paragraph",
                        "content": [{"type": "text", "text": cell.text or ""}]
                    }]
                })

            if cells:
                rows.append({"type": "tableRow", "content": cells})

        return {"type": "table", "content": rows}

    def _map_picture(self, item: PictureItem) -> dict | None:
        if not item.image:
            return None

        # Convert image to base64 data URI
        image_data = self._get_image_base64(item)
        if not image_data:
            return None

        return {
            "type": "image",
            "attrs": {"src": image_data}
        }

    def _map_group(self, item: GroupItem) -> list:
        nodes = []
        for child_ref in item.children:
            node = self._map_item(child_ref)
            if node:
                if isinstance(node, list):
                    nodes.extend(node)
                else:
                    nodes.append(node)
        return nodes

    def _text_with_marks(self, text: str, formatting) -> list:
        if not text:
            return [{"type": "text", "text": ""}]

        marks = []
        if formatting:
            if getattr(formatting, 'bold', False):
                marks.append({"type": "bold"})
            if getattr(formatting, 'italic', False):
                marks.append({"type": "italic"})
            if getattr(formatting, 'underline', False):
                marks.append({"type": "underline"})
            if getattr(formatting, 'strikethrough', False):
                marks.append({"type": "strike"})
            if getattr(formatting, 'script', None) == 'SUB':
                marks.append({"type": "subscript"})
            if getattr(formatting, 'script', None) == 'SUPER':
                marks.append({"type": "superscript"})

        result = {"type": "text", "text": text}
        if marks:
            result["marks"] = marks
        return [result]

    def _resolve_ref(self, ref):
        # Resolve RefItem to actual document item
        if hasattr(ref, 'self_ref'):
            return ref
        # Use doc methods to resolve reference
        try:
            return self.doc._get_item_by_ref(ref)
        except:
            return None

    def _get_image_base64(self, item: PictureItem) -> str | None:
        try:
            image = self.doc.get_image(item)
            if image:
                import base64
                from io import BytesIO
                buffer = BytesIO()
                image.save(buffer, format='PNG')
                b64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
                return f"data:image/png;base64,{b64}"
        except:
            pass
        return None
```

### FastAPI Main Entry

```python
# main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import time

from converter.docling_processor import DoclingProcessor
from converter.tiptap_mapper import TipTapMapper

app = FastAPI(title="Lexa Docling Service", version="1.0.0")

processor = DoclingProcessor()

class ConvertRequest(BaseModel):
    file: str  # base64 encoded
    filename: str
    mimetype: str
    options: Optional[dict] = None

class ConvertResponse(BaseModel):
    success: bool
    data: Optional[dict] = None
    error: Optional[str] = None
    code: Optional[str] = None

@app.post("/convert", response_model=ConvertResponse)
async def convert_document(request: ConvertRequest):
    start_time = time.time()

    try:
        # Validate mimetype
        allowed_types = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ]

        if request.mimetype not in allowed_types:
            return ConvertResponse(
                success=False,
                error="Unsupported file format",
                code="UNSUPPORTED_FORMAT"
            )

        # Process with Docling
        docling_doc = processor.convert(request.file, request.filename, request.mimetype)

        # Map to TipTap JSON
        mapper = TipTapMapper(docling_doc)
        tiptap_content = mapper.map()

        # Extract metadata
        word_count = sum(
            len(item.text.split())
            for item in docling_doc.texts
            if hasattr(item, 'text') and item.text
        )

        processing_time = int((time.time() - start_time) * 1000)

        return ConvertResponse(
            success=True,
            data={
                "tiptapContent": tiptap_content,
                "metadata": {
                    "pageCount": len(docling_doc.pages),
                    "wordCount": word_count,
                    "hasImages": len(docling_doc.pictures) > 0,
                    "hasTables": len(docling_doc.tables) > 0,
                    "processingTimeMs": processing_time
                }
            }
        )

    except Exception as e:
        return ConvertResponse(
            success=False,
            error=str(e),
            code="CONVERSION_ERROR"
        )

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
```

---

## GCP Cloud Run Configuration

### Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies for Docling
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    poppler-utils \
    tesseract-ocr \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download Docling models during build (faster cold starts)
RUN python -c "from docling.document_converter import DocumentConverter; DocumentConverter()"

COPY . .

EXPOSE 8080

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
```

### requirements.txt

```
fastapi==0.115.0
uvicorn[standard]==0.30.0
docling==2.15.0
docling-core==2.20.0
python-multipart==0.0.9
pillow>=10.0.0
```

### cloudbuild.yaml

```yaml
steps:
  # Build container image
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '-t'
      - 'gcr.io/$PROJECT_ID/lexa-docling-service:$COMMIT_SHA'
      - '-t'
      - 'gcr.io/$PROJECT_ID/lexa-docling-service:latest'
      - '.'

  # Push to Container Registry
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'push'
      - 'gcr.io/$PROJECT_ID/lexa-docling-service:$COMMIT_SHA'

  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'push'
      - 'gcr.io/$PROJECT_ID/lexa-docling-service:latest'

  # Deploy to Cloud Run
  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    entrypoint: gcloud
    args:
      - 'run'
      - 'deploy'
      - 'lexa-docling-service'
      - '--image'
      - 'gcr.io/$PROJECT_ID/lexa-docling-service:$COMMIT_SHA'
      - '--region'
      - 'us-central1'
      - '--platform'
      - 'managed'
      - '--memory'
      - '4Gi'
      - '--cpu'
      - '2'
      - '--min-instances'
      - '1'
      - '--max-instances'
      - '10'
      - '--timeout'
      - '300'
      - '--concurrency'
      - '10'
      - '--allow-unauthenticated'

images:
  - 'gcr.io/$PROJECT_ID/lexa-docling-service:$COMMIT_SHA'
  - 'gcr.io/$PROJECT_ID/lexa-docling-service:latest'

options:
  logging: CLOUD_LOGGING_ONLY
```

### Cloud Run Settings Summary

| Setting | Value | Reason |
|---------|-------|--------|
| Memory | 4Gi | Docling AI models need significant memory |
| CPU | 2 | Parallel processing for faster conversion |
| Min instances | 1 | Avoid cold starts (models load on startup) |
| Max instances | 10 | Scale based on load |
| Timeout | 300s | Large documents may take time |
| Concurrency | 10 | Requests per instance |

---

## Next.js Integration Changes

### Updated route.ts

```typescript
// web/src/app/api/convert-document/route.ts
import { NextResponse } from "next/server";

const DOCLING_SERVICE_URL = process.env.DOCLING_SERVICE_URL;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid file type. Only PDF and Word documents are supported.",
        },
        { status: 400 }
      );
    }

    // Convert file to base64
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    // Call Docling service
    const response = await fetch(`${DOCLING_SERVICE_URL}/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        file: base64,
        filename: file.name,
        mimetype: file.type,
        options: { extract_images: true }
      }),
    });

    if (!response.ok) {
      throw new Error(`Docling service error: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        tiptapContent: result.data.tiptapContent,
        wordCount: result.data.metadata.wordCount,
        fileName: file.name,
        metadata: result.data.metadata,
      },
    });
  } catch (error) {
    console.error("Document conversion error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to convert document",
      },
      { status: 500 }
    );
  }
}
```

### Environment Variable

Add to `.env`:
```
DOCLING_SERVICE_URL=https://lexa-docling-service-xxxxx-uc.a.run.app
```

---

## Comparison: Current vs Docling

| Feature | Current (mammoth/pdf2json) | Docling |
|---------|---------------------------|---------|
| Text alignment | Not preserved | Preserved via layout analysis |
| Fonts | Not preserved | Formatting info extracted |
| Headings | Style-map heuristics | AI-detected semantic headers |
| Tables | Basic structure only | Full structure + spans + headers |
| Table of Contents | Manual style matching | Semantic detection |
| Images | Base64 extraction | Base64 + position + captions |
| PDF tables | None | Full extraction via TableFormer |
| PDF layout | Y-coordinate sorting | AI layout model (DocLayNet) |
| Complex layouts | Broken | Multi-column, figures supported |
| Scanned docs | Not supported | OCR via Tesseract |
| Processing quality | Basic | Enterprise-grade |

---

## Code Cleanup (lexa-ui)

When the Docling service is fully operational and tested, remove the following legacy code:

### Files to Delete

```
web/src/app/api/convert-document/route.ts  # Replace entirely with new Docling integration
```

### Dependencies to Remove from package.json

```json
{
  "mammoth": "^1.11.0",      // DOCX conversion - replaced by Docling
  "pdf2json": "^4.0.0",      // PDF parsing - replaced by Docling
  "sharp": "^0.34.5"         // Only used in convert-document route - safe to remove
}
```

Run after removal:
```bash
bun remove mammoth pdf2json sharp
```

### Server-side TipTap Dependencies to Review

These were used for `generateJSON()` on the server. With Docling handling the conversion, these may no longer be needed server-side:

```json
{
  "@tiptap/html": "^3.13.0",              // generateJSON - no longer needed server-side
  "@tiptap/starter-kit": "^3.2.0",        // Keep for client, review server usage
  "@tiptap/extension-image": "^3.13.0",   // Keep for client
  "@tiptap/extension-table": "^3.13.0",   // Keep for client
  // ... other extensions are still needed client-side
}
```

Note: The `@tiptap/*` packages are still needed client-side for the editor. Only the server-side usage in the convert route is being replaced.

### Code Sections to Remove from route.ts

If keeping the file but refactoring (instead of full replacement):

1. **Remove imports** (lines 1-17):
   - `mammoth`
   - `PDFParser` from pdf2json
   - `sharp`
   - Server-side TipTap extensions and `generateJSON`

2. **Remove helper functions**:
   - `convertImageToPng()` (lines 27-38)
   - `TIPTAP_EXTENSIONS` array (lines 42-62)
   - `parseWord()` function (lines 139-240)
   - `parsePDF()` function (lines 242-340)
   - `formatLine()` function (lines 342-363)
   - `traverseAndInsertTOC()` function (lines 366-389)

3. **Remove constants**:
   - `UNSUPPORTED_IMAGE_FORMATS` array (lines 20-25)

### Verification Before Cleanup

Before removing legacy code, verify:

- [ ] Docling service is deployed and healthy
- [ ] All document types convert correctly (DOCX, PDF)
- [ ] Images are extracted and embedded properly
- [ ] Tables preserve structure and spans
- [ ] Headings are detected correctly
- [ ] No regressions in editor functionality
- [ ] Performance is acceptable (< 30s for large documents)

---

## Migration Checklist

### Phase 1: Build Docling Service
- [ ] Create `lexa-docling-service` repository
- [ ] Implement Python service with FastAPI + Docling
- [ ] Implement TipTap mapper with all node types
- [ ] Write unit tests for mapper
- [ ] Create Dockerfile and cloudbuild.yaml
- [ ] Deploy to GCP Cloud Run
- [ ] Test with sample DOCX and PDF files

### Phase 2: Integrate with lexa-ui
- [ ] Add DOCLING_SERVICE_URL to environment variables
- [ ] Update Next.js convert-document route to call Docling service
- [ ] Test end-to-end conversion flow
- [ ] Test error handling and edge cases

### Phase 3: Cleanup Legacy Code
- [ ] Verify all conversions work correctly
- [ ] Remove mammoth dependency
- [ ] Remove pdf2json dependency
- [ ] Remove sharp dependency (only used in convert-document route)
- [ ] Remove server-side TipTap generateJSON code
- [ ] Delete/replace convert-document/route.ts with new Docling integration
- [ ] Clean up unused imports

### Phase 4: Production Readiness
- [ ] Monitor Cloud Run performance and costs
- [ ] Set up alerting for conversion failures
- [ ] Document the new architecture
- [ ] Update any related documentation

---

## References

- [Docling Documentation](https://docling-project.github.io/docling/)
- [Docling GitHub](https://github.com/docling-project/docling)
- [Docling Core (Data Models)](https://github.com/docling-project/docling-core)
- [IBM Granite-Docling Announcement](https://www.ibm.com/new/announcements/granite-docling-end-to-end-document-conversion)
- [Docling Technical Report (arXiv)](https://arxiv.org/abs/2408.09869)
- [TipTap JSON Schema](https://tiptap.dev/docs/editor/guide/output#option-2-generate-json)
