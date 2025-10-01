# Lexa - Legal Document Management Platform

A modern, full-stack legal document management and collaboration platform built with Astro, React, and TypeScript. Lexa provides legal professionals with a comprehensive suite of tools for drafting, reviewing, and managing legal documents with real-time collaboration, AI assistance, and advanced document workflow capabilities.

## Features

### Document Editor
- **Real-time Collaboration**: Multi-user editing with live cursors and presence indicators powered by Yjs and Hocuspocus
- **Advanced Text Editing**: Professional rich text editor with full formatting capabilities
- **Smart Pagination**: Custom pagination system for professional document layout
- **Google Docs-style Comments**: Thread-based commenting system with replies, resolution, and real-time synchronization
- **Document Signing**: Built-in signature capture and management
- **AI-Powered Chat**: Context-aware AI assistant for document drafting and analysis
- **Print & Export**: Professional document printing and export functionality
- **Custom Typography**: Multiple font families, sizes, and text styling options
- **Table Support**: Advanced table creation and editing
- **Page Setup**: Customizable page margins, orientation, and formatting

### Document Management
- **Vault Organization**: Hierarchical folder structure for document organization
- **Document Sharing**: Granular permission controls and secure document sharing
- **Document Templates**: Pre-built legal document templates
- **Status Tracking**: Comprehensive document workflow and status management
- **Search & Filter**: Fast document discovery with Fuse.js fuzzy search
- **Analytics**: Document insights and activity tracking

### Collaboration
- **Live Presence**: See who's viewing and editing in real-time
- **Collaborative Cursors**: Custom caret implementation showing collaborator positions
- **Real-time Sync**: CloudStore-powered real-time database synchronization
- **Comment Threads**: Inline commenting with author attribution and timestamps
- **Share Management**: Fine-grained access control for collaborators

### AI Integration
- **Document Analysis**: AI-powered document review and insights
- **Smart Suggestions**: Context-aware content recommendations
- **Chat Interface**: Natural language interaction for document tasks
- **Analysis History**: Track and review previous AI analyses

## Tech Stack

### Frontend
- **Framework**: Astro 5.13+ (SSR mode)
- **UI Library**: React 19 with TypeScript
- **Styling**: Tailwind CSS v4 with custom design system
- **Components**: Radix UI primitives with custom shadcn/ui components
- **State Management**: Nanostores for reactive, shared state
- **Icons**: Lucide React and React Icons

### Editor
- **Core**: Professional document editor with extensible architecture
- **Extensions**:
  - Custom pagination extension
  - Enhanced collaboration caret system
  - Rich text formatting (color, underline, placeholder support)
- **Real-time Sync**: Yjs with Y-WebSocket protocol
- **Collaboration**: Hocuspocus Provider for multi-user coordination

### Backend & Database
- **Real-time Database**: CloudStore for document and comment synchronization
- **Storage**: IndexedDB via idb-keyval for offline support

### AI & Analysis
- **AI SDK**: Vercel AI SDK for streaming and function calling
- **Code Highlighting**: Shiki with custom transformers
- **Markdown**: React Markdown with math support (KaTeX, remark-math)

### Development Tools
- **Language**: TypeScript 5.9+
- **Build Tool**: Vite via Astro
- **Testing**: Vitest with React Testing Library and coverage reports
- **Package Manager**: Bun (npm compatible)
- **Deployment**: Vercel and Google Cloud Platform support

## Project Structure

```
lexa-ui/
├── web/                              # Main application
│   ├── src/
│   │   ├── components/              # React components
│   │   │   ├── ai/                 # AI chat and analysis components
│   │   │   ├── auth/               # Authentication UI
│   │   │   ├── common/             # Shared components
│   │   │   ├── create/             # Document creation flow
│   │   │   ├── editor/             # Document editor
│   │   │   │   ├── comments/       # Commenting system
│   │   │   │   └── extensions/     # Editor extensions
│   │   │   ├── home/               # Dashboard and document list
│   │   │   ├── landing/            # Landing page components
│   │   │   ├── settings/           # User settings
│   │   │   ├── shared/             # Shared document views
│   │   │   └── ui/                 # Radix UI components (shadcn/ui)
│   │   ├── data/                   # Static data and fixtures
│   │   ├── dev/                    # Development utilities
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── layouts/                # Astro layout components
│   │   ├── lib/                    # Utility functions
│   │   ├── pages/                  # Astro pages (file-based routing)
│   │   │   ├── auth/               # Authentication pages
│   │   │   ├── chat/               # AI chat interface
│   │   │   ├── document/           # Document editor routes
│   │   │   ├── folder/             # Folder management
│   │   │   └── sign/               # Document signing
│   │   ├── services/               # API and external services
│   │   ├── shared-types/           # TypeScript type definitions
│   │   ├── state/                  # Nanostores state management
│   │   ├── styles/                 # Global styles and Tailwind
│   │   ├── utils/                  # Helper utilities
│   │   └── middleware.ts           # Astro middleware
│   ├── public/                     # Static assets
│   ├── astro.config.mjs           # Astro configuration
│   ├── package.json
│   └── tsconfig.json
├── packages/                        # Custom editor extensions
│   ├── collaboration-caret-plus/        # Enhanced collaboration caret
│   └── pagination-plus/                 # Document pagination system
├── @shared-types/                  # Shared TypeScript types
├── documentation/                  # Project documentation
└── landing/                        # Marketing landing page
```

