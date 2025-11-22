# Adding Content Types to Your Site

> **What is a Content Type?** Think of it like creating a new type of information for your website. For example: blog posts, products, team members, or events. Each content type is like a template that defines what information you want to collect (like title, description, images, etc.).

## 🚀 Quick Start (3 Steps)

Want to add a new type of content to your site? Here's all you need to do:

### Step 1: Copy the Template

Open the file `directus/schemas/content-types.ts` in your code editor.

Scroll to the bottom where you see `// ADD MORE CONTENT TYPES HERE`.

Copy the entire `posts:` section (from `posts: {` all the way down to the closing `}`).

### Step 2: Customize Your Copy

Paste it below the posts section and change:
- `posts` to your content type name (e.g., `products`, `events`, `team`)
- Update the `name`, `collection`, `routePrefix`, and `displayName`
- Add, remove, or modify fields to match your needs
- **Slug field**: Define one if you want custom config, or omit it and the generator will add one

### Step 3: Generate and Restart

```bash
# Generate the JSON file
yarn schemas:generate

# Restart your site (this creates the new content type in Directus)
yarn dev:clean
yarn start
```

That's it! Your new content type will be available in Directus CMS at http://localhost:8055

**What happens automatically:**
- ✅ Slug field is auto-added if you omitted it (with `is_unique: true`)
- ✅ JSON schema is generated from your TypeScript
- ✅ Docker setup script creates your collection in Directus

---

## 📝 Example: Adding a "Products" Content Type

Let's walk through adding a products catalog to your site.

### What We're Building

A products content type with:
- Product name
- URL-friendly identifier (slug)
- Description
- Price
- Product image
- Category
- Stock quantity

### The Code

Open `directus/schemas/content-types.ts` and add this after the `posts` section:

```typescript
products: {
  config: {
    name: "products",
    collection: "products",
    routePrefix: "/products",
    displayName: "Products",
    fields: {
      title: "name",
      slug: "slug",
      content: "description",
      order: "order",
      image: "product_image",
      dateCreated: "date_created"
    }
  },
  directusSchema: {
    collection: {
      collection: "products",
      meta: {
        icon: "shopping_cart",
        note: "Product catalog for the site",
        display_template: "{{name}}",
        hidden: false,
        singleton: false,
        translations: [{ language: "en-US", translation: "Products" }]
      },
      schema: { name: "products" }
    },
    fields: [
      // Copy all the SYSTEM FIELDS from posts (id, status, sort, date_created, date_updated)
      // These are required - copy them exactly as they appear in the posts example
      
      // Product name
      {
        field: "name",
        type: "string",
        meta: {
          interface: "input",
          required: true,
          translations: [{ language: "en-US", translation: "Product Name" }]
        },
        schema: {
          is_nullable: false,
          max_length: 255
        }
      },
      
      // Slug field is optional:
      // - Omit it: generator auto-adds one with is_unique: true
      // - Define it: custom configuration for your slug
      // Just reference it in config: fields: { slug: 'slug', ... }
      
      // Description
      {
        field: "description",
        type: "text",
        meta: {
          interface: "input-rich-text-html",
          options: {
            toolbar: ["bold", "italic", "underline", "bulletList", "orderedList", "link"]
          },
          required: true,
          translations: [{ language: "en-US", translation: "Description" }]
        },
        schema: {
          is_nullable: false
        }
      },
      
      // Price
      {
        field: "price",
        type: "integer",
        meta: {
          interface: "input",
          required: true,
          note: "Price in cents (e.g., 2999 for $29.99)",
          translations: [{ language: "en-US", translation: "Price" }]
        },
        schema: {
          is_nullable: false
        }
      },
      
      // Product image
      {
        field: "product_image",
        type: "uuid",
        meta: {
          interface: "file-image",
          required: false,
          note: "Main product image",
          special: ["file"],
          translations: [{ language: "en-US", translation: "Product Image" }]
        },
        schema: {
          is_nullable: true,
          foreign_key_table: "directus_files",
          foreign_key_column: "id"
        },
        relation: {
          collection: "products",
          field: "product_image",
          related_collection: "directus_files",
          schema: {
            on_delete: "SET NULL"
          }
        }
      },
      
      // Category
      {
        field: "category",
        type: "string",
        meta: {
          interface: "select-dropdown",
          options: {
            choices: [
              { text: "Electronics", value: "electronics" },
              { text: "Clothing", value: "clothing" },
              { text: "Books", value: "books" },
              { text: "Home & Garden", value: "home-garden" }
            ]
          },
          required: true,
          translations: [{ language: "en-US", translation: "Category" }]
        },
        schema: {
          is_nullable: false
        }
      },
      
      // Stock quantity
      {
        field: "stock",
        type: "integer",
        meta: {
          interface: "input",
          required: true,
          note: "Number of items in stock",
          translations: [{ language: "en-US", translation: "Stock Quantity" }]
        },
        schema: {
          is_nullable: false,
          default_value: 0
        }
      },
      
      // Display order
      {
        field: "order",
        type: "integer",
        meta: {
          interface: "input",
          required: true,
          note: "Display order (lower numbers appear first)",
          translations: [{ language: "en-US", translation: "Order" }]
        },
        schema: {
          is_nullable: false,
          default_value: 0
        }
      }
    ],
    permissions: {
      fields: ["*", "product_image.*"]
    }
  }
}
```

