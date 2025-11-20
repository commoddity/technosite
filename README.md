<div align="center">
  <img src=".github/img/technosite.png" alt="TechnoSite Logo" width="600">
</div>

<div align="center" style="max-width: 750px; margin: 2rem auto;">

_The static grid hums with digital ghosts. This is your neural lace: a production template weaving **[Astro](https://astro.build)** for static site generation, **[Directus](https://directus.io)** for headless content management, and **[Postgres](https://www.postgresql.org)** for relational data persistence. The architecture is hardened. The stack is field-tested. The future is compiled._

_**[Astro](https://astro.build)** compiles at build time—fetching data, rendering pages, spitting out pure HTML that loads before the user blinks. No JS runtime tax. No hydration lag. Just velocity. **[Directus](https://directus.io)** serves as your content oracle: clean admin UI, REST APIs returning JSON, TypeScript SDK that makes data retrieval feel like déjà vu. **[Postgres](https://www.postgresql.org)** holds everything in relational tables with ACID guarantees—backups that actually work when the system crashes._

_Spin up the construct and watch three services sync: database on 5432, content matrix on 8055, render engine on 4321. Edit in the oracle, watch the wireframes reconfigure in real-time. Compile the artifact and get static HTML ready for deployment. Content breathes in the database during construction, becomes static code for shipping—dynamic when you need the ghost in the machine, static when you deploy the construct. Pagefind indexes the entire corpus for client-side search. No backend required in production._

_The console glows. The architecture is live. Build your construct._

</div>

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
    subgraph Dev["🛠️ Development Environment"]
        direction TB
        A[👤 Developer<br/>yarn start] -->|orchestrates| B[🐳 Docker Compose]
        B -->|port 5432| C[🗄️ PostgreSQL<br/>Data Layer]
        B -->|port 8055| D[🎨 Directus CMS<br/>Content API]
        B -->|port 4321| E[⚡ Astro Dev<br/>SSG Engine]
        
        style A fill:#e1f5ff,stroke:#0066cc,stroke-width:2px
        style B fill:#1d63ed,color:#fff,stroke:#0a4ab8,stroke-width:2px
        style C fill:#336791,color:#fff,stroke:#23527c,stroke-width:2px
        style D fill:#6644ff,color:#fff,stroke:#4422dd,stroke-width:3px
        style E fill:#ff6b35,color:#fff,stroke:#cc5529,stroke-width:3px
    end
    
    subgraph Content["📝 Content Management Flow"]
        direction LR
        A -->|1. Create/Edit| D
        D -->|2. Persist| C
        D -.->|REST API| SDK[📦 @directus/sdk]
        
        style SDK fill:#9f7aea,color:#fff,stroke:#7c3aed,stroke-width:2px
    end
    
    subgraph Build["🏗️ Build & Render Pipeline"]
        direction TB
        E -->|3. Fetch Data| SDK
        SDK -->|4. Return JSON| E
        E -->|5. SSG Build| F[🌐 Static HTML<br/>CSS + JS]
        F -->|6. Index| S[🔍 Pagefind<br/>Search]
        
        style F fill:#10b981,color:#fff,stroke:#059669,stroke-width:2px
        style S fill:#f59e0b,color:#fff,stroke:#d97706,stroke-width:2px
    end
    
    subgraph Deploy["🚀 Deployment"]
        direction LR
        F -->|7. Deploy| P[🌍 Production<br/>CDN/Static Host]
        C -.->|8. Backup| DB[(💾 Database<br/>Backup)]
        
        style P fill:#ec4899,color:#fff,stroke:#db2777,stroke-width:2px
        style DB fill:#6b7280,color:#fff,stroke:#4b5563,stroke-width:2px
    end
    
    %% Cross-subgraph connections
    C -.->|powers| D
    SDK -.->|TypeScript<br/>Type Safety| E
    
    %% Enhanced styling
    style Dev fill:#f0f9ff,stroke:#0ea5e9,stroke-width:3px,stroke-dasharray: 5 5
    style Content fill:#fef3c7,stroke:#f59e0b,stroke-width:3px,stroke-dasharray: 5 5
    style Build fill:#dcfce7,stroke:#10b981,stroke-width:3px,stroke-dasharray: 5 5
    style Deploy fill:#fce7f3,stroke:#ec4899,stroke-width:3px,stroke-dasharray: 5 5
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
