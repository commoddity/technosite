# Add Directus Content Type

**Purpose**: Create a new Directus content type from a natural language description.

**Guide**: See `.cursor/rules/directus-content-types.md` for complete instructions.

## Usage

Describe the content type you want to create. Include:
- Content type name (e.g., "products", "events", "team members")
- Fields needed (e.g., "name, description, price, image, category")
- Any special requirements (e.g., "dropdown for categories", "date field for events")

**Note on Slug**: Define a slug field if you want custom configuration, or omit it and the generator will add one automatically with `is_unique: true`.

## Example Requests

- "Create a products content type with name, description, price, image, and category dropdown"
- "Add an events content type with title, description, event date, location, and image"
- "Create a team members content type with name, position, bio, photo, and email"

## Process

1. **Parse** your natural language description
2. **Map** fields to appropriate Directus types (see guide)
3. **Create** TypeScript schema definition in `directus/schemas/content-types.ts`
   - **Slug**: Define manually if you want custom config, or omit it for auto-generation
   - If omitting: Just reference `slug: "slug"` in config
   - Include all 5 system fields (id, status, sort, date_created, date_updated)
4. **Generate** JSON schema: `yarn schemas:generate`
   - Generator auto-adds slug fields if missing and validates configuration
5. **Restart** services: `yarn dev:clean && yarn start` (or just `yarn dev` if already running)

## What The Generator Does Automatically

✅ **Injects slug field** into every content type (if missing)
✅ **Ensures `is_unique: true`** on slug (prevents duplicate URLs)
✅ **Validates** field configuration
✅ **Generates** clean JSON for Docker setup

## Reference

- **Guide**: `.cursor/rules/directus-content-types.md`
- **Schema File**: `directus/schemas/content-types.ts`
- **Example**: See `posts` definition in schema file
- **Helper Utilities**: `directus/schemas/generator-helpers.ts`

