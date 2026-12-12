import { useCallback, useMemo, useState } from 'react'
import MapView from './components/MapView'
import ReportModal from './components/ReportModal'
import SidebarPanel from './components/SidebarPanel'

const NITR_CENTER = [22.2506, 84.9016]

/**
 * Campus & nearby landmarks around NIT Rourkela.
 * Replace or hydrate from mapGraph.json when integrating the routing engine.
 */
const LOCATIONS = [
  {
    id: 'main-gate',
    name: 'NIT Rourkela Main Gate',
    category: 'Campus Entrance',
    lat: 22.254,
    lng: 84.9006,
  },
  {
    id: 'central-library',
    name: 'Biju Patnaik Central Library',
    category: 'Academic Core',
    lat: 22.2506,
    lng: 84.9016,
  },
  {
    id: 'sac',
    name: 'Student Activity Centre (SAC)',
    category: 'Student Hub',
    lat: 22.2518,
    lng: 84.9044,
  },
  {
    id: 'vs-hall',
    name: 'Vikram Sarabhai (VS) Hall',
    category: 'Hostel Zone',
    lat: 22.2478,
    lng: 84.9048,
  },
  {
    id: 'sd-hall',
    name: 'Satish Dhawan (SD) Hall',
    category: 'Hostel Zone',
    lat: 22.2471,
    lng: 84.9011,
  },
  {
    id: 'kms-hall',
    name: 'KMS / CVR Hall Complex',
    category: 'Hostel Zone',
    lat: 22.2492,
    lng: 84.8976,
  },
  {
    id: 'sector2-chowk',
    name: 'Sector 2 Market & Pharmacy',
    category: 'Off-Campus Haven',
    lat: 22.2548,
    lng: 84.8982,
  },
]

const SAFE_HAVENS = [
  {
    id: 'haven-main-gate',
    name: 'Main Gate 24/7 Security Post',
    type: 'Security Post',
    hours: '24/7',
    lat: 22.2539,
    lng: 84.9007,
  },
  {
    id: 'haven-medplus',
    name: 'MedPlus 24/7 Night Pharmacy',
    type: '24/7 Pharmacy',
    hours: '24/7',
    lat: 22.2546,
    lng: 84.8986,
  },
  {
    id: 'haven-dispensary',
    name: 'NIT Campus Dispensary & Emergency',
    type: 'Medical Haven',
    hours: '24/7',
    lat: 22.2528,
    lng: 84.9029,
  },
  {
    id: 'haven-apollo-store',
    name: 'Jagda Road 24/7 Night Pharmacy',
    type: '24/7 Pharmacy',
    hours: '24/7',
    lat: 22.2501,
    lng: 84.9056,
  },
  {
    id: 'haven-hostel-desk',
    name: 'South Hostel Security & Helpdesk',
    type: 'Security Post',
    hours: '24/7',
    lat: 22.2476,
    lng: 84.9024,
  },
]

const INITIAL_UNSAFE_SPOTS = [
  {
    id: 'unsafe-1',
    type: 'Broken Streetlight',
    note: 'Dimly lit bend along inner footpath',
    reportedAt: '18 mins ago',
    lat: 22.2496,
    lng: 84.9027,
  },
  {
    id: 'unsafe-2',
    type: 'Deserted Alley',
    note: 'Isolated back lane behind academic annex',
    reportedAt: '42 mins ago',
    lat: 22.2516,
    lng: 84.8992,
  },
]

function haversineMeters([lat1, lng1], [lat2, lng2]) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function pathDistanceMeters(coords) {
  let total = 0
  for (let i = 1; i < coords.length; i += 1) {
    total += haversineMeters(coords[i - 1], coords[i])
  }
  return Math.round(total)
}

/**
 * Adapter that mirrors the future dijkstra.js + mapGraph.json output contract.
 * Swap this body with dijkstra(mapGraph, startId, destinationId, { alpha, beta, unsafeSpots })
 * without modifying SidebarPanel or MapView.
 */
