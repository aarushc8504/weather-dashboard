'use strict';

// ── Auth guard ──────────────────────────────────────────────
const currentUser = sessionStorage.getItem('nimbus_user');
if (!currentUser) {
  window.location.href = 'index.html';
}

document.getElementById('userGreeting').textContent = `Hi, ${currentUser}`;
document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('nimbus_user');
  window.location.href = 'index.html';
});

// ── Config ─────────────────────────────────────────────────
// Uses Open-Meteo (free, no API key required) + Open-Meteo Geocoding API
// Open-Meteo: https://open-meteo.com/
const GEO_URL  = 'https://geocoding-api.open-meteo.com/v1/search';
const WX_URL   = 'https://api.open-meteo.com/v1/forecast';

// WMO weather interpretation codes → label + icon emoji
const WMO = {
  0:  ['Clear sky', '☀️'],
  1:  ['Mainly clear', '🌤️'],
  2:  ['Partly cloudy', '⛅'],
  3:  ['Overcast', '☁️'],
  45: ['Fog', '🌫️'],
  48: ['Freezing fog', '🌫️'],
  51: ['Light drizzle', '🌦️'],
  53: ['Drizzle', '🌦️'],
  55: ['Heavy drizzle', '🌧️'],
  61: ['Light rain', '🌧️'],
  63: ['Rain', '🌧️'],
  65: ['Heavy rain', '🌧️'],
  71: ['Light snow', '🌨️'],
  73: ['Snow', '🌨️'],
  75: ['Heavy snow', '❄️'],
  77: ['Snow grains', '❄️'],
  80: ['Light showers', '🌦️'],
  81: ['Showers', '🌧️'],
  82: ['Heavy showers', '⛈️'],
  85: ['Snow showers', '🌨️'],
  86: ['Heavy snow showers', '❄️'],
  95: ['Thunderstorm', '⛈️'],
  96: ['Thunderstorm + hail', '⛈️'],
  99: ['Thunderstorm + heavy hail', '⛈️'],
};

function interpretWMO(code) {
  return WMO[code] ?? ['Unknown', '🌡️'];
}

// ── DOM refs ───────────────────────────────────────────────
const searchForm     = document.getElementById('searchForm');
const cityInput      = document.getElementById('cityInput');
const searchError    = document.getElementById('searchError');
const currentCard    = document.getElementById('currentCard');
const forecastSection = document.getElementById('forecastSection');
const emptyState     = document.getElementById('emptyState');
const loadingEl      = document.getElementById('loading');

// ── Helpers ────────────────────────────────────────────────
function showLoading() {
  emptyState.hidden    = true;
  currentCard.hidden   = true;
  forecastSection.hidden = true;
  loadingEl.hidden     = false;
}

function hideLoading() {
  loadingEl.hidden = true;
}

function setError(msg) {
  searchError.textContent = msg;
}

function clearError() {
  searchError.textContent = '';
}

function formatDay(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function shortDay(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

// ── Geocoding ─────────────────────────────────────────────
async function geocode(cityName) {
  const params = new URLSearchParams({ name: cityName, count: 1, language: 'en', format: 'json' });
  const res = await fetch(`${GEO_URL}?${params}`);
  if (!res.ok) throw new Error('Geocoding service unavailable.');
  const data = await res.json();
  if (!data.results?.length) throw new Error(`City "${cityName}" not found. Try a different name.`);
  return data.results[0]; // { name, country, latitude, longitude, timezone }
}

// ── Weather fetch ─────────────────────────────────────────
async function fetchWeather(lat, lon, timezone) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    timezone,
    current: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'visibility',
      'weather_code',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
    ].join(','),
    forecast_days: 4, // today + 3 ahead
    wind_speed_unit: 'kmh',
  });
  const res = await fetch(`${WX_URL}?${params}`);
  if (!res.ok) throw new Error('Weather service unavailable.');
  return res.json();
}

// ── Render current ────────────────────────────────────────
function renderCurrent(location, wx) {
  const c = wx.current;
  const [label] = interpretWMO(c.weather_code);

  document.getElementById('cityName').textContent =
    `${location.name}, ${location.country}`;

  document.getElementById('currentDate').textContent =
    new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  document.getElementById('currentTemp').textContent =
    Math.round(c.temperature_2m);

  document.getElementById('currentDesc').textContent = label;

  // Icon as large emoji in an <img>-like element (we use a span overlay)
  const iconEl = document.getElementById('currentIcon');
  const [, emoji] = interpretWMO(c.weather_code);
  // Render emoji as canvas-less SVG to keep <img> semantics
  iconEl.src = emojiToSVGDataURI(emoji);
  iconEl.alt = label;

  document.getElementById('humidity').textContent  = `${c.relative_humidity_2m}%`;
  document.getElementById('wind').textContent      = `${Math.round(c.wind_speed_10m)} km/h`;
  document.getElementById('feelsLike').textContent = `${Math.round(c.apparent_temperature)}°C`;
  document.getElementById('visibility').textContent =
    c.visibility >= 1000
      ? `${(c.visibility / 1000).toFixed(1)} km`
      : `${c.visibility} m`;

  currentCard.hidden = false;
}

// ── Render forecast ───────────────────────────────────────
function renderForecast(wx) {
  const grid = document.getElementById('forecastGrid');
  grid.innerHTML = '';

  // Skip index 0 (today), take next 3
  const days  = wx.daily.time.slice(1, 4);
  const codes = wx.daily.weather_code.slice(1, 4);
  const highs = wx.daily.temperature_2m_max.slice(1, 4);
  const lows  = wx.daily.temperature_2m_min.slice(1, 4);

  days.forEach((date, i) => {
    const [label, emoji] = interpretWMO(codes[i]);
    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
      <p class="forecast-card__day">${shortDay(date)}</p>
      <img class="forecast-card__icon" src="${emojiToSVGDataURI(emoji)}" alt="${label}" />
      <p class="forecast-card__desc">${label}</p>
      <div class="forecast-card__temps">
        <span class="temp-high">${Math.round(highs[i])}°</span>
        <span class="temp-low">${Math.round(lows[i])}°</span>
      </div>
    `;
    grid.appendChild(card);
  });

  forecastSection.hidden = false;
}

// ── Emoji → SVG data URI helper ───────────────────────────
function emojiToSVGDataURI(emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <text y="52" font-size="52" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// ── Search handler ────────────────────────────────────────
searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  const city = cityInput.value.trim();
  if (!city) {
    setError('Enter a city name to search.');
    return;
  }

  showLoading();

  try {
    const location = await geocode(city);
    const wx = await fetchWeather(location.latitude, location.longitude, location.timezone);

    hideLoading();
    renderCurrent(location, wx);
    renderForecast(wx);
  } catch (err) {
    hideLoading();
    emptyState.hidden = false;
    setError(err.message || 'Could not fetch weather. Try again.');
  }
});