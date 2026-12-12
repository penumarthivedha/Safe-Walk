# Safe-Walk: Crime, Streetlight & Crowd-Aware Night Route Navigator

> Built for **HackOdisha 6.0** — helping pedestrians choose well-lit, active, and lower-risk walking paths at night instead of blindly following the shortest distance.

---

## 1. Problem Statement

Conventional navigation apps optimize purely for shortest distance or travel time. At night, however, the geographically fastest path often cuts through unlit lanes, isolated shortcuts, or areas with recent safety incidents—exposing pedestrians to unnecessary risk when well-lit, populated streets are only a short detour away.

## 2. Our Solution

**Safe-Walk** compares two paths side by side on an interactive map so pedestrians can make an informed choice before they walk:

- **Red Route (Fastest):** Minimizes physical distance.
- **Green Route (Safest):** Balances distance against street lighting, reported incidents, and active roadside presence, displaying a comparative **safety score** alongside distance and estimated walking time.
- **Community Hazard Reporting:** Pedestrians can drop local hazard reports (such as broken streetlights or suspicious activity) directly onto road segments, dynamically updating route weights in real time.

## 3. The Algorithm

Safe-Walk models the street network as a weighted graph and evaluates every road segment `e` with a multi-criteria edge cost clamped to at least half the edge distance:

```text
Cost(e) = max(0.5 * distance, distance + alpha * darkness + beta * normalized_crime_score + incident_penalty - gamma * safe_amenity_bonus)
```

- **`distance`**: Segment length in meters.
- **`darkness`** (`alpha`): `1` if unlit, `0` if lit.
- **`normalized_crime_score`** (`beta`): Normalized crime score for the segment.
- **`incident_penalty`**: A fixed penalty for user-reported incidents within 100 m (by incident type).
- **`safe_amenity_bonus`** (`gamma`): Safe amenity bonus (open shop and pharmacy).

Using **multi-label Dijkstra with a min-heap** running directly in the browser, Safe-Walk computes the fastest route (weighted by `distance` alone) and the safest route (weighted by `Cost(e)` subject to a **30% maximum detour limit** over the fastest path) in milliseconds with zero backend round-trips, then derives each route's **safety score** for clear side-by-side comparison.

## 4. Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, plain JavaScript
- **Mapping:** Leaflet with hand-built demo routing data (34 landmarks, 60 road connections) with manually assigned lighting, shop, pharmacy and crime-score values, displayed over an OpenStreetMap background
- **Persistence:** Browser `localStorage` for community hazard reports
- **Deployment:** Vercel

## 5. How the Data Works

- The NIT Rourkela area map uses **hand-built demo routing data (34 landmarks, 60 road connections) with manually assigned lighting, shop, pharmacy and crime-score values, displayed over an OpenStreetMap background**.
- These manually assigned values are **illustrative demo data** designed to demonstrate safety-aware routing—they do **not** represent live feeds or official police/crime data.
- Community hazard reports submitted in the app are stored locally in the user's browser via `localStorage` and factored into subsequent route calculations.

## 6. Limitations and Next Steps

Safe-Walk is a **navigation aid and safety guide, not a guarantee of personal safety**. Pedestrians should always rely on situational awareness and official local advisories.

**Next Steps for Real-World Deployment:**
- Integrate municipal streetlight telemetry and verified city infrastructure datasets.
- Add backend persistence with moderation and verification workflows for community reports.
- Expand graph coverage beyond the NIT Rourkela demo zone to full city-wide pedestrian networks with time-of-day weighting.

## 7. Sponsor Tools

- **ArgosX:** Security scan of the live site. Score: 97/100, as shown in the ArgosX report.
- **Graphify:** Knowledge graph and wiki of the repo. The generated files are committed in [GRAPH_REPORT.md](https://github.com/penumarthivedha/Safe-Walk/blob/main/GRAPH_REPORT.md).
- **Livefolio:** SafeWalk published as a portfolio project: https://penumarthivedha.livefolio.me.
- **Fueler:** SafeWalk published as a proof-of-work entry: https://fueler.io/vedha_/safe-walk-night-route-safety-navigator.

## 8. Team & Setup

### Team
- **Laxmi**
- **Niharika**
- **Charishma**
- **Vedha**
- **Rajesh**

### Local Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser to launch Safe-Walk.
