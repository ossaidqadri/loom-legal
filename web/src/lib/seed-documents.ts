import cloudStore from './cloudstore';
import { v4 } from 'uuid';

export const seedDocuments = async () => {
  try {
    const sampleDocuments = [
      {
        id: v4(),
        name: "Project Proposal.pdf",
        ownerId: "123",
        itemType: "file" as const,
        tags: ["proposal", "project", "important"],
        sharing: {
          isShared: false
        },
        meta: {
          type: {
            mime: "application/pdf",
            extension: "pdf"
          }
        },
        timestamp: {
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
          updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()  // 1 day ago
        },
        category: "Document"
      },
      {
        id: v4(),
        name: "Team Meeting Notes",
        ownerId: "123",
        itemType: "file" as const,
        tags: ["meeting", "notes", "team"],
        sharing: {
          isShared: true,
          sharedWith: [
            { id: "team-members", access: "editor" as const }
          ]
        },
        meta: {
          type: {
            mime: "text/plain",
            extension: "txt"
          }
        },
        timestamp: {
          createdAt: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
          updatedAt: new Date(Date.now() - 3600000 * 2).toISOString()   // 2 hours ago
        },
        category: "Document"
      },
      {
        id: v4(),
        name: "Resources Folder",
        ownerId: "123",
        itemType: "folder" as const,
        tags: ["resources", "shared"],
        sharing: {
          isShared: true,
          sharedWith: [
            { id: "all-users", access: "viewer" as const }
          ]
        },
        meta: {
          fileCount: 15,
          color: "#3b82f6",
          icon: "folder"
        },
        timestamp: {
          createdAt: new Date(Date.now() - 86400000 * 7).toISOString(), // 1 week ago
          updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()  // 1 day ago
        },
        category: "Shared"
      },
      {
        id: v4(),
        name: "Budget Analysis.xlsx",
        ownerId: "123",
        itemType: "file" as const,
        tags: ["budget", "finance", "analysis"],
        sharing: {
          isShared: false
        },
        meta: {
          type: {
            mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            extension: "xlsx"
          }
        },
        timestamp: {
          createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago
          updatedAt: new Date(Date.now() - 3600000 * 6).toISOString()   // 6 hours ago
        },
        category: "Document"
      }
    ];

    // Insert sample documents
    for (const doc of sampleDocuments) {
      await cloudStore.collection("documents").insert(doc);
    }

    console.log('Sample documents seeded successfully!');
    return true;
  } catch (error) {
    console.error('Error seeding documents:', error);
    return false;
  }
};