## Getting Started

### Prerequisites

- Node.js 18 or higher
- Bun (recommended) or npm/yarn/pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lexa-ui/web
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Configure the following environment variables:
   - CloudStore configuration
   - Authentication credentials
   - AI service API keys
   - WebSocket collaboration server URL

4. **Build custom editor extensions**
   ```bash
   bun run build:caret
   bun run build:pagination
   ```

5. **Start the development server**
   ```bash
   bun run dev
   ```

6. **Access the application**

   Open your browser and navigate to `http://localhost:4321`

## Architecture

### Real-time Collaboration

Lexa implements a sophisticated real-time collaboration system:

1. **Document Sync**: Yjs CRDT ensures conflict-free collaborative editing
2. **WebSocket Protocol**: Y-WebSocket for bidirectional communication
3. **Provider**: Hocuspocus Provider manages connection and awareness
4. **Custom Extensions**: Enhanced caret tracking and pagination

### State Management

The application uses Nanostores for predictable state management:

- **Document Store**: Manages current document state and metadata
- **User Store**: Handles authentication and user preferences
- **UI Store**: Controls sidebar, dialogs, and global UI state
- **Comments Store**: Real-time comment synchronization

### Database Architecture

**CloudStore** provides the real-time database layer:
- Document metadata and ownership
- Comment threads with replies
- User profiles and permissions
- Share settings and access control

**IndexedDB** provides offline support:
- Draft documents
- Cached user data
- Offline-first capabilities

## Development

### Available Scripts

```bash
# Development
bun run dev                    # Start development server with hot reload

# Building
bun run build:caret           # Build custom caret extension
bun run build:pagination      # Build custom pagination extension
bun run build:extension-pagination # Build extension pagination
bun run build                 # Full production build (builds all packages)

# Preview & Testing
bun run preview               # Preview production build
bun run test                  # Run tests in watch mode
bun run test:run              # Run tests once
bun run test:coverage         # Generate coverage report
bun run test:e2e              # Run end-to-end tests
bun run test:feature-flags    # Test feature flags
```

## Pages & Routes

- `/` - Landing page with feature showcase
- `/home` - Dashboard with document overview
- `/auth/login` - User authentication
- `/chat` - AI chat interface
- `/document/[id]` - Document editor with real-time collaboration
- `/shared` - Shared documents view
- `/folder/[id]` - Folder-specific document view
- `/sign` - Document signing interface
- `/vault` - Document vault and organization

## Testing

Lexa uses Vitest with React Testing Library for comprehensive testing:

```bash
# Run all tests
bun run test:run

# Watch mode for development
bun run test

# Generate coverage report
bun run test:coverage

# Run E2E tests
bun run test:e2e

# Test feature flags
bun run test:feature-flags
```

### Test Coverage

The test suite includes:
- Component unit tests
- Integration tests for collaboration features
- E2E tests for critical user flows
- Feature flag testing

## Deployment

### Build for Production

```bash
bun run build
```

This will:
1. Build custom editor extensions
2. Install all dependencies
3. Run Astro production build
4. Output to `dist/` directory

### Deployment Platforms

The project supports multiple deployment targets:

**Vercel** (Recommended)
- Automatic adapter detection via `VERCEL_ENV`
- Zero-config deployment
- Edge function support

**Google Cloud Platform**
- Node.js standalone mode
- Cloud Run compatible
- Docker support included

**Manual Deployment**
- Build outputs static assets to `dist/`
- Compatible with any Node.js hosting

### Docker

```bash
docker-compose up --build
```

The included `Dockerfile` and `docker-compose.yml` provide containerized deployment.

## Key Features in Detail

### Commenting System

Google Docs-style commenting with:
- Text selection and highlight
- Thread-based discussions
- Reply support
- Edit and delete permissions
- Resolve/unresolve functionality
- Real-time synchronization via CloudStore
- Author attribution and timestamps

See `web/COMMENTS_IMPLEMENTATION.md` for technical details.

### Custom Editor Extensions

**Pagination System**
- Automatic page breaks
- Customizable page dimensions
- Print-ready layout
- Page number tracking

**Enhanced Collaboration**
- Real-time user presence
- Custom caret styling
- Collaborative cursor positions
- User name labels and indicators

### AI Chat Integration

- Context-aware document analysis
- Streaming responses
- Markdown rendering with syntax highlighting
- Math equation support (KaTeX)
- Code highlighting (Shiki)
- Analysis history tracking

## Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow existing component patterns
- Prefer Nanostores over prop drilling
- Use Tailwind CSS v4 utility classes
- Leverage Radix UI primitives via shadcn/ui

### Component Architecture

- Reuse existing components instead of creating new ones
- Integrate small one-off components directly in files
- Use Nanostores for shared state across components
- Avoid deep prop drilling

### Adding New Features

1. Check existing components and utilities
2. Update shared types in `src/shared-types/`
3. Create/update Nanostores for state management
4. Add tests for new functionality
5. Update relevant documentation

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Make your changes following the development guidelines
4. Add tests for new functionality
5. Run tests and ensure they pass
6. Commit your changes with clear commit messages
7. Push to your fork
8. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Open an issue in the repository
- Check the documentation in `documentation/`
- Review the implementation guides (e.g., `COMMENTS_IMPLEMENTATION.md`)

---

Lexa - Modern legal document management with real-time collaboration and AI assistance.