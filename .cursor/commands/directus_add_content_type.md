# Add Directus Content Type

**Purpose**: Create a new Directus content type from a natural language description.

**Guide**: See `.cursor/rules/directus-content-types.md` for complete instructions.

## Usage

Describe the content type you want to create. Include:
- Content type name (e.g., "products", "events", "team members")
- Fields needed (e.g., "name, description, price, image, category")
- Any special requirements (e.g., "dropdown for categories", "date field for events")

## Example Requests

- "Create a products content type with name, description, price, image, and category dropdown"
- "Add an events content type with title, description, event date, location, and image"
- "Create a team members content type with name, position, bio, photo, and email"

## Process

1. Parse your natural language description
2. Map fields to appropriate Directus types (see guide)
3. Create TypeScript schema definition in `directus/schemas/content-types.ts`
4. Generate JSON schema: `yarn schemas:generate`
5. Restart services: `yarn dev:clean && yarn start`

## Reference

- **Guide**: `.cursor/rules/directus-content-types.md`
- **Schema File**: `directus/schemas/content-types.ts`
- **Example**: See `posts` definition in schema file

