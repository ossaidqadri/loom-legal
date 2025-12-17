# Lexa UI - Landing Page

Welcome to the landing page for Lexa - Your AI Chief Legal Officer. This project showcases the lexa-ui component library using Astro, TailwindCSS v4, and the Starwind component system.

## 🚀 Project Overview

Lexa is the first self-aware AI-legal agent designed to revolutionize legal services. This landing page demonstrates the lexa-ui design system and provides information about our AI-powered legal solutions.

### Key Features
- Modern, responsive design using Astro framework
- Component-driven architecture with Starwind UI components
- Dark/light mode support
- Performance optimized for fast loading
- Accessible and SEO-friendly

## 🛠️ Tech Stack

- **Framework**: [Astro](https://astro.build/) 5.16.3
- **Styling**: TailwindCSS v4 with `@tailwindcss/vite` plugin
- **Component System**: [Starwind Components](https://starwind.dev/)
- **Package Manager**: Bun
- **Icons**: Tabler Icons v3 and Lucide icons
- **Utilities**: tailwind-merge, tailwind-variants, tw-animate-css
- **Animations**: Custom CSS animations via tw-animate-css

## 📁 Project Structure

```
/
├── public/                 # Static assets
├── src/
│   ├── components/         # Starwind and custom components
│   │   └── sections/       # Page sections (Header, Hero, etc.)
│   ├── pages/
│   │   └── index.astro     # Main landing page
│   └── styles/
│       └── starwind.css    # Tailwind and custom styles
├── astro.config.mjs        # Astro configuration
├── starwind.config.json    # Starwind component configuration
├── tailwind.config.mjs     # Tailwind CSS configuration
└── package.json            # Project dependencies
```

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) runtime installed (v1.0 or higher)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd lexa-ui-landing
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Start the development server:
   ```bash
   bun dev
   ```

4. Open your browser to [http://localhost:4321](http://localhost:4321)

### Available Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `bun install`             | Install project dependencies                     |
| `bun dev`                 | Start development server on `localhost:4321`     |
| `bun build`               | Build production site to `./dist/`               |
| `bun preview`             | Preview production build locally                 |
| `bun astro ...`           | Run Astro CLI commands                           |

## 🎨 Design System

This project uses the Starwind component system with the following customizations:

- **Base Color**: Neutral
- **CSS Variables**: Enabled for dynamic theming
- **Custom Animations**: Available through tw-animate-css
- **Font**: GT America (custom font loaded from local assets)

### Component Catalog

The project implements various Starwind components including:
- Buttons, Cards, Dialogs, Accordions
- Forms (Inputs, Textareas, Selects, Checkboxes, etc.)
- Navigation (Breadcrumbs, Pagination, Tabs)
- Data Display (Tables, Badges, Avatars)
- And more...

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

### Development Guidelines

- Follow existing code style and patterns
- Use Starwind components when available before creating new ones
- Ensure components are responsive and accessible
- Test changes across different browsers and devices

## 🏗️ Building for Production

To build the project for production:

```bash
bun build
```

The output will be generated in the `./dist/` directory and is ready for deployment to any static hosting service.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support or questions about this project:

- Check the [Issues](https://github.com/[username]/lexa-ui-landing/issues) section
- Join our community discussions
- Visit our [official website](https://app.lexa.lawyer) for more information
