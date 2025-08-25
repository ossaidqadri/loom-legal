# Lexa Web Application

A modern legal document collaboration platform built with Astro, React, and TypeScript. Lexa enables legal professionals to draft, review, and sign documents with real-time collaboration capabilities.

## Overview

Lexa is a comprehensive legal document management system designed for law firms and legal departments. The platform provides real-time collaborative editing, secure e-signature workflows, and comprehensive document organization tools.

## Tech Stack

### Core Framework
- **Astro 5.x** - Static site generator with React components
- **React 19** - Component library with TypeScript
- **TypeScript** - Type-safe development environment

### UI & Styling
- **Tailwind CSS 4.x** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Lucide React** - Icon library
- **Framer Motion** - Animation library

### Editor & Collaboration
- **TipTap** - Rich text editor framework
- **YJS** - Real-time collaboration engine
- **Hocuspocus** - WebSocket collaboration provider

### State Management
- **Nanostores** - Lightweight state management
- **React hooks** - Local component state

### Development Tools
- **Bun** - Package manager and runtime
- **Vite** - Build tool and dev server

## Project Structure

```
web/
├── src/
│   ├── components/
│   │   ├── auth/           # Authentication components
│   │   ├── editor/         # Document editor components
│   │   ├── home/           # Dashboard and navigation
│   │   ├── settings/       # User preferences
│   │   └── ui/             # Reusable UI components
│   ├── data/               # Mock data and fixtures
│   ├── hooks/              # Custom React hooks
│   ├── layouts/            # Astro layout components
│   ├── lib/                # Utility functions
│   ├── pages/              # Astro pages and routing
│   ├── state/              # Global state stores
│   ├── styles/             # CSS and Tailwind configuration
│   └── types/              # TypeScript definitions
├── public/                 # Static assets
└── package.json
```

## Installation

### Prerequisites
- Node.js 18+ or Bun 1.x
- Git

### Setup
```bash
# Clone the repository
git clone <repository-url>
cd lexa/web

# Install dependencies
bun install

# Start development server
bun dev

# Build for production
bun run build
```

The development server will be available at `http://localhost:4321`.

## Key Features

### Document Editor
- Real-time collaborative editing with live cursors
- Rich text formatting with legal document templates
- Multi-page document structure with pagination
- Comment and suggestion system
- Auto-save functionality

### Document Management
- Comprehensive document dashboard
- Folder-based organization system
- Document status tracking (draft, review, signed)
- Advanced search and filtering
- Template library

### Authentication & Security
- Secure user authentication system
- Role-based access control
- Session management
- Data encryption and GDPR compliance

### E-Signature Workflow
- Legally compliant electronic signatures
- Audit trail and document tracking
- Multi-party signature workflows
- Document versioning

## Development

### Available Scripts
```bash
bun dev              # Start development server
bun build            # Build for production
bun preview          # Preview production build
bun run build:caret  # Build collaboration caret package
bun run build:pagination # Build pagination package
```

### State Management
The application uses Nanostores for global state management:

```typescript
// Example: Document state
import { map } from 'nanostores'

export const documentState = map({
  currentDocument: null,
  isEditing: false,
  collaborators: [],
  lastSaved: null
})
```

### Component Architecture
Components follow a modular structure with clear separation of concerns:
- UI components in `src/components/ui/` (shadcn/ui style)
- Feature-specific components in dedicated directories
- Shared hooks in `src/hooks/`
- Type definitions in `src/types/`

### Styling Guidelines
- Use Tailwind utility classes for styling
- Follow the established design system
- Maintain responsive design principles
- Use Radix UI primitives for accessibility

## Configuration

### Environment Variables
Create a `.env` file in the project root:
```env
PUBLIC_APP_URL=http://localhost:4321
PUBLIC_COLLABORATION_URL=ws://localhost:1234
```

### Build Configuration
The project uses Astro with Vercel adapter for deployment. Configuration is in `astro.config.mjs`.

## Deployment

### Production Build
```bash
bun run build
```

### Deployment Targets
- Vercel (recommended)
- Netlify
- Any static hosting service supporting Node.js

## API Integration

The frontend is designed to work with a separate backend service for:
- User authentication
- Document persistence
- Collaboration sync
- E-signature processing

## Contributing

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Maintain responsive design
- Follow semantic commit conventions
- Update documentation for new features

### Pull Request Process
1. Fork the repository
2. Create a feature branch
3. Make changes with appropriate tests
4. Update documentation if needed
5. Submit pull request with clear description

## License

This project is licensed under the MIT License. See the LICENSE file for details.

## Support

For technical support and questions:
- Create an issue in the repository
- Check existing documentation
- Contact the development team