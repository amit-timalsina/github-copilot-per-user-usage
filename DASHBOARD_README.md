# GitHub Copilot Usage Dashboard

A Next.js dashboard to analyze GitHub Copilot usage data and identify active and inactive users across your organization.

## Features

- 📊 **Overview Dashboard**: Key metrics at a glance
- 👥 **User Analysis**: Categorize users by engagement level
- 📈 **Analytics Charts**: Visualize usage patterns
- 📤 **Data Export**: Export filtered user data to CSV

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Run the development server
```bash
npm run dev
```

### 3. Open the dashboard
Navigate to [http://localhost:3000](http://localhost:3000)

### 4. Upload your data
- Get JSONL export from GitHub Enterprise (Copilot → Usage)
- Drag and drop the file into the dashboard
- Optionally enter total licensed users count

## Usage

See the parent directory for detailed documentation:
- [COPILOT_DATA_STRUCTURE.md](../COPILOT_DATA_STRUCTURE.md) - Data format reference
- [ANALYSIS_PLAN.md](../ANALYSIS_PLAN.md) - Full analysis plan

## Tech Stack

- Next.js 14 + TypeScript
- Tailwind CSS + shadcn/ui
- Recharts for data visualization

## Project Structure

```
copilot-dashboard/
├── app/              # Next.js pages
├── components/       # React components
├── lib/              # Utilities and data processing
├── types/            # TypeScript definitions
└── public/           # Static assets
```

## Building for Production

```bash
npm run build
npm start
```
