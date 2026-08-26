# Fleet Tracker - Frontend

A modern React/Next.js web application for truck fleet tracking and maintenance management.

## Features

### Driver View (Mobile-Friendly)
- View all available trucks in the fleet
- Claim/check-out a truck for your shift
- Toggle truck status between "Operational" and "Down"
- Search and filter trucks by availability
- Release truck when shift ends

### Admin Dashboard (Desktop-Friendly)
- Overview dashboard with fleet statistics
- View all 30 trucks with sortable table
- Real-time status monitoring
- Comprehensive maintenance log archive with:
  - Full-text search
  - Filter by truck, mechanic, and date range
  - Cost and labor hour summaries
  - Paginated results

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Date Utilities**: date-fns
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18.x or later
- npm, yarn, or pnpm

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

### Development Server

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Routes

| Route | Description |
|-------|-------------|
| `/` | Home page with portal selection |
| `/driver` | Driver view (mobile-optimized) |
| `/admin` | Admin dashboard (desktop-optimized) |

### Build for Production

```bash
npm run build
npm run start
```

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   └── page.tsx        # Admin dashboard
│   │   ├── driver/
│   │   │   └── page.tsx        # Driver view
│   │   ├── globals.css         # Global styles
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Home page
│   ├── components/
│   │   ├── MaintenanceLogTable.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── TruckCard.tsx
│   │   └── TruckTable.tsx
│   └── lib/
│       ├── mock-data.ts        # Mock data generators
│       └── types.ts            # TypeScript interfaces
├── public/
├── tailwind.config.ts
├── tsconfig.json
├── next.config.js
├── postcss.config.js
└── package.json
```

## Mock Data

The application uses mock data generators (`src/lib/mock-data.ts`) to simulate:
- 30 trucks with varying statuses
- Multiple drivers
- Maintenance log history with random entries

This allows for testing and demonstration without a backend connection.

## Customization

### Colors

The color scheme is defined in `tailwind.config.ts`. The app uses:
- **Primary**: Blue tones for primary actions
- **Success**: Green for operational status
- **Danger**: Red for down/error states
- **Warning**: Amber for attention items

### Components

All UI components are in `src/components/` and can be customized:
- `StatusBadge`: Displays truck status (operational/down)
- `TruckCard`: Mobile-friendly truck display card
- `TruckTable`: Desktop sortable truck table
- `MaintenanceLogTable`: Searchable maintenance archive
