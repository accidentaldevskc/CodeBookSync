# DevBook - Code Command Reference Application

## Overview
DevBook is a full-stack code command reference application that allows developers to create, organize, and sync code snippets across web and desktop clients. Built with React, Express, PostgreSQL, and Replit Auth.

## Project Structure

### Frontend (`client/`)
- **Framework**: React with TypeScript, Wouter for routing
- **UI**: Shadcn UI components with Tailwind CSS
- **State Management**: TanStack React Query for server state
- **Theme**: Dark/Light mode support via ThemeProvider
- **Authentication**: Replit Auth with session-based login

### Backend (`server/`)
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Authentication**: Replit OIDC + API token-based auth for desktop clients
- **Session Storage**: PostgreSQL-backed sessions

### Shared (`shared/`)
- **Schema**: Drizzle ORM schemas with Zod validation
- **Types**: Shared TypeScript interfaces between frontend and backend

## Key Features

### Authentication
- **Web**: Replit Auth (Google, GitHub, Email/Password) via OIDC
- **Desktop**: API tokens with secure hashing (SHA-256)
- **Dual Auth**: Routes support both session and Bearer token authentication

### Commands Management
- **CRUD Operations**: Create, Read, Update, Delete commands
- **Rich Metadata**: Title, description, code, language, category, tags, usage examples, version compatibility
- **Search & Filter**: By language, category, tags, and text content
- **Favorites**: Mark commands as favorites for quick access
- **Statistics**: Track total commands, languages used, and categories

### API Tokens
- **Programmatic Auth**: Generate tokens for desktop clients
- **Secure Storage**: Tokens hashed with SHA-256 before storage
- **Management**: Create, view, and revoke tokens
- **Last Used Tracking**: Monitor token usage

## Database Schema

### Tables
- **users**: User profiles (id, email, firstName, lastName, profileImageUrl)
- **sessions**: Session storage for Replit Auth (required)
- **commands**: Code snippets with rich metadata
- **api_tokens**: Hashed API tokens for desktop authentication

### Key Indexes
- `commands`: userId, language, category (for filtering)
- `api_tokens`: userId, token (for auth lookups)

## API Endpoints

### Authentication
- `GET /api/login` - Initiate Replit Auth login
- `GET /api/callback` - Auth callback handler
- `GET /api/logout` - Logout and end session
- `GET /api/auth/user` - Get current user (session only)

### Commands (Session or Token Auth)
- `GET /api/commands` - List all user's commands
- `GET /api/commands/stats` - Get command statistics
- `GET /api/commands/:id` - Get specific command
- `POST /api/commands` - Create new command
- `PATCH /api/commands/:id` - Update command
- `DELETE /api/commands/:id` - Delete command

### API Tokens (Session Only)
- `GET /api/tokens` - List user's API tokens
- `POST /api/tokens` - Create new API token
- `DELETE /api/tokens/:id` - Revoke API token

## Desktop Client Integration

### Authentication Flow
1. User creates API token via web interface
2. Desktop client receives token (shown only once)
3. Client includes token in Authorization header:
   ```
   Authorization: Bearer YOUR_TOKEN_HERE
   ```
4. Backend validates hashed token and grants access

### Example API Usage
```bash
# List commands
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://your-app.replit.app/api/commands

# Create command
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Example","code":"ls -la","language":"Bash","category":"File System","tags":["files"]}' \
  https://your-app.replit.app/api/commands
```

## Security Features

- **Token Hashing**: API tokens hashed with SHA-256 before storage
- **Session Security**: HTTP-only, secure cookies with 1-week expiration
- **Token Refresh**: Automatic session token refresh in Replit Auth
- **User Isolation**: All operations scoped to authenticated user
- **Input Validation**: Zod schemas validate all API inputs

## Design System

### Colors
- **Primary**: Blue (#3B82F6) for actions and branding
- **Background**: Light gray (#FAFAFA) in light mode, dark gray (#141414) in dark mode
- **Card**: Elevated surfaces with subtle borders
- **Muted**: Secondary text and backgrounds

### Typography
- **Sans**: Inter for UI text
- **Mono**: JetBrains Mono for code snippets

### Components
- Shadcn UI library with customized theming
- Consistent spacing (4, 6, 8 units)
- Hover and active states via elevation system
- Responsive grid layouts (1-3 columns)

## Development

### Running Locally
```bash
npm install
npm run dev
```

### Database Migrations
```bash
npm run db:push
```

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (auto-provisioned)
- `SESSION_SECRET`: Session encryption key (auto-generated)
- `REPLIT_DOMAINS`: Comma-separated domains for auth (auto-set)
- `REPL_ID`: Replit app ID (auto-set)
- `ISSUER_URL`: OIDC issuer URL (defaults to Replit)

## Architecture Decisions

### Why PostgreSQL over in-memory?
- **Persistence**: Commands and tokens survive server restarts
- **Sync**: Cross-device synchronization requires durable storage
- **Sessions**: PostgreSQL-backed sessions for production reliability

### Why Dual Authentication?
- **Web UX**: Session-based auth provides seamless browser experience
- **Desktop UX**: API tokens enable headless authentication without browser
- **Security**: Different token types for different trust levels

### Why Hash Tokens?
- **Security**: Hashed tokens can't be stolen from database
- **Compliance**: Follows security best practices for token storage
- **Audit**: Can track usage without exposing raw tokens

## Recent Changes (2025-10-23)
- Initial implementation with full MVP features
- Replit Auth integration with OIDC
- API token authentication with SHA-256 hashing
- Commands CRUD with rich metadata
- Search, filter, and statistics
- Dark/Light theme support
- Responsive design with sidebar navigation
