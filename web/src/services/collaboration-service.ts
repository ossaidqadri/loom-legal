import { HocuspocusProvider } from '@hocuspocus/provider';
import * as Y from 'yjs';
import { API_CONFIG, getCurrentUserId } from '../lib/api-config';

// Collaboration Service for real-time document editing
export class CollaborationService {
  private providers: Map<string, HocuspocusProvider> = new Map();
  private documents: Map<string, Y.Doc> = new Map();
  private userId: string;

  constructor() {
    this.userId = getCurrentUserId();
  }

  // Connect to a document for real-time collaboration
  async connectToDocument(documentId: string, user?: { name: string; email: string }): Promise<{
    provider: HocuspocusProvider;
    doc: Y.Doc;
    awareness: any;
  }> {
    // Return existing connection if already connected
    if (this.providers.has(documentId)) {
      const provider = this.providers.get(documentId)!;
      const doc = this.documents.get(documentId)!;
      return {
        provider,
        doc,
        awareness: provider.awareness
      };
    }

    // Create new Y.Doc for the document
    const doc = new Y.Doc();
    
    // Create HocusPocus provider
    const provider = new HocuspocusProvider({
      url: API_CONFIG.BACKEND.WEBSOCKET_URL,
      name: documentId,
      document: doc,
      
      // User information for presence
      awareness: {
        user: {
          id: this.userId,
          name: user?.name || 'Anonymous User',
          email: user?.email || '',
          color: this.generateUserColor()
        }
      },

      // Connection event handlers
      onConnect: () => {
        console.log(`🤝 Connected to document collaboration: ${documentId}`);
      },

      onDisconnect: ({ event }) => {
        console.log(`🔌 Disconnected from document: ${documentId}`, event);
      },

      onStatus: ({ status }) => {
        console.log(`📡 Collaboration status for ${documentId}:`, status);
      },

      onSynced: ({ state }) => {
        console.log(`✅ Document synced: ${documentId}`, state);
      },

      onAuthenticationFailed: ({ reason }) => {
        console.error(`❌ Authentication failed for ${documentId}:`, reason);
      },
    });

    // Store references
    this.providers.set(documentId, provider);
    this.documents.set(documentId, doc);

    return {
      provider,
      doc,
      awareness: provider.awareness
    };
  }

  // Get TipTap content from Y.Doc
  getTipTapContent(documentId: string): any | null {
    const doc = this.documents.get(documentId);
    if (!doc) return null;

    // Get the shared type for TipTap content
    const yXmlFragment = doc.getXmlFragment('content');
    
    // Convert Y.XmlFragment to TipTap JSON
    // This is a simplified conversion - you may need to customize based on your TipTap extensions
    try {
      return this.yXmlToTipTap(yXmlFragment);
    } catch (error) {
      console.error('Error converting YXml to TipTap:', error);
      return { type: 'doc', content: [] };
    }
  }

  // Update TipTap content in Y.Doc
  updateTipTapContent(documentId: string, content: any): void {
    const doc = this.documents.get(documentId);
    if (!doc) return;

    // Get the shared type for TipTap content
    const yXmlFragment = doc.getXmlFragment('content');
    
    // Convert TipTap JSON to Y.XmlFragment
    doc.transact(() => {
      // Clear existing content
      yXmlFragment.delete(0, yXmlFragment.length);
      
      // Insert new content
      this.tipTapToYXml(content, yXmlFragment);
    });
  }

  // Get connected users for a document
  getConnectedUsers(documentId: string): Array<{ id: string; name: string; email: string; color: string; cursor?: any }> {
    const provider = this.providers.get(documentId);
    if (!provider) return [];

    const users: any[] = [];
    provider.awareness.getStates().forEach((state, clientId) => {
      if (state.user && clientId !== provider.awareness.clientID) {
        users.push({
          id: state.user.id,
          name: state.user.name,
          email: state.user.email,
          color: state.user.color,
          cursor: state.cursor
        });
      }
    });

    return users;
  }

  // Update user cursor position
  updateCursor(documentId: string, cursor: { from: number; to: number } | null): void {
    const provider = this.providers.get(documentId);
    if (!provider) return;

    provider.awareness.setLocalStateField('cursor', cursor);
  }

  // Update user selection
  updateSelection(documentId: string, selection: { from: number; to: number } | null): void {
    const provider = this.providers.get(documentId);
    if (!provider) return;

    provider.awareness.setLocalStateField('selection', selection);
  }

  // Disconnect from a document
  disconnectFromDocument(documentId: string): void {
    const provider = this.providers.get(documentId);
    if (provider) {
      provider.destroy();
      this.providers.delete(documentId);
      this.documents.delete(documentId);
      console.log(`🔌 Disconnected from document: ${documentId}`);
    }
  }

  // Disconnect from all documents
  disconnectAll(): void {
    this.providers.forEach((provider, documentId) => {
      provider.destroy();
    });
    this.providers.clear();
    this.documents.clear();
    console.log('🔌 Disconnected from all documents');
  }

  // Generate a random color for the user
  private generateUserColor(): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', 
      '#DDA0DD', '#98D8C8', '#F19CBB', '#FFB347', '#87CEEB'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  // Convert Y.XmlFragment to TipTap JSON (simplified)
  private yXmlToTipTap(yXml: Y.XmlFragment): any {
    // This is a simplified conversion
    // You'll need to implement proper conversion based on your TipTap extensions
    return {
      type: 'doc',
      content: [] // Convert yXml children to TipTap nodes
    };
  }

  // Convert TipTap JSON to Y.XmlFragment (simplified)
  private tipTapToYXml(content: any, yXml: Y.XmlFragment): void {
    // This is a simplified conversion
    // You'll need to implement proper conversion based on your TipTap extensions
    if (content.content) {
      content.content.forEach((node: any) => {
        // Convert each TipTap node to Y.XmlElement and insert
      });
    }
  }

  // Check if document is connected
  isConnected(documentId: string): boolean {
    const provider = this.providers.get(documentId);
    return provider ? provider.status === 'connected' : false;
  }

  // Get connection status
  getStatus(documentId: string): 'connecting' | 'connected' | 'disconnected' | null {
    const provider = this.providers.get(documentId);
    return provider ? provider.status : null;
  }
}

// Singleton instance
export const collaborationService = new CollaborationService();