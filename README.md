<div align="center">
  <img src=".github/img/technosite.png" alt="TechnoSite Logo" width="600">
</div>

<div align="center" style="max-width: 750px; margin: 2rem auto;">

_The static grid hums with digital ghosts. This is your neural lace: a production template weaving **[Astro](https://astro.build)** for static site generation, **[Directus](https://directus.io)** for headless content management, and **[Postgres](https://www.postgresql.org)** for relational data persistence._

_**[Astro](https://astro.build)** compiles at build time—fetching data, rendering pages, spitting out pure HTML that loads before the user blinks. No JS runtime tax. No hydration lag. Just velocity. **[Directus](https://directus.io)** serves as your content oracle: clean admin UI, REST APIs returning JSON, TypeScript SDK that makes data retrieval feel like déjà vu. **[Postgres](https://www.postgresql.org)** holds your content in stasis like the Adro Diamond entombing the memories of a fallen interstellar hive mind._

_Spin up the construct and watch three services sync: database on 5432, content matrix on 8055, render engine on 4321. Edit in the oracle, watch the wireframes reconfigure in real-time. Compile the artifact and get static HTML ready for deployment. Content breathes in the database during construction, becomes static code for shipping—dynamic when you need the ghost in the machine, static when you deploy the construct._

_Build process ephemeral, like tears in the rain._

</div>

## 🚀 Quick Start <!-- omit in toc -->

**Prerequisites**:

| Requirement | Version | Description               | Install Instructions                                                                                                                                   |
| ----------- | ------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Docker      | 29+     | Containerization platform | [Install Docker](https://docs.docker.com/get-docker/)                                                                                                  |
| Node.js     | 25+     | JavaScript runtime        | [Use nvm (recommended)](https://github.com/nvm-sh/nvm?tab=readme-ov-file#installing-and-updating) or [Install Node.js](https://nodejs.org/en/download) |
| Yarn        | 4+      | Package manager           | [Install Yarn](https://yarnpkg.com/getting-started/install)                                                                                            |

```bash
# 1. Install dependencies
yarn install

# 2. Generate environment file
yarn env:init

# 3. Start all services (Postgres + Directus + Astro)
#    The dev server runs automatically in the container - no need to run yarn dev manually
yarn start

# 4. Setup Directus schema (in new terminal)
yarn setup
```

**Access**:
- 🌐 Site: http://localhost:4321 (hot reloading enabled automatically)
- 🎨 Directus CMS: http://localhost:8055
- 🔐 Login: `admin@example.com` / `admin123`

**Stop services**: `yarn stop`

<details>
<summary>📋 <strong>First-Time Directus Setup: Project Owner Screen</strong></summary>

When you first access Directus at http://localhost:8055, you'll see a screen asking you to set a project owner. This is required for Directus BSL 1.1 license compliance.

<div align="center">
  <img src=".github/img/directus-owner.png" alt="Directus Owner Setup Screen" width="500">
</div>

**What to do:**
- **Option 1 (Recommended)**: Fill out the form:
  - Owner Email: Use your email address
  - Directus Usage: Select any option (e.g., "Personal Project")
  - Check "I accept the terms..." checkbox
  - Click "Set Owner"
  
- **Option 2**: Click "Remind Later" to proceed without setting it (you can set it later in Directus settings)

**Note**: This is a one-time setup screen. Directus is free to use for entities under $5M annual revenue. For production deployments, you should set a proper owner email.

</details>

> **💡 Note**: The Astro dev server runs automatically inside the Docker container when you run `yarn start`. You don't need to run `yarn dev` manually - the container handles it internally.

<br/>

# Table of Contents <!-- omit in toc -->

- [📊 Architecture Overview](#-architecture-overview)
- [🎯 What This Template Provides](#-what-this-template-provides)
- [📦 Tech Stack \& Versions](#-tech-stack--versions)
- [📁 Project Structure](#-project-structure)
  - [Separation of Concerns](#separation-of-concerns)
- [🔧 Key Commands](#-key-commands)
- [📚 Documentation](#-documentation)
  - [External Documentation](#external-documentation)
- [🎨 Customization](#-customization)
  - [Add New Content Types](#add-new-content-types)
  - [CSS Customization](#css-customization)
  - [Replace Placeholder Content](#replace-placeholder-content)
  - [Add Content](#add-content)
  - [Component Development](#component-development)
  - [Docker Development](#docker-development)
- [🚧 Implementation Plan](#-implementation-plan)
  - [📋 Implementation Guidelines](#-implementation-guidelines)
  - [📑 Implementation Phases](#-implementation-phases)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

## 📊 Architecture Overview

```mermaid
flowchart TB
    A[👤 Developer] -.->|yarn start| B[🐳 Docker Services]
    B -.-> C[🗄️ PostgreSQL]
    B -.-> D[🎨 Directus CMS]
    B -.-> E[⚡ Astro Dev]
    
    A -->|Create content| D
    D <-->|Data| C
    E <-->|Fetch content| D
    E -.->|Generate| F[🌐 Static HTML]
    F -.->|Deploy| G[🚀 Production]
    
    style A fill:#e1f5ff,color:#000
    style B fill:#1d63ed,color:#fff
    style C fill:#336791,color:#fff
    style D fill:#6644ff,color:#fff
    style E fill:#ff6b35,color:#fff
    style F fill:#10b981,color:#fff
    style G fill:#ec4899,color:#fff
```

**How It Works:**

1. **Development** 🛠️ - Run `yarn start` to spin up PostgreSQL, Directus, and Astro in Docker
2. **Content Creation** 📝 - Use Directus CMS (localhost:8055) to manage content via a beautiful admin UI
3. **Data Storage** 💾 - Content is stored in PostgreSQL with full relational capabilities
4. **Build Process** 🏗️ - Astro fetches content via Directus SDK and generates static HTML at build time
5. **Search Indexing** 🔍 - Pagefind automatically indexes your content for client-side search
6. **Deployment** 🚀 - Deploy static files to any CDN or static host (Netlify, Vercel, Cloudflare Pages)

> **💡 Key Benefit**: Content is dynamic during development (hot reload) but becomes static HTML in production (blazing fast, secure, scalable).

> **Note**: The diagram above shows how content flows from Directus CMS through Astro to generate static HTML. View in GitHub or any Markdown viewer that supports Mermaid diagrams.

## 🎯 What This Template Provides

This template gives you a **complete, production-ready foundation** for building content-driven websites:

- ✅ **Content Management**: Directus CMS for managing all content through a beautiful admin interface
- ✅ **Static Site Generation**: Astro builds fast, optimized static sites
- ✅ **Type Safety**: Full TypeScript support with Directus SDK integration
- ✅ **Developer Experience**: Hot reloading, Docker-based development environment
- ✅ **Production Ready**: Deployment configurations for both development and production

**Current Features**:
- 📝 **Flexible Content Types**: Add new content types (blog posts, products, events) by editing a single TypeScript file ([learn how](./directus/README.md))
- 🎨 **CSS Centralization**: All styles centralized in theme.scss + global.scss with CSS variables ([learn how](./src/README.md))
- 📚 **Component development playground with Astrobook**: Isolated component testing and development
- 🔍 Built-in search with Pagefind
- 📱 Responsive design with mobile-first approach
- 🎨 Clean, minimal UI with semantic CSS classes
- 🐳 Docker-based local development
- 🎯 **Automatic Directus Setup**: Collections, fields, and permissions created automatically from schema

**Planned Features** (see [plan](./plan) folder for more details):
- 🌙 Dark mode with system preference detection
- 🎯 Auto-generate page templates for content types
- 🌍 Full i18n support (multi-language sites)
- 🔤 Font selection via Directus CMS
- 🎨 **Phase 2.5**: Manage theme colors from Directus CMS

## 📦 Tech Stack & Versions

| Technology                                            | Version                  | Purpose                     |
| ----------------------------------------------------- | ------------------------ | --------------------------- |
| [Astro](https://astro.build)                          | `^5.16.0`                | Static site generator       |
| [Directus](https://directus.io)                       | `11.13.3`                | Headless CMS                |
| [@directus/sdk](https://docs.directus.io/guides/sdk/) | `^20.2.0`                | TypeScript SDK for Directus |
| Node.js                                               | `25-alpine` (via Docker) | JavaScript runtime          |
| PostgreSQL                                            | `18-alpine`              | Database                    |
| [Pagefind](https://pagefind.app)                      | `^1.4.0`                 | Client-side search          |
| TypeScript                                            | `^5.9.3`                 | Type safety                 |
| Yarn                                                  | `4.11.0`                 | Package manager             |

## 📁 Project Structure

### Separation of Concerns

This project maintains a clear separation between **content management** (CMS) and **presentation** (website):

```
technosite/
├── directus/              # 📦 CONTENT MANAGEMENT (What content exists)
│   ├── schemas/           # Content type definitions
│   │   ├── content-types.ts    # ✏️  Edit this to add new content types
│   │   ├── content-types.json  # Auto-generated (don't edit)
│   │   └── generator.cjs       # Schema generator script
│   ├── client/            # Directus SDK client singleton
│   ├── helpers/           # Runtime content type helpers
│   ├── setup/             # Automatic Directus collection setup
│   └── README.md          # 📖 Guide for adding content types
│
├── src/                   # 🎨 PRESENTATION (How content is displayed)
│   ├── pages/             # Astro pages (routes)
│   ├── components/        # Reusable UI components
│   │   └── *.stories.ts   # Component story files for Astrobook
│   ├── layouts/           # Page layouts
│   ├── lib/               # Data fetching helpers
│   └── styles/            # Global styles
│
├── docs/                  # Documentation
│   └── COMPONENT_DEVELOPMENT.md  # Component story development guide
├── public/                # Static assets (favicons, fonts, etc.)
├── scripts/               # Build & utility scripts
├── deploy/                # Docker deployment configs
└── docker-compose.yml     # Local development services
```

**Key Principle**: 
- Want to add a new type of content (products, events, team members)? → Edit files in `directus/`
- Want to change how content looks? → Edit files in `src/`

## 🔧 Key Commands

| Command                 | Description                                                                 |
| ----------------------- | --------------------------------------------------------------------------- |
| `yarn start`            | Start all services (Postgres + Directus + Astro) with hot reloading enabled |
| `yarn stop`             | Stop all services                                                           |
| `yarn dev`              | Used internally by Docker container; includes Astrobook at /playground      |
| `yarn setup`            | Initialize Directus schema                                                  |
| `yarn build`            | Build static site                                                           |
| `yarn env:init`         | Generate `.env` file                                                        |
| `yarn schemas:generate` | Generate JSON schema from TypeScript (run after editing content-types.ts)   |

See `package.json` for all available scripts.

## 📚 Documentation

- **[🎨 src/README.md](./src/README.md)** - **START HERE** - Astro framework guide, CSS architecture, component development with Astrobook, and public assets
- **[📦 directus/README.md](./directus/README.md)** - Adding new content types (products, events, team members, etc.)
- **[🚀 deploy/README.md](./deploy/README.md)** - Deployment guide for development and production
- **[📑 Implementation Phases](./plan/)** - Detailed implementation plans for extending functionality

### External Documentation

- [Astro Documentation](https://docs.astro.build)
- [Directus Documentation](https://docs.directus.io)
- [Directus SDK Reference](https://docs.directus.io/guides/sdk/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)

## 🎨 Customization

### Add New Content Types

Want to add products, events, team members, or any other type of content?

**👉 See [directus/README.md](./directus/README.md) for the complete guide**

Quick summary:
1. Edit `directus/schemas/content-types.ts` (copy the posts template)
2. Run `yarn schemas:generate`
3. Restart: `yarn dev:clean && yarn start`

Your new content type will be available in Directus CMS!

### CSS Customization

All site styling is centralized for easy modification:
- Edit `src/styles/theme.scss` to change colors, spacing, and typography
- Edit `src/styles/global.scss` to modify component styles
- See [src/README.md](./src/README.md) for complete CSS architecture guide

### Replace Placeholder Content

1. **Site Metadata**: Update defaults in `src/layouts/BaseLayout.astro` and `src/pages/index.astro`
2. **Assets**: Replace files in `public/` (see updated references in [src/README.md](./src/README.md))
3. **Environment Variables**: Set `PUBLIC_SITE_NAME`, `PUBLIC_SITE_DESCRIPTION`, etc. in `.env`

### Add Content

1. Login to Directus at http://localhost:8055
2. Navigate to **Content → Posts**
3. Create your first post
4. It appears automatically at `http://localhost:4321/posts/[slug]`

### Component Development

The project uses Astrobook for isolated component development:

- Access component playground at `http://localhost:4321/playground` (dev mode only)
- Create `.stories.ts` files for components to test different states
- Components automatically use centralized CSS from `global.scss`
- Test components in isolation without full page context

See [src/README.md (Component Development with Astrobook section)](./src/README.md#component-development-with-astrobook-phase-3) for complete guide.

### Docker Development

**How It Works:**
- **Workflow**: Run `yarn start` → Docker starts all services → Container runs `yarn dev` internally
- **Hot Reloading**: Enabled automatically - file changes on your machine trigger rebuilds in the container
- **node_modules Strategy**: Dependencies are installed inside the container using an anonymous volume
  - This prevents OS/architecture conflicts between host and container
  - Ensures consistent environment across different development machines
  - Dependencies update automatically on container startup when `package.json` changes
- **No Manual Steps**: The dev server runs automatically - you don't need to run `yarn dev` manually

## 🚧 Implementation Plan

This template includes detailed, LLM-optimized implementation plans for extending functionality. Each phase is designed to be implemented sequentially, building on the previous phase's foundation.

### 📋 Implementation Guidelines

**For LLM-Assisted Implementation:**
- Each phase is self-contained with complete code examples
- Technical context links to official documentation
- "LLM Implementation Notes" sections provide specific testing/validation steps
- Code examples include comments explaining Astro/Directus patterns
- Error handling patterns included for graceful degradation

**Phase Dependencies:**
- Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 (implement in order)
- Each phase includes "README.md Updates" section for documentation maintenance

**Testing Strategy:**
- Test with empty/missing Directus collections (verify graceful fallbacks)
- Test with different content types/locales (verify dynamic routing)
- Run Lighthouse audits after each phase (verify performance)
- Check browser console for errors/warnings

### 📑 Implementation Phases

- **[Phase 1: Easily Add New Directus Content Types](./plan/phase-1-easily-add-new-directus-content-types.md)**  
  Transform hardcoded content system into flexible registry with automatic Directus setup
  
- **[Phase 2: CSS Centralization](./plan/phase-2-css-centralization.md)**  
  Centralize all styling into `theme.scss` (variables) and `global.scss` (component styles)
  
- **[Phase 3: Component Development with Astrobook](./plan/phase-3-component-development-with-astrobook.md)**  
  Isolated component development and testing playground
  
- **[Phase 4: Generic UI with Light/Dark Mode](./plan/phase-4-generic-ui-with-light-dark-mode.md)**  
  Complete dark mode system with system preference detection
  
- **[Phase 5: Auto-Generate Page Templates for Content Types](./plan/phase-5-auto-generate-page-templates.md)**  
  Automatic Astro page and helper function generation for content types
  
- **[Phase 6: Comprehensive i18n Support](./plan/phase-6-comprehensive-i18n-support.md)**  
  Full internationalization with Astro's built-in i18n routing
  
- **[Phase 7: Font Selection via Directus](./plan/phase-7-font-selection-via-directus.md)**  
  Dynamic font loading (Google Fonts, custom fonts, or system fonts)

## 🤝 Contributing

This is a template repository. Fork it, customize it, and make it your own!

## 📄 License

[Add your license here]

---

**Need help?** Check the [Implementation Phases](./plan/) for detailed feature implementation guides or open an issue.