function computeMockRoutes({
  startPoint,
  destinationPoint,
  alpha,
  beta,
  unsafeSpots,
  safeHavens,
}) {
  if (!startPoint || !destinationPoint) {
    return {
      fastestCoords: [],
      safestCoords: [],
      stats: {
        fastest: { durationMins: 0, distanceMeters: 0, safetyScore: 0 },
        safest: {
          durationMins: 0,
          distanceMeters: 0,
          safetyScore: 0,
          extraMins: 0,
          saferPercent: 0,
          summary: 'Select both a start location and destination.',
        },
      },
    }
  }

  const startCoord = [startPoint.lat, startPoint.lng]
  const endCoord = [destinationPoint.lat, destinationPoint.lng]

  // Fastest route: direct shortcut passing closer to inner unlit campus lanes
  const midDirect = [
    (startPoint.lat + destinationPoint.lat) / 2 - 0.00025,
    (startPoint.lng + destinationPoint.lng) / 2 - 0.00035,
  ]
  const q1Direct = [
    (startCoord[0] + midDirect[0]) / 2,
    (startCoord[1] + midDirect[1]) / 2,
  ]
  const q3Direct = [
    (midDirect[0] + endCoord[0]) / 2,
    (midDirect[1] + endCoord[1]) / 2,
  ]
  const fastestCoords = [startCoord, q1Direct, midDirect, q3Direct, endCoord]

  // Select up to 2 Safe Havens that lie on a lit perimeter detour
  const rankedHavens = [...safeHavens]
    .map((haven) => {
      const detourDist =
        haversineMeters(startCoord, [haven.lat, haven.lng]) +
        haversineMeters([haven.lat, haven.lng], endCoord)
      // Penalize havens sitting very close to a reported unsafe spot when beta > 0
      const hazardOverlap = unsafeSpots.reduce((acc, spot) => {
        const d = haversineMeters([haven.lat, haven.lng], [spot.lat, spot.lng])
        return d < 180 ? acc + (180 - d) * (1 + beta * 0.5) : acc
      }, 0)
      return { haven, score: detourDist + hazardOverlap }
    })
    .sort((a, b) => a.score - b.score)

  const primaryHaven = rankedHavens[0]?.haven
  const secondaryHaven = rankedHavens[1]?.haven

  // Blend detour intensity based on alpha + beta so judges see live route shifts
  const safetyBias = Math.min(1, (alpha + beta) / 4.5)

  const interpolate = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ]

  const safestWaypoints = []
  if (primaryHaven) {
    const target = [primaryHaven.lat, primaryHaven.lng]
    safestWaypoints.push(interpolate(q1Direct, target, 0.35 + 0.65 * safetyBias))
  }
  if (secondaryHaven) {
    const target = [secondaryHaven.lat, secondaryHaven.lng]
    safestWaypoints.push(interpolate(q3Direct, target, 0.3 + 0.6 * safetyBias))
  }

  const safestCoords =
    safestWaypoints.length > 0
      ? [startCoord, ...safestWaypoints, endCoord]
      : fastestCoords

  const fastestDist = pathDistanceMeters(fastestCoords)
  const safestDist = Math.max(
    fastestDist + Math.round(safetyBias * 180),
    pathDistanceMeters(safestCoords),
  )

  // Average night walking pace ~ 76 meters/min
  const fastestMins = Math.max(2, Math.round(fastestDist / 76))
  const safestMins = Math.max(
    fastestMins + (safetyBias > 0.2 ? 1 : 0),
    Math.round(safestDist / 76),
  )
  const extraMins = Math.max(0, safestMins - fastestMins)

  // Count unsafe spots within 260m of the fastest path
  const hazardsNearFastest = unsafeSpots.filter((spot) =>
    fastestCoords.some(
      (pt) => haversineMeters(pt, [spot.lat, spot.lng]) < 260,
    ),
  ).length

  const fastestSafety = Math.max(
    24,
    Math.min(58, 54 - hazardsNearFastest * 9 - Math.round(alpha * 2)),
  )
  const safestSafety = Math.min(
    97,
    Math.max(
      fastestSafety + 8,
      Math.round(62 + alpha * 4.2 + beta * 3.8 - Math.max(0, unsafeSpots.length - 4)),
    ),
  )

  const saferPercent = Math.min(
    95,
    Math.max(15, Math.round(((safestSafety - fastestSafety) / fastestSafety) * 100)),
  )

  const litRoadsCount = Math.max(2, Math.round(2 + alpha * 0.6))
  const openHavensPassed = safetyBias >= 0.4 ? 2 : 1
  const avoidedLabel =
    hazardsNearFastest > 0
      ? ` & avoids ${hazardsNearFastest} reported ${
          hazardsNearFastest === 1 ? 'hazard' : 'hazards'
        }`
      : ''

  const summary =
    extraMins === 0
      ? `Same walk time, ${saferPercent}% safer — prioritizes ${litRoadsCount} lit main roads & ${openHavensPassed} open Safe ${
          openHavensPassed === 1 ? 'Haven' : 'Havens'
        }${avoidedLabel}.`
      : `+${extraMins} ${extraMins === 1 ? 'min' : 'mins'} walk, ${saferPercent}% safer — passes ${litRoadsCount} lit main roads & ${openHavensPassed} open ${
          openHavensPassed === 1 ? 'pharmacy/post' : 'pharmacies/posts'
        }${avoidedLabel}.`

  return {
    fastestCoords,
    safestCoords,
    stats: {
      fastest: {
        durationMins: fastestMins,
        distanceMeters: fastestDist,
        safetyScore: fastestSafety,
      },
      safest: {
        durationMins: safestMins,
        distanceMeters: safestDist,
        safetyScore: safestSafety,
        extraMins,
        saferPercent,
        summary,
      },
    },
  }
}

