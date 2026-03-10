\*\*# CLAUDE.md

We're building the app described in @SPEC.MD. Read that file for general architectural tasks or to double-check the exact database structure, tech stack or application architecture.

Keep your replies extremely concise and focus on conveying the key information. No unnecessary fluff, no long code snippets.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Next.js 16.x application** built with React 19 and TypeScript. It uses Tailwind CSS (v4) for styling and includes tiptap for rich text editing. Authentication is handled with better-auth.

Key technologies:

- **Framework**: Next.js 16.1.1 with App Router
- **Language**: TypeScript 5
- **UI**: React 19.2.3 with Tailwind CSS 4
- **Rich Text**: Tiptap 3.20.0 (with ProseMirror)
- **Auth**: better-auth 1.5.3
- **Validation**: Zod 4.3.6
- **Package Manager**: Bun (confirmed by `bun.lock`)

## Development Setup

### Prerequisites

- Node.js 18+ or Bun runtime installed
- Bun is the primary package manager for this project

### Common Commands

**Development:**

```bash
bun dev              # Start dev server at http://localhost:3000
```

**Building & Production:**

```bash
bun run build        # Build for production
bun start            # Start production server
```

**Linting:**

```bash
bun run lint         # Run ESLint (currently configured for Next.js)
```

**Package Management:**

```bash
bun install          # Install dependencies
bun add <package>    # Add a new dependency
bun remove <package> # Remove a dependency
```

## Project Structure

```
.
├── app/              # Next.js app directory
│   ├── layout.tsx    # Root layout with metadata and fonts
│   ├── page.tsx      # Home page
│   └── globals.css   # Global Tailwind CSS with custom theme
├── public/           # Static assets
├── package.json      # Project metadata and dependencies
├── tsconfig.json     # TypeScript configuration with @ path alias
├── next.config.ts    # Next.js configuration
└── CLAUDE.md         # This file
```

## Code Architecture Notes

### Styling

- **Tailwind CSS v4**: Uses the new `@import "tailwindcss"` syntax in `globals.css`
- **Custom theme**: Root CSS variables (`--background`, `--foreground`, `--font-geist-sans`, `--font-geist-mono`)
- **Dark mode**: Supported via `prefers-color-scheme` media query
- No separate `tailwind.config.ts` - configuration is inline in `globals.css` using `@theme`

### Font System

- Google Fonts integration via Next.js `next/font/google`
- Uses Geist and Geist Mono font families
- Fonts are optimized and loaded at build time
- CSS variables for font families: `--font-geist-sans`, `--font-geist-mono`

### Type Aliases

- The project uses path alias `@/*` mapped to the root directory in `tsconfig.json`
- This allows imports like `import { component } from "@/app/components/..."`

### Rich Text Editing (Tiptap)

- Tiptap starter kit is included with default extensions
- ProseMirror ecosystem is available for advanced customization
- Floating menu support included

### Authentication (better-auth)

- better-auth 1.5.3 is configured in dependencies
- Kysely adapter available for database integration
- Setup will depend on your database of choice

## Development Guidelines

### File Changes

- The root layout in `app/layout.tsx` should be modified carefully as it affects all pages
- `app/page.tsx` is the entry point for the home page
- Add new routes by creating new directories with `layout.tsx` and/or `page.tsx` files in the `app` directory

### Styling Changes

- Use Tailwind utility classes for styling (e.g., `className="flex gap-4"`)
- Update `globals.css` if adding new CSS variables or base styles
- The design system is currently minimal; expand as needed

### Type Safety

- TypeScript strict mode is enabled
- Use proper typing for React components: `export default function ComponentName() { ... }`
- Leverage `React.ReactNode` for component children and props

### ESLint

- ESLint is configured with Next.js defaults
- No custom `.eslintrc.json` or `eslint.config.ts` currently exists
- Run `bun run lint` to check for issues

## Dependencies to Know

| Package               | Purpose                          | Version |
| --------------------- | -------------------------------- | ------- |
| `@tiptap/react`       | Rich text editor integration     | ^3.20.0 |
| `@tiptap/starter-kit` | Pre-configured editor extensions | ^3.20.0 |
| `better-auth`         | Authentication framework         | ^1.5.3  |
| `zod`                 | Runtime type validation          | ^4.3.6  |
| `tailwindcss`         | Utility-first CSS framework      | ^4      |

**Note**: The `ignoreScripts` and `trustedDependencies` entries in `package.json` handle special builds for `sharp` and `unrs-resolver`. These are Bun-specific settings.

## When Adding New Features

1. **New pages**: Create `app/route-name/page.tsx` in the app directory
2. **New components**: Consider creating `app/components/` directory for reusable UI components
3. **API routes**: Create `app/api/route/route.ts` files for API endpoints
4. **Database**: Set up with better-auth's Kysely adapter or another ORM
5. **Environment variables**: Add to `.env.local` (create it if needed)
