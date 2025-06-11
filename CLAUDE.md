# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Start development server (runs on port 9002 with Turbopack)
npm run dev

# AI/Genkit development
npm run genkit:dev    # Start Genkit development server
npm run genkit:watch  # Start Genkit with file watching

# Build and deployment
npm run build
npm run start

# Code quality
npm run lint
npm run typecheck
```

## Architecture Overview

This is a Next.js application for Olinlab Digital Solutions, a document parsing and data structuring service. The architecture combines Next.js frontend with Firebase Genkit AI integration.

### Key Components:
- **AI Integration**: Uses Firebase Genkit with Google AI (Gemini 2.0 Flash model) located in `src/ai/`
- **UI Framework**: Built with shadcn/ui components and Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **Layout**: Single-page landing site with header, sections (hero, use cases, pricing, contact), and footer

### Project Structure:
- `src/ai/` - Genkit AI configuration and flows
- `src/app/` - Next.js app directory with layout and main page
- `src/components/` - Reusable UI components organized by type (layout, sections, ui)
- `src/hooks/` - Custom React hooks
- `src/lib/` - Utility functions and schemas

### Configuration Notes:
- TypeScript and ESLint errors are ignored during builds (configured in next.config.ts)
- Firebase App Hosting configuration in apphosting.yaml with single instance limit
- Custom fonts: Inter (body) and Literata (headlines)
- Uses CSS variables for theming with HSL color format