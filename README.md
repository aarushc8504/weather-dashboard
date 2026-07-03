# Nimbus — Weather Dashboard

Mini-project for web development course evaluation.

## Tech Stack

- Semantic HTML5
- CSS3 (custom properties, grid, flexbox, backdrop-filter)
- Vanilla JavaScript (ES2022, no frameworks)
- Open-Meteo API (free, no API key required)
- Git + GitHub

## Project Structure

```
weather-dashboard/
├── index.html          # Login page
├── dashboard.html      # Main weather dashboard
├── users.json          # User credentials (fetched via JS)
├── css/
│   ├── login.css
│   └── dashboard.css
└── js/
    ├── login.js        # Auth logic + fetch users.json
    └── dashboard.js    # Weather fetch + DOM manipulation
```

## Setup

1. Clone the repo and open `index.html` via a local server:

   ```bash
   # Using Python
   python -m http.server 5500

   # Using Node
   npx serve .

   # Using VS Code Live Server extension — just click "Go Live"
   ```

   > **Note:** Must be served (not opened as file://) so `fetch('users.json')` works.

2. Login with either demo account:
   - `admin` / `password123`
   - `student` / `jsbasiç2026`

3. Search any city to see live weather + 3-day forecast.

## APIs Used

| API | Purpose | Key required |
|-----|---------|-------------|
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | City → lat/lon | No |
| [Open-Meteo Forecast](https://open-meteo.com/en/docs) | Weather data | No |

## Recommended Git Commit Sequence

```bash
git init
git add .
git commit -m "chore: initial project scaffold"

# After login page HTML + CSS done:
git add index.html css/login.css
git commit -m "feat: login page layout and styles"

# After login.js done:
git add js/login.js users.json
git commit -m "feat: auth logic – fetch users.json and validate credentials"

# After dashboard HTML + CSS done:
git add dashboard.html css/dashboard.css
git commit -m "feat: dashboard layout – current weather card and forecast grid"

# After dashboard.js geocoding works:
git add js/dashboard.js
git commit -m "feat: geocoding – resolve city name to lat/lon via Open-Meteo"

# After full weather fetch + render works:
git commit -m "feat: weather fetch – display current conditions and 3-day forecast"

# After any polish/fixes:
git commit -m "fix: mobile responsive layout for forecast grid"
git commit -m "style: add loading state and error handling"
```

Push to GitHub:

```bash
git remote add origin https://github.com/YOUR_USERNAME/weather-dashboard.git
git branch -M main
git push -u origin main
```
## Future Improvements
- Add hourly weather forecast.