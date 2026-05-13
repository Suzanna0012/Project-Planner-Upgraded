# SJ Project Planner Agent

Agentic AI for Task Decomposition & Project Tracking

SJ Project Planner is an intelligent project management tool that bridges the gap between high-level goals and actionable execution. Using a specialized agentic workflow, it transforms simple project descriptions into comprehensive, time-estimated roadmaps.

## Key Features

- Agentic Task Decomposition: Uses LLM intelligence to break down complex project goals into logical, sequential tasks.

- Real-time Tracking: Dynamic dashboard monitoring project velocity, total labor hours, and completion status.

- Interactive UI: A modern, browser-based frontend built for speed and clarity.

- Smart Estimation: Automated time-to-complete estimates and priority tagging for every generated task.

## Tech Stack

| Component | Technology |
| --- | --- |
| Frontend | React.js (Hooks, Functional Components) |
| Styling | Tailwind CSS |
| Intelligence | Gemini 2.5 Flash via API |
| Icons | Lucide React |
| Animation | Tailwind Animate / CSS Transitions |

## Getting Started

### 1. Prerequisites

- Node.js v20.19+ or v22.12+
- Gemini API key

### 2. Installation

This repository is already configured as a Vite React app. From this project folder, install dependencies:

```bash
npm install
```

### 3. Environment Configuration

Do not place API keys directly in source code. Create a local `.env` file from the example file:

```bash
cp .env.example .env
```

Then set your Gemini key in `.env`:

```bash
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

The real `.env` file is ignored by Git so secrets are not committed. Restart the development server after changing environment variables.

### 4. Run the App

```bash
npm run dev
```

Vite will print a local URL, usually:

```bash
http://localhost:5173/
```

Open that URL in your browser to use the planner.

### 5. Build Check

To verify the production build:

```bash
npm run build
```

## Project Structure

```text
.
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── src
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

The running app entry point is `src/App.jsx`. The root `app.js` file contains the original component source kept with the submission assets.

## Security Note

This project uses a Vite frontend environment variable, so the key is no longer hardcoded in the repository. Client-side environment variables are still visible in the built browser bundle. For production, route Gemini requests through a backend API and keep the Gemini key only on the server.

## How It Works

- Input: User enters a project goal, such as "Build a SaaS landing page".
- Analyze: The AI Agent processes the goal through a structured system prompt.
- Generate: The agent returns a JSON object containing titles, descriptions, and time estimates.
- Execute: The user reviews and adds the generated plan to the tracking dashboard.

Note: This project was developed as a hackathon entry to demonstrate the power of agentic workflows in productivity software.
