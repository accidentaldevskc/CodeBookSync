# Design Guidelines: Code Command Reference Application

## Design Approach

**Selected Framework**: Design System Approach inspired by Linear and GitHub
**Rationale**: Developer productivity tool requiring information-dense layouts, consistent patterns, and emphasis on usability over visual flair. The interface must prioritize efficient code browsing, quick search, and clear data hierarchy.

**Core Design Principles**:
1. **Clarity First**: Information architecture optimized for scanning and finding commands quickly
2. **Code-Centric**: Interface designed around displaying and organizing code snippets effectively
3. **Consistent Patterns**: Reusable components across web and desktop for seamless cross-platform experience
4. **Minimal Distraction**: Clean, focused interface that keeps users in flow state

---

## Typography System

**Font Families**:
- UI Text: Inter (via Google Fonts) - weights: 400, 500, 600
- Code/Monospace: JetBrains Mono (via Google Fonts) - weights: 400, 500

**Type Scale**:
- Hero/Page Titles: text-3xl (30px), font-semibold
- Section Headers: text-xl (20px), font-semibold
- Command Titles: text-lg (18px), font-medium
- Body Text: text-base (16px), font-normal
- Metadata/Labels: text-sm (14px), font-medium
- Code Snippets: text-sm (14px), font-mono
- Captions: text-xs (12px), font-normal

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-4, p-6, p-8
- Section margins: mb-8, mb-12, mb-16
- Element gaps: gap-2, gap-4, gap-6

**Grid Structure**:
- Main container: max-w-7xl with px-6 on mobile, px-8 on desktop
- Two-column layout for desktop: Sidebar (w-64 fixed) + Main content (flex-1)
- Three-column command grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Single column for mobile: All content stacks vertically

**Component Spacing**:
- Between cards/items: gap-4
- Card internal padding: p-6
- Form field spacing: space-y-4
- Button groups: gap-2

---

## Component Library

### Navigation & Structure

**Top Header Bar**:
- Fixed position with h-16 height
- Logo/branding on left (h-8)
- Global search bar center (max-w-md)
- User profile + sync status on right
- Border bottom for separation

**Sidebar (Desktop Only)**:
- Fixed left sidebar, w-64
- Organized sections with mb-6 spacing:
  - Language filters (collapsible groups)
  - Category filters
  - Tag cloud
  - Quick stats
- Scrollable content area
- Collapsed on mobile, accessible via hamburger menu

**Main Content Area**:
- Breadcrumb navigation at top (mb-4)
- Page title with action buttons (mb-8)
- Content grid/list with search results
- Floating action button for "Add Command" (bottom-right on mobile)

### Core UI Elements

**Command Card Component**:
- Rounded corners (rounded-lg)
- Border with subtle shadow
- Internal structure (p-6):
  - Language badge (top-left, text-xs)
  - Command title (text-lg, font-medium, mb-2)
  - Code snippet preview (bg-muted, p-4, rounded, font-mono, mb-4, max 3 lines with ellipsis)
  - Metadata row: Category + Tags (text-sm, gap-2)
  - Action buttons row (Edit, Delete, Copy) - icon buttons aligned right
- Hover: Subtle lift effect (translate-y-1)

**Search Component**:
- Prominent search bar with icon-left placement (Heroicons magnifying glass)
- Placeholder: "Search commands, languages, tags..."
- Auto-complete dropdown showing recent searches
- Filter chips below search showing active filters (removable)
- Results count indicator

**Form Elements**:
- Input fields: h-10, px-4, rounded-md, border
- Labels: text-sm, font-medium, mb-2
- Textarea for code: min-h-32, font-mono, bg-muted
- Select dropdowns for language/category
- Tag input with pill-style selected tags
- Form sections separated by mb-8

**Buttons**:
- Primary: px-4, py-2, rounded-md, font-medium
- Secondary: Same sizing with border variant
- Icon-only: p-2, rounded-md (for actions in cards)
- Button groups: gap-2, flex layout

### Data Display

**Command Detail View**:
- Full-width header section (mb-8):
  - Title (text-3xl, font-semibold)
  - Language + Category badges
  - Action toolbar (Edit, Delete, Share, Copy)
- Code block with syntax highlighting:
  - Full-width, p-6, rounded-lg
  - Line numbers on left
  - Copy button top-right
- Metadata grid below (grid-cols-2, gap-4):
  - Tags, Version compatibility, Date created/modified
  - Usage examples
  - Notes/description (prose format)

**Command List View**:
- Compact list items (not cards):
  - Single row layout: Icon | Title | Language | Category | Tags | Actions
  - h-12 row height, px-4 padding
  - Alternating row backgrounds for scanability
  - Sortable column headers

**Empty States**:
- Centered content (max-w-md, mx-auto, text-center)
- Large icon (Heroicons, h-16, mb-4)
- Heading + description (mb-6)
- Call-to-action button

### Overlays & Modals

**Command Editor Modal**:
- Full-screen on mobile, centered (max-w-3xl) on desktop
- Header: Title + Close button (h-16, px-6, border-bottom)
- Content area: Scrollable form (p-6)
- Footer: Action buttons (px-6, py-4, border-top, sticky bottom)

**Confirmation Dialogs**:
- Small centered modal (max-w-sm)
- Icon + message + button group
- Overlay with backdrop blur

**Filter Panel (Mobile)**:
- Slide-in from right
- Full height, w-80
- Same content as desktop sidebar
- Apply/Reset buttons at bottom

### Authentication UI

**Login Screen**:
- Centered card (max-w-md, p-8)
- Logo/branding centered (mb-8)
- "Login with Replit" primary button
- Divider with "or" text
- API token input for desktop clients
- Helper text about desktop authentication

**Sync Status Indicator**:
- Small badge in header
- Icon + text (synced/syncing/offline)
- Dropdown showing last sync time
- Manual sync trigger button

---

## Icons

**Library**: Heroicons (via CDN)
**Common Icons**:
- Navigation: menu, x, chevron-down, chevron-right
- Actions: plus, pencil, trash, copy, share
- Status: check-circle, clock, cloud, wifi
- Search: magnifying-glass, filter, tag
- Code: code-bracket, command-line

---

## Responsive Behavior

**Breakpoints**:
- Mobile: < 768px (md)
- Tablet: 768px - 1024px (md-lg)
- Desktop: > 1024px (lg+)

**Mobile Adaptations**:
- Sidebar becomes hamburger menu
- Command cards: grid-cols-1 (full width)
- Search bar: Full width in header
- Floating action button for quick add
- Bottom navigation bar with key actions
- Reduced padding: p-4 instead of p-6

**Desktop Enhancements**:
- Persistent sidebar navigation
- Three-column command grid
- Keyboard shortcuts (display hints on hover)
- Larger code preview areas
- Multi-select capabilities for batch operations

---

## Animations

**Minimal Motion Philosophy**: Animations only for clarity, never decoration

**Permitted Animations**:
- Modal/drawer enter/exit: 200ms ease
- Dropdown menus: 150ms ease
- Hover state transitions: 100ms ease
- Loading states: Subtle pulse on skeleton screens
- Toast notifications: Slide in from top

**No Animations**:
- Scroll-triggered effects
- Page transitions
- Parallax
- Decorative motion

---

## Images

**No Hero Images**: This is a utility application - no marketing hero section needed

**Image Usage**:
- User avatars: rounded-full, h-8 w-8 in header
- Empty state illustrations: Simple line art (max h-32)
- Language logos: Small icons (h-6 w-6) in badges and filters

**Approach**: Predominantly icon-based interface with minimal imagery to maintain focus on code content