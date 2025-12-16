# Energy Management Dashboard - How It Works

## Overview

The Energy Management Dashboard is a React-based web application designed to monitor and manage energy systems across multiple sites. It provides real-time power monitoring, alarm management, energy reporting, and maintenance ticket tracking.

## Architecture

### Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **State Management**: Redux Toolkit
- **Data Fetching**: TanStack Query (React Query)
- **Routing**: React Router DOM v6
- **UI Components**: Radix UI + shadcn/ui
- **Styling**: Tailwind CSS
- **Charts**: Apache ECharts (via echarts-for-react)
- **Theme Management**: next-themes

### Project Structure

```
src/
├── components/          # React components
│   ├── dashboard/      # Dashboard-specific components
│   ├── layout/         # Layout components (Sidebar, DashboardLayout)
│   ├── site/           # Site detail page components
│   └── ui/             # Reusable UI components (shadcn/ui)
├── pages/              # Page components
│   ├── Index.tsx       # Main dashboard page
│   ├── SiteDetails.tsx # Individual site details page
│   └── NotFound.tsx    # 404 page
├── store/              # Redux store configuration
│   ├── slices/         # Redux slices (state management)
│   └── hooks.ts        # Typed Redux hooks
├── services/           # API services
├── hooks/              # Custom React hooks
└── lib/                # Utility functions
```

## Core Features

### 1. Real-Time Power Monitoring

**Location**: `src/components/dashboard/LiveChart.tsx`

- Displays live active and reactive power data in real-time
- Uses polling mechanism to fetch data every 60 seconds
- Shows up to 100 data points on the chart
- Features:
  - Start/Stop polling controls
  - Live indicator when polling is active
  - Current power values display
  - Smooth animated line charts with area fills

**Data Flow**:
1. Component mounts → Automatically starts polling
2. `usePolling` hook triggers `fetchLivePowerData` every 60 seconds
3. Redux action generates mock sinusoidal power data
4. Chart updates with new data points
5. Oldest data points are removed when exceeding 100 points

### 2. Alarm Management

**Location**: `src/components/dashboard/AlarmsTable.tsx`, `src/store/slices/alarmSlice.ts`

- Displays active alarms from all sites
- Features:
  - Server-side search filtering
  - Favorite alarms (star/unstar)
  - Filter by favorites only
  - Severity-based color coding (site-down, critical, major, minor)
  - Alarm details: site name, event, region, project, elapsed time, tags

**Data Flow**:
1. Component loads → Dispatches `fetchAlarms` action
2. API service (`alarmApi.ts`) filters mock data based on search term
3. Results stored in Redux state
4. Table displays filtered alarms
5. User interactions (search, favorite) update Redux state

### 3. Site Details View

**Location**: `src/pages/SiteDetails.tsx`

Each site has its own detailed view accessible via `/site/:id` route.

**Features**:

#### Alarm Summary
- Quick overview of alarm counts by severity
- Color-coded badges for each severity level

#### Site Information
- Site name, location, and operating mode
- Site selector dropdown to switch between sites
- Operating modes: Grid Following, Microgrid, Standalone

#### Energy Report
- 30-day historical energy data
- Stacked bar chart showing Solar vs Grid energy
- Total energy calculations
- Date range: Last 30 days

#### Alarm History
- Historical alarms for the specific site
- Searchable and filterable table
- Pagination support

#### Maintenance Tickets
- Create new work orders/tickets
- View existing tickets for the site
- Ticket drawer for creating tickets
- Tickets list with status tracking

**Data Flow**:
1. Route parameter (`:id`) extracted
2. `fetchSiteData` action dispatched with site ID
3. Mock data generated based on site ID (seeded for consistency)
4. Energy data, alarm summary, and site info loaded
5. Components render with site-specific data

### 4. State Management (Redux)

The app uses Redux Toolkit for centralized state management with four main slices:

#### Power Slice (`powerSlice.ts`)
- Manages live power data
- Handles polling state
- Stores chart data points
- Current power values (active/reactive)