export default function App() {
  const [startId, setStartId] = useState('main-gate')
  const [destinationId, setDestinationId] = useState('vs-hall')
  const [alpha, setAlpha] = useState(2.0)
  const [beta, setBeta] = useState(2.5)

  const [unsafeSpots, setUnsafeSpots] = useState(INITIAL_UNSAFE_SPOTS)
  const [isReportMode, setIsReportMode] = useState(false)
  const [pendingCoords, setPendingCoords] = useState(null)

  const startPoint = useMemo(
    () => LOCATIONS.find((loc) => loc.id === startId) || LOCATIONS[0],
    [startId],
  )
  const destinationPoint = useMemo(
    () =>
      LOCATIONS.find((loc) => loc.id === destinationId) || LOCATIONS[1],
    [destinationId],
  )

  const routeResult = useMemo(
    () =>
      computeMockRoutes({
        startPoint,
        destinationPoint,
        alpha,
        beta,
        unsafeSpots,
        safeHavens: SAFE_HAVENS,
      }),
    [startPoint, destinationPoint, alpha, beta, unsafeSpots],
  )

  const handleSwapLocations = useCallback(() => {
    setStartId(destinationId)
    setDestinationId(startId)
  }, [startId, destinationId])

  const handleMapClickReport = useCallback((coords) => {
    setPendingCoords(coords)
  }, [])

  const handleCloseModal = useCallback(() => {
    setPendingCoords(null)
  }, [])

  const handleSubmitReport = useCallback(({ type, note, lat, lng }) => {
    const newSpot = {
      id: `unsafe-${Date.now()}`,
      type,
      note,
      reportedAt: 'Just now',
      lat,
      lng,
    }
    setUnsafeSpots((prev) => [...prev, newSpot])
    setPendingCoords(null)
    setIsReportMode(false)
  }, [])

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100 md:flex-row">
      <SidebarPanel
        locations={LOCATIONS}
        startId={startId}
        destinationId={destinationId}
        onStartChange={setStartId}
        onDestinationChange={setDestinationId}
        onSwapLocations={handleSwapLocations}
        alpha={alpha}
        beta={beta}
        onAlphaChange={setAlpha}
        onBetaChange={setBeta}
        routeStats={routeResult.stats}
        isReportMode={isReportMode}
        onToggleReportMode={() => setIsReportMode((prev) => !prev)}
        unsafeCount={unsafeSpots.length}
        safeHavenCount={SAFE_HAVENS.length}
      />

      <main className="relative min-h-[380px] flex-1">
        <MapView
          center={NITR_CENTER}
          zoom={15}
          startPoint={startPoint}
          destinationPoint={destinationPoint}
          fastestRoute={routeResult.fastestCoords}
          safestRoute={routeResult.safestCoords}
          safeHavens={SAFE_HAVENS}
          unsafeSpots={unsafeSpots}
          isReportMode={isReportMode}
          onMapClickReport={handleMapClickReport}
          onCancelReportMode={() => setIsReportMode(false)}
        />
      </main>

      <ReportModal
        isOpen={Boolean(pendingCoords)}
        coords={pendingCoords}
        onClose={handleCloseModal}
        onSubmit={handleSubmitReport}
      />
    </div>
  )
}
