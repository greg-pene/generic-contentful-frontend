# Contentful MCP

Minimal Next.js project connected to **Contentful** via the Contentful MCP in Cursor.

## Contentful MCP (Cursor)

This project includes a Cursor MCP config that connects to the official Contentful MCP server:

- **Config:** `.cursor/mcp.json` → `contentful` with URL `https://mcp.contentful.com/mcp`
- **Auth:** OAuth. When you first use a Contentful tool in Cursor, you’ll be asked to sign in to Contentful and choose spaces/environments.

In Cursor you can ask the AI to use Contentful (e.g. “List my Contentful spaces”, “Get content types”) and it will use the MCP after you complete sign-in.

## Optional: Delivery API (app runtime)

To have the app itself call Contentful (e.g. the home page showing connection status), set in `.env.local`:

```env
CONTENTFUL_SPACE_ID=your_space_id
CONTENTFUL_ACCESS_TOKEN=your_content_delivery_api_token
CONTENTFUL_ENVIRONMENT=master
```

Use the **Content Delivery API** token from Contentful → Space settings → API keys.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

## Deploy to GitHub Pages

The app is set up for **static export** and can be deployed to GitHub Pages.

1. **Repo secrets** (Settings → Secrets and variables → Actions): add `CONTENTFUL_SPACE_ID` and `CONTENTFUL_ACCESS_TOKEN` (Content Delivery API token) so the build can fetch content.
2. **Enable Pages:** Settings → Pages → Source: **GitHub Actions**.
3. Push to `main` (or run the workflow manually). The workflow builds the static site and deploys the `out` folder.

The site will be at `https://<username>.github.io/<repo-name>/` (e.g. `https://myuser.github.io/generic-contentful-frontend/`).