#### Alarm Slice (`alarmSlice.ts`)
- Stores all alarms
- Manages search functionality
- Handles favorites
- Filtered alarms list

#### Site Slice (`siteSlice.ts`)
- Current site information
- Energy statistics (30-day history)
- Alarm summary for current site
- Operating mode management

#### Maintenance Slice (`maintenanceSlice.ts`)
- Work orders/tickets
- Ticket creation and management

### 5. Data Polling

**Location**: `src/hooks/usePolling.ts`

Custom hook that manages periodic data fetching:

- Configurable interval (default: 60 seconds)
- Immediate execution option
- Start/Stop controls
- Automatic cleanup on unmount
- Prevents memory leaks with mounted ref

**Usage**:
```typescript
const { startPolling, stopPolling, isPolling } = usePolling(fetchData, {
  interval: 60000,
  immediate: true,
});
```

### 6. Mock Data System

Since this is a demo application, it uses mock data:

- **Alarms**: Predefined list in `alarmApi.ts` with 10 sample alarms
- **Power Data**: Generated sinusoidal waves with random variations
- **Site Data**: Seeded random generation for consistent data per site
- **Energy Data**: 30-day historical data generated per site

All mock APIs simulate network delays (200-400ms) to mimic real API behavior.

## Component Architecture

### Layout Components

#### DashboardLayout
- Wraps all pages with consistent layout
- Includes sidebar navigation
- Header with breadcrumbs
- Responsive design

#### Sidebar
- Fixed left sidebar
- Navigation links
- Theme toggle
- Mobile-responsive

### Dashboard Components

#### LiveChart
- Real-time power monitoring
- ECharts integration
- Polling controls
- Responsive chart sizing

#### AlarmsTable
- Searchable alarm list
- Favorite functionality
- Server-side filtering simulation
- Severity indicators

### Site Components

#### EnergyChart
- 30-day energy report
- Stacked bar chart
- Solar and Grid energy breakdown
- Total energy calculations

#### AlarmSummary
- Quick alarm overview
- Severity-based counts
- Color-coded badges

#### AlarmHistory
- Site-specific alarm history
- Search and filter
- Pagination

#### TicketDrawer
- Create maintenance tickets
- Form-based ticket creation
- Site association

#### TicketsList
- Display existing tickets
- Status tracking
- Site filtering

## Routing

The app uses React Router for navigation:

- `/` - Main dashboard (Index page)
- `/site/:id` - Site details page
- `*` - 404 Not Found page

## Theme System

- Uses `next-themes` for theme management
- Supports dark/light modes
- System preference detection
- Theme persistence in localStorage
- All components adapt to theme changes

## Responsive Design

- Mobile-first approach
- Breakpoints handled via Tailwind CSS
- Custom `useIsMobile` hook for conditional rendering
- Responsive charts and tables
- Adaptive sidebar (collapsed on mobile)

## Data Flow Summary

1. **User Action** → Component dispatches Redux action
2. **Redux Action** → Calls async thunk or reducer
3. **API Service** → Simulates API call with mock data
4. **State Update** → Redux state updated
5. **Component Re-render** → UI updates with new data

## Key Design Patterns

1. **Container/Presentational**: Pages are containers, components are presentational
2. **Custom Hooks**: Reusable logic extracted to hooks (`usePolling`, `useDebounce`)
3. **Redux Async Thunks**: All async operations handled via thunks
4. **Component Composition**: Small, focused components composed together
5. **Type Safety**: Full TypeScript coverage for type safety

## Performance Optimizations

- React.memo for expensive components
- useMemo for computed values (chart options)
- useCallback for event handlers
- Debounced search inputs
- Efficient Redux selectors
- Chart data limited to 100 points

## Future Enhancements (Potential)

- Real API integration
- WebSocket support for real-time updates
- User authentication
- Role-based access control
- Export functionality (PDF, CSV)
- Advanced filtering and sorting
- Historical data analysis
- Alert notifications
- Multi-site comparison views

