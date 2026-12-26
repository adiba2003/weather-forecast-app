# SkyPulse v2 — Smart Atmospheric Weather Studio

A modern, zero-dependency weather forecast web app built with HTML, CSS, and vanilla JavaScript, powered by **Open-Meteo**, **OpenStreetMap Nominatim**, **Leaflet**, and **RainViewer** (no API key required). Includes graceful offline/demo fallback data so it always renders smoothly.

## What's New in v2

- **Universal Multi-Source Location Search**: Combines Open-Meteo Geocoding + OpenStreetMap Nominatim + a built-in directory of **80+ Bangladesh districts, areas (Mirpur, Uttara, Dhanmondi, Gulshan, Savar, Sajek, Kuakata, Saint Martin, Sreemangal) & global cities** with Bangla names and legacy spellings (`Chittagong`, `Comilla`, `Barisal`, `Jessore`, `Bogra`). Supports `Enter` to search, arrow-key navigation, and instant popular/recent dropdown.
- **Interactive Click-Anywhere World Map & Live Rain Radar**: Powered by Leaflet + RainViewer. Click anywhere on the globe to load weather for that exact GPS coordinate, toggle the precipitation radar overlay, and animate past radar frames.
- **Smart Daily Story Briefing**: Natural-language summary of today's range, peak rain window, and air quality advice in English & Bangla.
- **Wind Compass, Gusts, Visibility, Cloud Cover & Moon Phase**: Animated SVG compass with Beaufort scale, wind direction, gusts, visibility, cloud cover, and astronomically computed moon phase + illumination %.
- **Custom Smart Alert Rules**: Set personal Rain %, Heat (°C), and US AQI thresholds with live warning chips and optional browser Notifications.
- **Recent Places History**: Quick-access history saved in `localStorage`.
- **Search Any City in Compare Mode**: Type any location directly inside the Compare modal to face off against the current city.

## All Core Features

- Dynamic Living Sky Canvas (sun glow, golden hour, drifting clouds, rain streaks, lightning flashes, snowfall, fog, stars)
- 24-Hour Time-Travel Scrubber synchronized with sky mood, comfort score, outfit advice, and wind compass
- Smart Activity Windows (Run/Walk, Dry Laundry, Bike Commute, Golden Shot, Outdoor Adda, Water Plants)
- Comfort & Mood Index (0–100) + Dew Point / Muggy Meter
- What to Wear & Carry Advisor
- Instant English / বাংলা toggle + °C / °F toggle
- Ambient Weather Soundscape (Web Audio API, zero external MP3s)
- Interactive 24h SVG Temperature & Rain Curve + 7-Day Expandable Outlook
- Sun & Golden Hour Arc Tracker + Air Quality Shield (US AQI, PM2.5, PM10, O₃, NO₂)
- Shareable PNG Weather Snapshot Card Export

## How to Run

Open `index.html` directly in any modern browser — no build step, `npm install`, or API key required.