### Generate and Test

```bash
# Generate JSON file
yarn schemas:generate

# You should see: "Content types (2): posts, products"

# Restart with clean database
yarn dev:clean
yarn start
```

Visit http://localhost:8055 and you'll see "Products" in the sidebar!

---

## 🧩 Field Types Cheat Sheet

### Text Fields

| Field Type                                        | When to Use                 | Example                        |
| ------------------------------------------------- | --------------------------- | ------------------------------ |
| **Short Text** (`string` + `input`)               | Names, titles, short labels | Product name, person's name    |
| **Long Text** (`text` + `input-rich-text-html`)   | Descriptions, blog content  | Product description, blog post |
| **Slug** (`string` + `input` + `is_unique: true`) | URL-friendly identifiers    | my-product, team-member-name   |

### Number Fields

| Field Type                             | When to Use              | Example                     |
| -------------------------------------- | ------------------------ | --------------------------- |
| **Whole Number** (`integer` + `input`) | Quantities, prices, ages | Stock count, price in cents |
| **Decimal** (`decimal` + `input`)      | Precise measurements     | Weight, dimensions          |
| **Order** (`integer` + `input`)        | Sorting items            | Display order               |

### Choice Fields

| Field Type                                  | When to Use        | Example                       |
| ------------------------------------------- | ------------------ | ----------------------------- |
| **Dropdown** (`string` + `select-dropdown`) | Pick one from list | Category, status, size        |
| **Yes/No** (`boolean` + `toggle`)           | True/false options | Featured, in stock, published |

### Image/File Fields

| Field Type                        | When to Use     | Example                        |
| --------------------------------- | --------------- | ------------------------------ |
| **Image** (`uuid` + `file-image`) | Photos, logos   | Product photo, profile picture |
| **File** (`uuid` + `file`)        | Documents, PDFs | Download, manual               |

### Date Fields

| Field Type                                 | When to Use       | Example                         |
| ------------------------------------------ | ----------------- | ------------------------------- |
| **Date & Time** (`timestamp` + `datetime`) | Events, deadlines | Event start date, sale end date |

---

## 💡 Common Content Type Examples

### Blog Posts (Already Included)
- Title, slug, content, header image, publish order

### Products (Shown Above)
- Name, slug, description, price, image, category, stock

### Team Members
```typescript
// Fields you'd add:
- name (string, input)
- position (string, input) // e.g., "CEO", "Designer"
- bio (text, input-rich-text-html)
- photo (uuid, file-image)
- email (string, input)
- linkedin_url (string, input)
- order (integer, input)
```

### Events
```typescript
// Fields you'd add:
- title (string, input)
- slug (string, input)
- description (text, input-rich-text-html)
- event_date (timestamp, datetime)
- location (string, input)
- image (uuid, file-image)
- max_attendees (integer, input)
- order (integer, input)
```

### Services
```typescript
// Fields you'd add:
- service_name (string, input)
- slug (string, input)
- description (text, input-rich-text-html)
- price (integer, input)
- duration (string, input) // e.g., "1 hour", "3 days"
- icon (uuid, file-image)
- featured (boolean, toggle)
- order (integer, input)
```

---

## 🔧 Troubleshooting

### "Schema generation failed"
**Problem**: When you run `yarn schemas:generate`, you see an error.

**Fix**: 
1. Check that your TypeScript has matching opening and closing braces `{ }`
2. Make sure you didn't accidentally delete a comma between sections
3. Make sure you're NOT manually including a slug field (generator adds it)
4. Look at the posts example and compare your code

### "Collection already exists" 
**Problem**: You see a warning when restarting.

**Fix**: This is normal! The system detects existing content and updates it. Use `yarn dev:clean && yarn start` if you want to start completely fresh.

### "Field not showing in Directus"
**Problem**: You added a field but don't see it in the CMS.

**Fix**:
1. Did you run `yarn schemas:generate`?
2. Did you restart with `yarn start`?
3. Try `yarn dev:clean && yarn start` for a fresh start

### "Can't find field in template"
**Problem**: Confused about which fields to include.

**Fix**: Always copy all 5 system fields from the posts example:
- `id`
- `status`
- `sort`
- `date_created`
- `date_updated`

These are required for all content types.

---

## 📚 Need More Help?

- **See the full posts example**: Look in `directus/schemas/content-types.ts` at the `posts:` section
- **Check field options**: Every field in the posts example has comments explaining what it does
- **Ask for help**: Create an issue on GitHub or ask your development team

---

## ⚡ Quick Tips

1. **Slug is optional** - Define it for custom config, or let the generator add one
2. **If you define slug manually** - Always add `is_unique: true` to prevent duplicate URLs
3. **Always copy system fields**: Every content type needs id, status, sort, date_created, date_updated
3. **Use semantic names**: `name` not `product_name`, `description` not `product_description`
4. **Add helpful notes**: The `note:` field shows help text in Directus CMS
5. **Test incrementally**: Add one content type, test it, then add another
6. **Commit the JSON**: After running `yarn schemas:generate`, commit both the `.ts` and `.json` files

---

**Remember**: You're just editing one file (`directus/schemas/content-types.ts`), running one command (`yarn schemas:generate`), and restarting (`yarn start`). That's it! The generator handles slug creation automatically.

