<div align="center">
  <img src=".github/img/technosite.png" alt="TechnoSite Logo" width="600">
</div>

A generic, production-ready template for building content-driven websites with [Astro](https://astro.build) and [Directus](https://directus.io) CMS. Perfect for documentation sites, blogs, portfolios, or any content-focused website.

## 🚀 Quick Start

**Prerequisites**:

| Requirement | Version | Description               |
| ----------- | ------- | ------------------------- |
| Node.js     | 18+     | JavaScript runtime        |
| Yarn        | Latest  | Package manager           |
| Docker      | Latest  | Containerization platform |

```bash
# 1. Install dependencies
yarn install

# 2. Generate environment file
yarn env:init

# 3. Start all services (Postgres + Directus + Astro)
yarn start

# 4. Setup Directus schema (in new terminal)
yarn setup
```

**Access**:
- 🌐 Site: http://localhost:4321
- 🎨 Directus CMS: http://localhost:8055
- 🔐 Login: `admin@example.com` / `admin123`

**Stop services**: `yarn stop`

---

## 📊 Architecture Overview

```mermaid
graph TB
    subgraph "Development Environment"
        A[👤 Developer] -->|yarn start| B[🐳 Docker Compose]
        B --> C[🗄️ PostgreSQL]
        B --> D[🎨 Directus CMS]
        B --> E[⚡ Astro Dev Server]
    end
    
    subgraph "Content Flow"
        A -->|Create Content| D
        D -->|Store| C
        E -->|Fetch via SDK| D
        E -->|Render| F[🌐 Static HTML]
    end
    
    subgraph "Build Process"
        E -->|Build| G[📦 Static Site]
        G -->|Deploy| H[🚀 Production]
    end
    
    style A fill:#e1f5ff
    style D fill:#6644ff,color:#fff
    style E fill:#ff6b35,color:#fff
    style C fill:#336791,color:#fff
```

> **Note**: The diagram above shows how content flows from Directus CMS through Astro to generate static HTML. View in GitHub or any Markdown viewer that supports Mermaid diagrams.

## 🎯 What This Template Provides

This template gives you a **complete, production-ready foundation** for building content-driven websites:

- ✅ **Content Management**: Directus CMS for managing all content through a beautiful admin interface
- ✅ **Static Site Generation**: Astro builds fast, optimized static sites
- ✅ **Type Safety**: Full TypeScript support with Directus SDK integration
- ✅ **Developer Experience**: Hot reloading, Docker-based development environment
- ✅ **Production Ready**: Deployment configurations for both development and production

**Current Features**:
- 📝 Chapter-based content system (easily extensible)
- 🔍 Built-in search with Pagefind
- 📱 Responsive design with mobile-first approach
- 🎨 Clean, minimal UI
- 🐳 Docker-based local development

**Planned Features** (see [PLAN.md](./PLAN.md)):
- 🎯 Dynamic content types (add blog posts, products, etc. without code changes)
- 🌍 Full i18n support (multi-language sites)
- 🌙 Dark mode with system preference detection
- 🔤 Font selection via Directus CMS

## 📦 Tech Stack & Versions

| Technology                                            | Version     | Purpose                     |
| ----------------------------------------------------- | ----------- | --------------------------- |
| [Astro](https://astro.build)                          | `^5.16.0`   | Static site generator       |
| [Directus](https://directus.io)                       | Latest      | Headless CMS                |
| [@directus/sdk](https://docs.directus.io/guides/sdk/) | `^20.2.0`   | TypeScript SDK for Directus |
| PostgreSQL                                            | `18-alpine` | Database                    |
| [Pagefind](https://pagefind.app)                      | `^1.4.0`    | Client-side search          |
| TypeScript                                            | `^5.9.3`    | Type safety                 |
| Yarn                                                  | `4.11.0`    | Package manager             |

## 📁 Project Structure

```
technosite/
├── src/
│   ├── pages/          # Astro pages (routes)
│   ├── components/     # Reusable UI components
│   ├── layouts/        # Page layouts
│   ├── lib/            # Utilities (Directus client, etc.)
│   └── styles/         # Global styles
├── public/             # Static assets (favicons, fonts, etc.)
├── scripts/            # Build & setup scripts
├── deploy/             # Docker deployment configs
└── docker-compose.yml  # Local development services
```

## 🔧 Key Commands

| Command         | Description                                               |
| --------------- | --------------------------------------------------------- |
| `yarn start`    | Start all services (Postgres + Directus + Astro)          |
| `yarn stop`     | Stop all services                                         |
| `yarn dev`      | Start only Astro dev server (if services already running) |
| `yarn setup`    | Initialize Directus schema                                |
| `yarn build`    | Build static site                                         |
| `yarn env:init` | Generate `.env` file                                      |

See `package.json` for all available scripts.

## 📚 Documentation

- **[PLAN.md](./PLAN.md)** - Detailed implementation plan for future features (i18n, dark mode, content types, etc.)
- **[deploy/README.md](./deploy/README.md)** - Deployment guide for development and production
- **[public/README.md](./public/README.md)** - Guide for replacing placeholder assets

### External Documentation

- [Astro Documentation](https://docs.astro.build)
- [Directus Documentation](https://docs.directus.io)
- [Directus SDK Reference](https://docs.directus.io/guides/sdk/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)

## 🎨 Customization

### Replace Placeholder Content

1. **Site Metadata**: Update defaults in `src/layouts/BaseLayout.astro` and `src/pages/index.astro`
2. **Assets**: Replace files in `public/` (see [public/README.md](./public/README.md))
3. **Environment Variables**: Set `PUBLIC_SITE_NAME`, `PUBLIC_SITE_DESCRIPTION`, etc. in `.env`

### Add Content

1. Login to Directus at http://localhost:8055
2. Navigate to **Content → Chapters**
3. Create your first chapter
4. It appears automatically at `http://localhost:4321/chapters/[slug]`

## 🚧 Roadmap

See **[PLAN.md](./PLAN.md)** for detailed implementation plans:

- **Phase 1**: Dynamic content types system
- **Phase 2**: Comprehensive i18n support
- **Phase 3 + 4**: Dark mode + generic UI
- **Phase 5**: Font selection via Directus

## 🤝 Contributing

This is a template repository. Fork it, customize it, and make it your own!

## 📄 License

[Add your license here]

---

**Need help?** Check [PLAN.md](./PLAN.md) for detailed feature implementation guides or open an issue.
