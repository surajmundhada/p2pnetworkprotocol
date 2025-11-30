# Cyberpunk P2P Network Simulator - Design Guidelines

## Design Approach
**Reference-Based Approach**: Cyberpunk/Sci-Fi aesthetic inspired by hacker terminals, futuristic interfaces, and cyberpunk gaming UIs (think Cyberpunk 2077, Matrix terminals, and tech noir interfaces).

## Core Visual Theme

### Color Palette
- **Primary Background**: Linear gradient from #0f0c29 (deep purple-black) to #302b63 (rich violet)
- **Terminal Text**: Neon Green (#00ff41 or similar bright green) for all terminal/chat content
- **Chart Line - UDP**: Cyan (#00d4ff) for latency metrics
- **Chart Line - TCP**: Red (#ff0055) for throughput metrics
- **Glassmorphism Cards**: Semi-transparent white (rgba(255, 255, 255, 0.05-0.1)) with backdrop blur

### Typography
- **Primary Font**: Monospace font family (Fira Code, JetBrains Mono, or Source Code Pro via Google Fonts)
- **Terminal/Chat**: 14-16px, font-weight 400, letter-spacing slightly increased for that "hacker terminal" feel
- **Headers**: 24-32px, font-weight 600, uppercase for section titles
- **Metrics/Numbers**: 18-22px, font-weight 700, tabular numbers for consistent alignment

## Layout System

### Spacing Primitives
Use Tailwind spacing units: **2, 4, 6, 8, 12, 16** for consistent rhythm throughout the application.

### Grid Structure
**Two-Column Layout** (Desktop):
- Left Column (45% width): Stacked chat terminal and file upload progress sections
- Right Column (55% width): Full-height real-time chart visualization
- Mobile: Stack vertically with chart last

## Component Library

### Glassmorphism Cards
- Background: `rgba(255, 255, 255, 0.08)`
- Border: 1px solid `rgba(255, 255, 255, 0.18)`
- Border radius: 16px
- Backdrop filter: blur(12px)
- Box shadow: 0 8px 32px rgba(0, 0, 0, 0.4)
- Padding: p-6 to p-8

### Hacker Terminal Chat Box (UDP)
- Full glassmorphism card treatment
- Scrollable message area with fixed height (400-500px)
- Messages displayed in neon green monospace text
- Each message includes timestamp in dimmed green
- Input field at bottom with neon green border on focus
- Scan line animation effect (subtle horizontal line moving top to bottom)
- Auto-scroll to latest message

### File Upload Progress Bar (TCP)
- Glassmorphism card below chat terminal
- Progress bar with animated neon gradient fill
- Display: filename, percentage, throughput in Mbps
- Chunked upload visualization with individual segment indicators
- Encryption status indicator (locked icon with green glow when active)

### Real-Time Chart (Chart.js)
- Full-height glassmorphism container
- Dark transparent background for chart area
- Grid lines in rgba(255, 255, 255, 0.1)
- Dual Y-axes: Left for latency (ms), Right for throughput (Mbps)
- Legend positioned top-right with colored indicators
- Cyan line (2px width) for UDP latency with glow effect
- Red line (2px width) for TCP throughput with glow effect
- X-axis shows time progression
- Animated line drawing as data arrives

### Metrics Display Panels
- Small glassmorphism cards showing current stats
- Large numbers in neon colors (green for UDP, red for TCP)
- Labels in muted white
- Positioned above or beside main chart

### Buttons & Controls
- Primary buttons: Glassmorphism with neon green border, green text
- Hover state: Brighter glow, slight scale transform
- "Send Message" button for UDP chat
- "Upload File" button for TCP transfer
- "Clear Terminal" utility button

## Animations

### Terminal Effects
- Cursor blink animation in chat input
- Message appear with subtle fade-in and slide-up
- Scan line animation across terminal (3-4 second loop, 2px height, subtle green glow)

### Chart Animations
- Smooth line drawing as new data points arrive
- Subtle pulse on data point indicators
- Fade transition when updating metrics

### Loading States
- File upload: Animated progress bar fill with shimmer effect
- Data transmission: Pulsing encryption icon

## Accessibility
- Maintain 4.5:1 contrast ratio for neon green text on dark backgrounds
- All interactive elements keyboard accessible
- ARIA labels for chart data points and status indicators

## Images
**No hero image required** - this is a utility/dashboard application. The cyberpunk gradient background and glassmorphism effects create the atmospheric visual impact without needing additional imagery.

## Critical Implementation Notes
- Bootstrap 5 dark theme as base framework
- All cards use consistent glassmorphism treatment
- Monospace fonts throughout for technical/terminal aesthetic
- Real-time updates via Socket.IO with smooth transitions
- Chart updates every 100-500ms for live feel without performance impact
- Encryption indicators always visible to emphasize security layer
- Terminal scrolls smoothly, maintains last 50-100 messages