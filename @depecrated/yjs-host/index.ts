// hocuspocus-server.js
import { Server } from "@hocuspocus/server"
import * as Y from "yjs"
import fs from "fs"
import path from "path"

const DATA_DIR = path.resolve("./data") // folder to store docs
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

const PORT = parseInt(process.env.PORT ?? '4321', 10)
const ADDRESS = process.env.HOST ?? '0.0.0.0'

const server = new Server({
  port: PORT,
  address: ADDRESS as any,
  quiet: false,

  // Load document from file if exists
  async onLoadDocument(data: any) {
    const filePath = path.join(DATA_DIR, `${data.documentName}.bin`)
    if (fs.existsSync(filePath)) {
      console.log(`📂 Loading document: ${data.documentName}`)
      const content = fs.readFileSync(filePath)
      // Ensure Uint8Array for Yjs typings compatibility
      const update = new Uint8Array(content.buffer, content.byteOffset, content.byteLength)
      const doc = new Y.Doc()
      Y.applyUpdate(doc, update)
      return doc
    }
    console.log(`📄 Creating new document: ${data.documentName}`)
    return null // new document
  },

  // Save document whenever it changes
  async onStoreDocument(data: any) {
    const filePath = path.join(DATA_DIR, `${data.documentName}.bin`)
    const update = Y.encodeStateAsUpdate(data.document)
    fs.writeFileSync(filePath, update)
    console.log(`💾 Stored document: ${data.documentName}`)
  },

  // Debug connections
  async onConnect({ documentName }: any) {
    console.log(`🔌 Client connected: ${documentName}`)
  },

  async onDisconnect({ documentName }: any) {
    console.log(`❌ Client disconnected: ${documentName}`)
  },
})

console.log(`🚀 Starting Hocuspocus server on ${ADDRESS}:${PORT}...`)
server.listen().then(() => {
  console.log(`✅ Hocuspocus server is running.`)
})
