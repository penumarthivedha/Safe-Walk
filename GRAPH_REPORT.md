# Graph Report - Safe-Walk  (2026-12-13)

## Corpus Check
- Corpus is ~10,903 words - fits in a single context window. You may not need a graph.

## Summary
- 145 nodes · 222 edges · 13 communities (11 shown, 2 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Build Dependencies and Scripts
- Application and Incident Management
- Map Rendering and UI Integration
- Safe Route Algorithms
- Project Documentation
- Social Media Icons
- Code Quality Configuration
- Application Favicon
- Vite Logo Assets
- Hero Image Assets
- React Logo Assets

## God Nodes (most connected - your core abstractions)
1. `MinHeap` - 10 edges
2. `App()` - 9 edges
3. `MapView()` - 9 edges
4. `runConstrainedDijkstra()` - 9 edges
5. `getIncidents()` - 8 edges
6. `runDijkstra()` - 7 edges
7. `seedInitialIncidents()` - 7 edges
8. `icons.svg (SVG Icon Sprite Sheet)` - 7 edges
9. `react` - 6 edges
10. `Safe-Walk` - 6 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `MapView()`  [EXTRACTED]
  Safe-Walk/src/App.jsx → Safe-Walk/src/components/MapView.jsx
- `App()` --calls--> `computeSafeWalkRoutes()`  [EXTRACTED]
  Safe-Walk/src/App.jsx → Safe-Walk/src/utils/dijkstra.js
- `SafeWalk HTML Entry (index.html)` --conceptually_related_to--> `Safe-Walk`  [INFERRED]
  Safe-Walk/index.html → Safe-Walk/README.md
- `App()` --calls--> `ReportModal()`  [EXTRACTED]
  Safe-Walk/src/App.jsx → Safe-Walk/src/components/ReportModal.jsx
- `App()` --calls--> `SidebarPanel()`  [EXTRACTED]
  Safe-Walk/src/App.jsx → Safe-Walk/src/components/SidebarPanel.jsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Safe-Walk Client-Side Routing Pipeline** — safe_walk_readme_nit_rourkela_demo_graph, safe_walk_readme_community_hazard_reporting, safe_walk_readme_multi_criteria_edge_cost, safe_walk_readme_multi_label_dijkstra, safe_walk_readme_green_route [EXTRACTED 1.00]

## Communities (13 total, 2 thin omitted)

### Community 0 - "Build Dependencies and Scripts"
Cohesion: 0.10
Nodes (26): autoprefixer, oxlint, postcss, tailwindcss, @types/react, @types/react-dom, vite, @vitejs/plugin-react (+18 more)

### Community 1 - "Application and Incident Management"
Cohesion: 0.15
Nodes (19): App(), LOCATIONS, NITR_CENTER, SAFE_HAVENS, INCIDENT_TYPES, ReportModal(), ReportModalContent(), buildSafestSummary() (+11 more)

### Community 2 - "Map Rendering and UI Integration"
Cohesion: 0.14
Nodes (19): leaflet, lucide-react, react, react-dom, react-leaflet, dependencies, leaflet@^1.9.4, lucide-react@^1.91.0 (+11 more)

### Community 3 - "Safe Route Algorithms"
Cohesion: 0.24
Nodes (9): buildAdjacencyList(), computeSafeWalkRoutes(), dominates(), runConstrainedDijkstra(), runDijkstra(), MinHeap, calculateEdgeSafetyCost(), getDistanceFromIncidentToEdge() (+1 more)

### Community 4 - "Project Documentation"
Cohesion: 0.23
Nodes (10): SafeWalk HTML Entry (index.html), /src/main.jsx Module Script, #root Mount Element, Community Hazard Reporting, Green Route (Safest), HackOdisha 6.0, NIT Rourkela Demo Graph, Red Route (Fastest) (+2 more)

### Community 5 - "Social Media Icons"
Cohesion: 0.25
Nodes (9): clipPath #bluesky-clip (Bluesky Icon Clip Path), Symbol #bluesky-icon (Bluesky SVG Icon, viewBox 0 0 16 17), Symbol #discord-icon (Discord SVG Icon, viewBox 0 0 20 19), Symbol #documentation-icon (Documentation SVG Icon, viewBox 0 0 21 20), Symbol #github-icon (GitHub SVG Icon, viewBox 0 0 19 19), Symbol #social-icon (Social / Community SVG Icon, viewBox 0 0 20 20), icons.svg (SVG Icon Sprite Sheet), Default Vite / React Starter Social & Docs Icon Set (+1 more)

### Community 6 - "Code Quality Configuration"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 7 - "Application Favicon"
Cohesion: 0.40
Nodes (6): Alpha Mask (id=a), Web App Favicon, Base Purple Shape Path (#863bff), SVG Gaussian Blur Filters (b-p), Blurred Glow Ellipses (#ede6ff, #7e14ff, #47bfff), favicon.svg (48x46 SVG icon)

### Community 8 - "Vite Logo Assets"
Cohesion: 0.40
Nodes (6): Vite Build Tool Brand Asset, Adaptive Color Scheme CSS (prefers-color-scheme: dark), Alpha Mask (id=a) and Blurred Glow Ellipses (filters b-p), Vite Lightning Bolt Path (#9135ff), Parenthesis Framing Path (.parenthesis), Vite Logo SVG (vite.svg)

### Community 9 - "Hero Image Assets"
Cohesion: 0.60
Nodes (5): Bottom Isometric Purple Gradient Rounded-Square Slab, Vertical Dashed Corner Alignment Guides, Hero Isometric Stacked Layers Illustration (hero.png), Layered Frontend Template Hero Graphic Motif, Top Isometric Wireframe Rounded-Square Slab

### Community 10 - "React Logo Assets"
Cohesion: 0.50
Nodes (4): React Atom Vector Path (#00D8FF, viewBox 0 0 256 228), React Framework Logo, Iconify Logos Icon Class (iconify iconify--logos), react.svg (SVG Image Asset)

## Knowledge Gaps
- **18 isolated node(s):** `HackOdisha 6.0`, `Route Safety Score`, `#root Mount Element`, `/src/main.jsx Module Script`, `Base Purple Shape Path (#863bff)` (+13 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 46 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Map Rendering and UI Integration` to `Build Dependencies and Scripts`, `Application and Incident Management`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `runConstrainedDijkstra()` (e.g. with `.isEmpty()` and `.pop()`) actually correct?**
  _`runConstrainedDijkstra()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `HackOdisha 6.0`, `Route Safety Score`, `#root Mount Element` to the rest of the system?**
  _18 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Build Dependencies and Scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Should `Application and Incident Management` be split into smaller, more focused modules?**
  _Cohesion score 0.1476923076923077 - nodes in this community are weakly interconnected._
- **Should `Map Rendering and UI Integration` be split into smaller, more focused modules?**
  _Cohesion score 0.13852813852813853 - nodes in this community are weakly interconnected._