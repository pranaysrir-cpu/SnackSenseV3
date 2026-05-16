# NutriScan — AI Nutrition Assistant

Source files for the NutriScan app. Drop into a fresh fullstack webapp template and install deps.

## Stack
- Express + Vite + React + Tailwind CSS v3
- shadcn/ui + TanStack Query
- wouter (hash routing) + Recharts
- Dark-only, mobile-first design

## Key design tokens (see client/src/index.css)
- Background: #0A0E1A · Surface: #141927 · Elevated: #1E2438
- Protein gradient: #6C5CE7 → #A66BFF
- Carbs gradient: #00B4D8 → #48E5C2
- Fat gradient: #F7971E → #FFD200
- Calories gradient: #FF6B6B → #FF8E53
- Inter font, tabular-nums on all numbers
- Glassmorphism: 24px blur + 8% white fill
- Spring ease for ring: cubic-bezier(0.34, 1.56, 0.64, 1)

## Pages
- `/` — Home (Today View): hero calorie ring + macro trio + meal timeline + habit chips + FAB
- `/analyze` — Scan Result / Meal Editor with bounding boxes and confidence badges
- `/trends` — Adherence charts, weight trend, quality score, habit correlation
- `/coach` — AI insight card stream (protein, adherence, patterns, habits)
- `/planner` — Weekly meal planner
- `/profile` — Goal sliders, settings

Free forever — no subscriptions, no paywalls.
