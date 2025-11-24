# TechnoSite Implementation Plans

This directory contains detailed, LLM-optimized implementation plans for extending the TechnoSite template. Each phase is designed to be implemented sequentially, building on the previous phase's foundation.

## 📋 Implementation Guidelines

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

## 📑 Phases

### Phase 1: Easily Add New Directus Content Types
**[View Plan](./phase-1-easily-add-new-directus-content-types.md)**

Transform hardcoded content system into flexible registry where new content types (blog, products, events) are added by editing a TypeScript file. System automatically creates/updates Directus collections, fields, permissions, and Flows.

**Key Features:**
- TypeScript schemas with full type safety
- Automatic JSON generation for runtime
- Posts collection set up by default
- Dynamic Directus setup script
- Comprehensive documentation

### Phase 2: CSS Centralization
**[View Plan](./phase-2-css-centralization.md)**

Establish a foundational CSS architecture by centralizing all styling into two files: `theme.scss` for variables and `global.scss` for component styles.

**Key Features:**
- Single source of truth for all theming
- CSS custom properties (variables)
- No component-specific style blocks
- Easy customization
- Foundation for dark mode (Phase 4)

### Phase 3: Component Development with Astrobook
**[View Plan](./phase-3-component-development-with-astrobook.md)**

Integrate Astrobook for isolated component development and testing. Create a component playground for rapid iteration and visual testing.

**Key Features:**
- Component Story Format v3
- Isolated component testing
- Mock data for components
- Visual regression testing
- Dev-only integration

### Phase 4: Generic UI with Light/Dark Mode
**[View Plan](./phase-4-generic-ui-with-light-dark-mode.md)**

Add complete dark mode system with smooth transitions and system preference detection. Ensure all UI components work perfectly in both light and dark modes.

**Key Features:**
- Light/dark/auto theme modes
- System preference detection
- Theme persistence (localStorage)
- No flash of wrong theme (FOUC prevention)
- WCAG AA contrast compliance

### Phase 5: Auto-Generate Page Templates for Content Types
**[View Plan](./phase-5-auto-generate-page-templates.md)**

Automate creation of Astro page templates and data fetching helpers whenever a new content type is added. Eliminates boilerplate and ensures consistency across all content types.

**Key Features:**
- Auto-generates `src/pages/[content-type]/[slug].astro` templates
- Auto-creates data fetching helper functions
- TypeScript interfaces generated automatically
- Supports images, navigation, metadata extraction
- Uses centralized CSS and theme system
- Idempotent (safe to re-run)

### Phase 6: Comprehensive i18n Support
**[View Plan](./phase-6-comprehensive-i18n-support.md)**

Add full internationalization support using Astro's built-in i18n routing. Support multiple languages with UI translations and Directus content translations.

**Key Features:**
- Astro i18n routing
- JSON translation files
- Directus translations integration
- Locale detection middleware
- SEO-friendly hreflang tags

### Phase 7: Font Selection via Directus
**[View Plan](./phase-7-font-selection-via-directus.md)**

Enable administrators to select and configure fonts directly from Directus CMS. Support Google Fonts, custom fonts, or system fonts.

**Key Features:**
- Directus singleton for settings
- Google Fonts integration
- Custom font uploads (WOFF2)
- Font-display optimization
- Dynamic font loading

## 📊 Phase Overview

| Phase   | Complexity | Build Time | Dependencies                 |
| ------- | ---------- | ---------- | ---------------------------- |
| Phase 1 | High       | 2-3 hours  | None                         |
| Phase 2 | Medium     | 1-2 hours  | None                         |
| Phase 3 | Low        | 30-60 min  | Phase 2 (for testing styles) |
| Phase 4 | Medium     | 1-2 hours  | Phase 2 (CSS centralization) |
| Phase 5 | High       | 2-3 hours  | Phase 1,2,4 (all previous)   |
| Phase 6 | High       | 2-3 hours  | Phase 1 (content types)      |
| Phase 7 | Medium     | 1-2 hours  | Phase 2 (theme variables)    |

## 🚀 Getting Started

1. Read through the phase plan you want to implement
2. Ensure you have completed all prerequisite phases
3. Follow the implementation steps in order
4. Test thoroughly using the provided checklist
5. Update documentation as specified in the plan

## 💡 Tips for Implementation

- **Use an AI assistant**: These plans are optimized for LLM-assisted implementation
- **Test incrementally**: Verify each step before moving to the next
- **Commit frequently**: Small commits make it easier to debug issues
- **Read the notes**: "LLM Implementation Notes" sections contain critical details
- **Ask questions**: If anything is unclear, refer to linked documentation

## 📚 Additional Resources

- [Astro Documentation](https://docs.astro.build)
- [Directus Documentation](https://docs.directus.io)
- [Directus SDK Reference](https://docs.directus.io/guides/sdk/)
- [Main README](../README.md)

