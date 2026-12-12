import { useCallback, useMemo, useState } from 'react'
import MapView from './components/MapView'
import ReportModal from './components/ReportModal'
import SidebarPanel from './components/SidebarPanel'
import mapGraph from './data/mapGraph.json'
import { computeSafeWalkRoutes } from './utils/dijkstra'
import { addIncident, getIncidents, seedInitialIncidents } from './utils/incidentStorage'

const NITR_CENTER = [22.2506, 84.9016]

// Build dropdown locations directly from mapGraph.json landmarks & nodes
function buildLocations(graph) {
  const seen = new Set()
  const list = []

  for (const landmark of graph.landmarks || []) {
    if (!graph.nodes?.[landmark.nodeId]) continue
    seen.add(landmark.nodeId)
    list.push({
      id: landmark.nodeId,
      nodeId: landmark.nodeId,
      name: landmark.name,
      lat: landmark.lat,
      lng: landmark.lng,
    })
  }

  for (const node of Object.values(graph.nodes || {})) {
    if (seen.has(node.id)) continue
    list.push({
      id: node.id,
      nodeId: node.id,
      name: node.name,
      lat: node.lat,
      lng: node.lng,
    })
  }

  return list
}

// Derive Safe Haven markers directly from real nodes & pharmacy/lit edges in mapGraph.json
function deriveSafeHavens(graph) {
  const havenMeta = {
    N1: 'Security Post',
    N6: 'Medical Haven',
    N23: '24/7 Pharmacy',
    N24: '24/7 Market Hub',
    N28: 'Hospital Link',
  }

  const pharmacyNodeIds = new Set()
  for (const edge of graph.edges || []) {
    if (edge.hasPharmacy) {
      pharmacyNodeIds.add(edge.from)
      pharmacyNodeIds.add(edge.to)
    }
  }

  return Object.entries(havenMeta)
    .filter(([nodeId]) => {
      const node = graph.nodes?.[nodeId]
      return node && (nodeId === 'N1' || pharmacyNodeIds.has(nodeId))
    })
    .map(([nodeId, type]) => {
      const node = graph.nodes[nodeId]
      return {
        id: `haven-${node.id}`,
        name: node.name,
        type,
        hours: '24/7',
        lat: node.lat,
        lng: node.lng,
      }
    })
}

const LOCATIONS = buildLocations(mapGraph)
const SAFE_HAVENS = deriveSafeHavens(mapGraph)

// Preselect MV Hall Junction (N15) -> Apollo Pharmacy Junction (N23):
// demonstrates a dark shortcut vs. lit main road & reroutes around Academic Ave hazards
const DEFAULT_START_ID = 'N15'
const DEFAULT_DESTINATION_ID = 'N23'

// safetyScore.js adds weights.alpha * (0|1) and weights.beta * (0..1) directly
// to edge distance (in meters), and subtracts weights.gamma * safeAmenityBonus.
const WEIGHT_SCALE_METERS = 80
const SAFE_AMENITY_GAMMA = 25

export default function App() {
  const [startId, setStartId] = useState(DEFAULT_START_ID)
  const [destinationId, setDestinationId] = useState(DEFAULT_DESTINATION_ID)
  const [alpha, setAlpha] = useState(2.0)
  const [beta, setBeta] = useState(2.5)

  const [incidents, setIncidents] = useState(() => getIncidents())
  const [isReportMode, setIsReportMode] = useState(false)
  const [pendingCoords, setPendingCoords] = useState(null)

  const startPoint = useMemo(
    () => LOCATIONS.find((loc) => loc.id === startId) || LOCATIONS[0] || null,
    [startId],
  )
  const destinationPoint = useMemo(
    () =>
      LOCATIONS.find((loc) => loc.id === destinationId) ||
      LOCATIONS[1] ||
      null,
    [destinationId],
  )

  const routeResult = useMemo(() => {
    if (!startPoint || !destinationPoint) {
      return {
        fastestRoute: null,
        safestRoute: null,
        comparison: null,
        status: 'No route available',
      }
    }

    return computeSafeWalkRoutes(
      mapGraph,
      startPoint.id,
      destinationPoint.id,
      {
        alpha: alpha * WEIGHT_SCALE_METERS,
        beta: beta * WEIGHT_SCALE_METERS,
        gamma: SAFE_AMENITY_GAMMA,
      },
      incidents,
    )
  }, [startPoint, destinationPoint, alpha, beta, incidents])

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

  const handleSubmitReport = useCallback(({ type, description, note, lat, lng }) => {
    const newIncident = addIncident({
      lat,
      lng,
      type,
      description: description ?? note ?? '',
    })
    setIncidents((prev) => [newIncident, ...prev])
    setPendingCoords(null)
    setIsReportMode(false)
  }, [])

  const handleResetDemoReports = useCallback(() => {
    const restored = seedInitialIncidents({ force: true })
    setIncidents(restored)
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
        fastestRoute={routeResult.fastestRoute}
        safestRoute={routeResult.safestRoute}
        comparison={routeResult.comparison}
        status={routeResult.status}
        isReportMode={isReportMode}
        onToggleReportMode={() => setIsReportMode((prev) => !prev)}
        onResetDemoReports={handleResetDemoReports}
        unsafeCount={incidents.length}
        safeHavenCount={SAFE_HAVENS.length}
      />

      <main className="relative min-h-[380px] flex-1">
        <MapView
          center={NITR_CENTER}
          zoom={15}
          startPoint={startPoint}
          destinationPoint={destinationPoint}
          fastestRoute={routeResult.fastestRoute?.coordinates ?? []}
          safestRoute={routeResult.safestRoute?.coordinates ?? []}
          safeHavens={SAFE_HAVENS}
          unsafeSpots={incidents}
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
