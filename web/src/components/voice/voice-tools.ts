import type { ToolConfig } from '@upliftai/assistants-react';
import { nanoid } from 'nanoid';
import cloudStore from '@/lib/cloudstore';
import type { Document } from '@shared-types';
import { toast } from 'sonner';

// FIR (First Information Report) template content
const getFIRTemplate = () => ({
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 1 },
      content: [{ type: 'text', text: 'FIRST INFORMATION REPORT (FIR)' }]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Police Station Information' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Police Station: ' },
        { type: 'text', text: '[To be filled]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'District: ' },
        { type: 'text', text: '[To be filled]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'FIR No.: ' },
        { type: 'text', text: '[To be assigned]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Date & Time of Report: ' },
        { type: 'text', text: new Date().toLocaleString() }
      ]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Complainant Information' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Name: ' },
        { type: 'text', text: '[Complainant Name]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: "Father's/Husband's Name: " },
        { type: 'text', text: '[Name]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'CNIC: ' },
        { type: 'text', text: '[XXXXX-XXXXXXX-X]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Address: ' },
        { type: 'text', text: '[Complete Address]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Contact Number: ' },
        { type: 'text', text: '[Phone Number]' }
      ]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Incident Details' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Date & Time of Incident: ' },
        { type: 'text', text: '[Date and Time]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Place of Occurrence: ' },
        { type: 'text', text: '[Location]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Type of Offence: ' },
        { type: 'text', text: '[Offence Type]' }
      ]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Details of Accused' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Name (if known): ' },
        { type: 'text', text: '[Accused Name]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: "Father's Name: " },
        { type: 'text', text: '[Name]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Address: ' },
        { type: 'text', text: '[Address if known]' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Description: ' },
        { type: 'text', text: '[Physical description]' }
      ]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Statement of Complaint' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: '[Detailed narration of the incident, circumstances, and facts]' }
      ]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Sections of Law Applicable' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: '[Pakistan Penal Code sections, if applicable]' }
      ]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Action Taken' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: '[Action taken by the police]' }
      ]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Signature of Complainant: ' },
        { type: 'text', text: '_________________' }
      ]
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '' }]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Signature of Recording Officer: ' },
        { type: 'text', text: '_________________' }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Name & Designation: ' },
        { type: 'text', text: '[Officer Name and Rank]' }
      ]
    }
  ]
});

export const voiceTools: ToolConfig[] = [
  {
    name: 'create_fir_document',
    description: 'Creates a new FIR (First Information Report) document in the user\'s vault. Use this when the user asks to create a police report, FIR, or first information report.',
    parameters: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Title for the FIR document (e.g., "FIR - Theft Case" or "FIR - Assault Report")',
        },
        complainantName: {
          type: 'string',
          description: 'Name of the complainant (optional)',
        },
        incidentType: {
          type: 'string',
          description: 'Type of incident/offence (optional, e.g., "Theft", "Assault", "Property Dispute")',
        },
      },
      required: ['title'],
    },
    timeout: 15,
    handler: async (data) => {
      console.log('🎤 Voice Tool Called: create_fir_document');
      console.log('📦 Tool Data:', data);

      try {
        const payload = JSON.parse(data.payload);
        console.log('📄 Parsed Payload:', payload);
        const { title, complainantName, incidentType } = payload.arguments.raw_arguments;
        console.log('✅ Arguments:', { title, complainantName, incidentType });

        // Get user info from auth state
        const authData = localStorage.getItem('lexa_user_data');
        if (!authData) {
          throw new Error('User not authenticated');
        }

        const user = JSON.parse(authData);
        if (!user || !user.id) {
          throw new Error('User information not available');
        }

        // Generate document ID
        const docId = nanoid();

        // Get FIR template
        const firContent = getFIRTemplate();

        // Customize template with provided information if available
        if (complainantName || incidentType) {
          const content = firContent.content;
          // Update complainant name if provided
          if (complainantName) {
            const nameIndex = content.findIndex(
              (node: any) =>
                node.type === 'paragraph' &&
                node.content?.[0]?.text?.includes('Complainant Name')
            );
            if (nameIndex !== -1) {
              content[nameIndex] = {
                type: 'paragraph',
                content: [
                  { type: 'text', marks: [{ type: 'bold' }], text: 'Name: ' },
                  { type: 'text', text: complainantName }
                ]
              };
            }
          }

          // Update incident type if provided
          if (incidentType) {
            const typeIndex = content.findIndex(
              (node: any) =>
                node.type === 'paragraph' &&
                node.content?.[0]?.text?.includes('Type of Offence')
            );
            if (typeIndex !== -1) {
              content[typeIndex] = {
                type: 'paragraph',
                content: [
                  { type: 'text', marks: [{ type: 'bold' }], text: 'Type of Offence: ' },
                  { type: 'text', text: incidentType }
                ]
              };
            }
          }
        }

        // Create document object
        const defaultPageSettings = {
          pageSize: 'Letter' as const,
          orientation: 'portrait' as const,
          marginTop: 72,
          marginBottom: 72,
          marginLeft: 72,
          marginRight: 72,
        };

        const newDocument: Document = {
          _id: docId,
          title: title || 'FIR - First Information Report',
          pages: [{
            id: nanoid(),
            content: firContent,
            format: 'Letter',
            pageNumber: 1,
          }],
          currentPage: 1,
          wordCount: 0,
          owner: user.id,
          sharing: {
            isShared: false,
            sharedWith: [],
          },
          permissions: {
            canRead: true,
            canWrite: true,
            canDelete: true,
            canShare: true,
          },
          location: 'root',
          parents: ['root'],
          tags: ['FIR', 'Legal', 'Police Report'],
          meta: {
            type: {
              mime: 'application/json',
              extension: 'json',
            },
            size: 0,
          },
          pageSettings: defaultPageSettings,
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSaved: new Date(),
        };

        // Insert into CloudStore
        console.log('📊 Checking CloudStore availability...');
        if (!cloudStore) {
          console.error('❌ CloudStore not available');
          throw new Error('CloudStore not available');
        }

        console.log('✅ CloudStore available, accessing documents collection...');
        const documentsCollection = cloudStore.collection('documents');

        console.log('💾 Inserting document into CloudStore...');
        await documentsCollection.insert(newDocument);
        console.log('✅ Document inserted successfully!');

        // Show custom toast with action button
        console.log('🔔 Showing toast notification...');
        toast.success('FIR Document Created', {
          description: `"${title}" has been created in your vault`,
          action: {
            label: 'Open Document',
            onClick: () => {
              console.log('📄 Opening document:', docId);
              window.location.href = `/document/${docId}`;
            },
          },
          duration: 8000,
          style: {
            zIndex: 10000, // Ensure it appears above voice modal (z-index: 51)
          },
        });
        console.log('✅ Toast notification shown');

        return JSON.stringify({
          result: {
            success: true,
            documentId: docId,
            title: title
          },
          presentationInstructions: `I've created a new FIR document titled "${title}" in your vault. You can open it to fill in the details.`,
        });

      } catch (error) {
        console.error('❌ Failed to create FIR document:', error);
        console.error('Error details:', {
          name: error instanceof Error ? error.name : 'Unknown',
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined
        });

        toast.error('Failed to create document', {
          description: error instanceof Error ? error.message : 'An unknown error occurred',
          style: {
            zIndex: 10000,
          },
        });

        return JSON.stringify({
          result: {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          },
          presentationInstructions: 'I encountered an error while creating the FIR document. Please try again.',
        });
      }
    },
  },
];
