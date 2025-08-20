# Lexa - Legal Document Management Platform

A modern, full-stack legal document management and collaboration platform built with Astro, React, and TypeScript. Designed specifically for legal professionals to draft, review, and manage documents with real-time collaboration capabilities.

## 🌟 Features

- **Real-time Document Editor**: Multi-page document editing with live collaboration
- **Dashboard Management**: Comprehensive document organization and status tracking
- **Authentication System**: Secure login and user management
- **Document Templates**: Pre-built legal document templates
- **Responsive Design**: Works seamlessly across desktop and mobile devices
- **Type-safe Development**: Full TypeScript implementation
- **Modern UI Components**: Built with shadcn/ui and Tailwind CSS

## 🚀 Tech Stack

### Frontend
- **Framework**: [Astro](https://astro.build/) - Modern web framework for fast, content-focused websites
- **UI Library**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Components**: shadcn/ui component library
- **State Management**: Nanostores for reactive state
- **Icons**: Tabler Icons and Lucide React

### Editor
- **Rich Text Editor**: Yoopta Editor for professional document editing
- **Document Structure**: Multi-page layout with pagination
- **Real-time Features**: Live collaboration capabilities

### Development Tools
- **Language**: TypeScript
- **Build Tool**: Vite (via Astro)
- **Linting**: ESLint
- **Package Manager**: npm/yarn/pnpm

## 📁 Project Structure

```
web/
├── src/
│   ├── components/          # React components
│   │   ├── auth/           # Authentication components
│   │   ├── chat/           # Chat interface components
│   │   ├── create/         # Document creation components
│   │   ├── dashboard/      # Dashboard UI components
│   │   ├── editor/         # Document editor components
│   │   ├── typography/     # Typography components
│   │   └── ui/            # Reusable UI components (shadcn/ui)
│   ├── data/              # Mock data and JSON files
│   ├── debugging/         # Development debugging tools
│   ├── hooks/             # Custom React hooks
│   ├── layouts/           # Astro layout components
│   ├── lib/               # Utility functions
│   ├── pages/             # Astro pages (routing)
│   ├── state/             # Global state management
│   ├── styles/            # Global CSS and Tailwind config
│   └── types/             # TypeScript type definitions
├── public/                # Static assets
└── package.json
```

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lexa/web
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Configure your environment variables
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:4321`

## 📚 Core Components

### Dashboard
The main interface for document management featuring:
- Document overview and status tracking
- Quick access to recent documents
- Folder organization system
- Search functionality

### Document Editor
A sophisticated multi-page editor with:
- Real-time collaboration
- Rich text formatting
- Page-based document structure
- Auto-save functionality

### Authentication
Secure user authentication system with:
- Login/logout functionality
- User session management
- Protected routes

## 🎨 Design System

The platform uses a custom design system built on:
- **Colors**: OKLCH color space for better color consistency
- **Typography**: Responsive text scaling
- **Components**: Modular, reusable UI components
- **Layout**: Grid-based responsive layouts
- **Animations**: Smooth transitions and micro-interactions

### Color Palette
```css
/* Primary Brand Colors */
--primary: oklch(47.16% 0.073 211.70);  /* Muted Teal-Green */
--accent: oklch(0.85 0.02 155);         /* Soft Green */
--background: oklch(0.96 0.003 50);     /* Light Gray */
```

## 📱 Pages & Routes

- `/` - Landing page
- `/dashboard` - Main dashboard
- `/auth/login` - User authentication
- `/new` - Document creation
- `/document/[id]` - Document editor

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run astro        # Run Astro CLI commands
```

### State Management

The application uses Nanostores for state management:

```typescript
// Example: Document state
export const $documentStore = map<LegalDocument>({
  id: Date.now().toString(),
  title: 'Untitled Document',
  pages: [...],
  currentPage: 0,
  wordCount: 0,
  lastSaved: new Date()
})
```

### Adding New Components

1. Create component in appropriate directory under `src/components/`
2. Export from index file if needed
3. Add TypeScript types in `src/types/`
4. Update relevant state stores if needed

### Styling Guidelines

- Use Tailwind utility classes for styling
- Follow the established color system
- Maintain responsive design principles
- Use shadcn/ui components where possible

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting service.

### Deployment Platforms

The project is configured for deployment on:
- Vercel (recommended)
- Netlify
- Any static hosting service

## 🔍 Features in Detail

### Document Editor
- **Multi-page Layout**: Documents automatically paginate
- **Rich Text Editing**: Full formatting capabilities
- **Real-time Collaboration**: Multiple users can edit simultaneously
- **Auto-save**: Changes are automatically saved
- **Export Options**: Multiple export formats supported

### Dashboard
- **Document Overview**: Visual status indicators for all documents
- **Search & Filter**: Find documents quickly
- **Template Library**: Access to legal document templates
- **Recent Activity**: Track recent changes and activities

### Security
- **Authentication**: Secure user login system
- **Data Protection**: GDPR-compliant data handling
- **Secure Communication**: Encrypted data transmission

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write meaningful commit messages
- Test components thoroughly
- Maintain responsive design
- Follow the established code style

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Lexa** - Empowering legal professionals with modern document management tools.