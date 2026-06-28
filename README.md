# MeLearn — Interactive Study Planner

MeLearn is a modern, modular, single-page application (SPA) built with Vue 3, Vite, and Tailwind CSS. It parses schedule templates (HTML files containing a `WEEKS` data array) and renders them as beautiful, interactive study planners with persistent checklist progress.

## Key Features

- **Automated Directory Scan**: Drop any schedule `.html` file into the `schedules/` folder, and Vite's eager glob importer will automatically parse it, list it, and style it inside the dashboard.
- **Dynamic HTML Import**: Click "Import Schedule" inside the UI to load and parse any schedule HTML file in real-time, storing it directly in your browser's workspace.
- **Persistent Tracking**: Progress and checklist items are tracked independently in `localStorage` per schedule file.
- **Clean and Premium Aesthetic**: Supports system light/dark modes with customized HSL palettes, smooth micro-animations, readable font scales (Inter and Outfit), and responsive panels.
- **Dynamic Hours Aggregator**: Automatically computes and tallies weekday, weekend, and total targeted hours based on actual weekly schedule blocks.

## Directory Structure

```
MeLearn/
├── index.html                  # Main SEO-optimized entrypoint
├── schedules/                  # Drop your static schedule HTML files here
│   └── odoo_mastery_4h_weekdays.html
├── src/
│   ├── App.vue                 # Core App layout & workspace states
│   ├── main.js                 # App initialization
│   ├── style.css               # Tailwind CSS integration & custom variables
│   ├── components/
│   │   ├── Sidebar.vue         # Schedule lists, deletion, and file uploads
│   │   ├── ScheduleDetails.vue # Tabbed weeks view, checklists, and hour trackers
│   │   └── StatsCard.vue       # KPI components for statistics
│   └── utils/
│       └── parser.js           # Safe bracket-matching JavaScript array parser
├── vite.config.js              # Vite configuration (Vue & Tailwind plugins)
└── package.json                # Project dependencies
```

## Running Locally

1. Install project dependencies:
   ```bash
   npm install
   ```

2. Start the hot-reloading development server:
   ```bash
   npm run dev
   ```

3. Open the displayed local URL (usually `http://localhost:5173`) in your browser.

## Reusing for New Schedules

To reuse this app for another plan, simply format the schedule's script similarly:
1. It must contain a `<script>` tag.
2. Inside, define `const WEEKS = [ ... ];` where each item matches the week structure (weekdaySchedule, weekendSchedule, sections, and items).
3. Place this `.html` file inside the `schedules/` folder (for automatic static loading) or drag/select it inside the app's upload panel (for browser-only importing).
