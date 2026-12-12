import { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from 'react-leaflet'
import { AlertTriangle, Crosshair, ShieldCheck, X } from 'lucide-react'

const DEFAULT_CENTER = [22.2506, 84.9016]
const DEFAULT_ZOOM = 15
const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

function createEndpointIcon(variant) {
  const isSame = variant === 'same'
  const isStart = variant === 'start'
  const bg = isSame
    ? 'linear-gradient(135deg, #0ea5e9 50%, #22c55e 50%)'
    : isStart
      ? '#0ea5e9'
      : '#22c55e'
  const ring = isSame
    ? 'rgba(56, 189, 248, 0.35)'
    : isStart
      ? 'rgba(14, 165, 233, 0.35)'
      : 'rgba(34, 197, 94, 0.35)'
  const label = isSame ? 'A/B' : isStart ? 'A' : 'B'
  const badgeWidth = isSame ? 36 : 30
  const fontSize = isSame ? 11 : 13

  return L.divIcon({
    className: 'safewalk-div-icon',
    iconSize: [badgeWidth + 6, 42],
    iconAnchor: [(badgeWidth + 6) / 2, 40],
    popupAnchor: [0, -36],
    html: `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;">
        <div style="position:absolute;top:-3px;width:${badgeWidth + 6}px;height:36px;border-radius:9999px;background:${ring};" class="safewalk-pulse-ring"></div>
        <div style="
          position:relative;
          width:${badgeWidth}px;
          height:30px;
          border-radius:9999px;
          background:${bg};
          border:2.5px solid #f8fafc;
          box-shadow:0 4px 14px rgba(0,0,0,0.65);
          display:flex;
          align-items:center;
          justify-content:center;
          font-weight:700;
          font-size:${fontSize}px;
          color:#020617;
        ">${label}</div>
        <div style="
          width:0;
          height:0;
          margin-top:-2px;
          border-left:6px solid transparent;
          border-right:6px solid transparent;
          border-top:9px solid #f8fafc;
        "></div>
      </div>
    `,
  })
}

function createSafeHavenIcon() {
  return L.divIcon({
    className: 'safewalk-div-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:30px;height:30px;">
        <div style="
          width:26px;
          height:26px;
          border-radius:8px;
          background:#064e3b;
          border:2px solid #34d399;
          box-shadow:0 0 12px rgba(16, 185, 129, 0.55);
          display:flex;
          align-items:center;
          justify-content:center;
        ">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="M12 8v8"/>
            <path d="M8 12h8"/>
          </svg>
        </div>
      </div>
    `,
  })
}

function createUnsafeSpotIcon() {
  return L.divIcon({
    className: 'safewalk-div-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:30px;height:30px;">
        <div style="position:absolute;width:28px;height:28px;border-radius:9999px;background:rgba(245, 158, 11, 0.25);" class="safewalk-pulse-ring"></div>
        <div style="
          position:relative;
          width:26px;
          height:26px;
          border-radius:9999px;
          background:#451a03;
          border:2px solid #f59e0b;
          box-shadow:0 0 12px rgba(245, 158, 11, 0.6);
          display:flex;
          align-items:center;
          justify-content:center;
        ">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
            <path d="M12 9v4"/>
            <path d="M12 17h.01"/>
          </svg>
        </div>
      </div>
    `,
  })
}

function MapClickHandler({ isReportMode, onMapClickReport }) {
  useMapEvents({
    click(event) {
      if (!isReportMode || !onMapClickReport) return
      onMapClickReport({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      })
    },
  })
  return null
}

function formatIncidentTimestamp(timestamp, fallbackLabel) {
  if (!timestamp) return fallbackLabel || 'Just now'
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return fallbackLabel || 'Just now'
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function RouteBoundsFitter({ startPoint, destinationPoint, fastestRoute, safestRoute }) {
  const map = useMap()
  const lastFittedKeyRef = useRef('')

  useEffect(() => {
    if (!startPoint || !destinationPoint) return
    const startKey = startPoint.id || startPoint.nodeId
    const endKey = destinationPoint.id || destinationPoint.nodeId
    const routeKey = `${startKey}->${endKey}`
    if (lastFittedKeyRef.current === routeKey) return
    lastFittedKeyRef.current = routeKey

    const allPoints = [
      [startPoint.lat, startPoint.lng],
      [destinationPoint.lat, destinationPoint.lng],
      ...(fastestRoute || []),
      ...(safestRoute || []),
    ]
    const bounds = L.latLngBounds(allPoints)
    map.fitBounds(bounds, {
      padding: [70, 70],
      maxZoom: 16,
      animate: true,
    })
  }, [map, startPoint, destinationPoint, fastestRoute, safestRoute])

  return null
}

export default function MapView({
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  startPoint,
  destinationPoint,
  fastestRoute = [],
  safestRoute = [],
  safeHavens = [],
  unsafeSpots = [],
  isReportMode = false,
  onMapClickReport,
  onCancelReportMode,
}) {
  const startIcon = useMemo(() => createEndpointIcon('start'), [])
  const destinationIcon = useMemo(() => createEndpointIcon('destination'), [])
  const sameEndpointIcon = useMemo(() => createEndpointIcon('same'), [])
  const safeHavenIcon = useMemo(() => createSafeHavenIcon(), [])
  const unsafeSpotIcon = useMemo(() => createUnsafeSpotIcon(), [])
  const isSameEndpoint = Boolean(
    startPoint &&
      destinationPoint &&
      ((startPoint.id && startPoint.id === destinationPoint.id) ||
        (startPoint.lat === destinationPoint.lat &&
          startPoint.lng === destinationPoint.lng)),
  )

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-slate-950 ${
        isReportMode ? 'safewalk-report-cursor' : ''
      }`}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" title="OpenStreetMap copyright" aria-label="OpenStreetMap copyright">OpenStreetMap</a> contributors'
          url={OSM_TILE_URL}
        />

        <MapClickHandler
          isReportMode={isReportMode}
          onMapClickReport={onMapClickReport}
        />
        <RouteBoundsFitter
          startPoint={startPoint}
          destinationPoint={destinationPoint}
          fastestRoute={fastestRoute}
          safestRoute={safestRoute}
        />

        {/* Fastest Route: Dashed Red Polyline */}
        {fastestRoute.length > 1 && (
          <Polyline
            positions={fastestRoute}
            pathOptions={{
              color: '#ef4444',
              weight: 3.5,
              opacity: 0.88,
              dashArray: '9, 8',
              lineCap: 'round',
            }}
          />
        )}

        {/* Safest Route: Solid Glowing Green Polyline */}
        {safestRoute.length > 1 && (
          <>
            <Polyline
              positions={safestRoute}
              pathOptions={{
                color: '#22c55e',
                weight: 16,
                opacity: 0.16,
                lineCap: 'round',
                lineJoin: 'round',
              }}
              interactive={false}
            />
            <Polyline
              positions={safestRoute}
              pathOptions={{
                color: '#4ade80',
                weight: 9,
                opacity: 0.32,
                lineCap: 'round',
                lineJoin: 'round',
              }}
              interactive={false}
            />
            <Polyline
              positions={safestRoute}
              pathOptions={{
                color: '#22c55e',
                weight: 4.5,
                opacity: 1,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
          </>
        )}

        {/* Active Safe Havens (24/7 Pharmacies / Security / Shops) */}
        {safeHavens.map((haven) => (
          <Marker
            key={haven.id}
            position={[haven.lat, haven.lng]}
            icon={safeHavenIcon}
            title={`Safe Haven: ${haven.name} (${haven.type})`}
            alt={`Safe Haven: ${haven.name}`}
          >
            <Popup>
              <div className="min-w-[180px] space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>Safe Haven • {haven.type}</span>
                </div>
                <p className="text-sm font-semibold text-slate-100">
                  {haven.name}
                </p>
                <p className="text-slate-300">Open: {haven.hours || '24/7'}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* User-Reported Unsafe Spots */}
        {unsafeSpots.map((spot) => (
          <Marker
            key={spot.id}
            position={[spot.lat, spot.lng]}
            icon={unsafeSpotIcon}
            title={`Reported Hazard: ${spot.type}`}
            alt={`Reported Hazard: ${spot.type}`}
          >
            <Popup>
              <div className="min-w-[190px] space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Reported Hazard</span>
                </div>
                <p className="text-sm font-semibold text-slate-100">
                  {spot.type}
                </p>
                {(spot.description || spot.note) && (
                  <p className="text-slate-200">
                    {spot.description || spot.note}
                  </p>
                )}
                <p className="text-slate-300">
                  Reported {formatIncidentTimestamp(spot.timestamp, spot.reportedAt)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Start & Destination Markers (combined marker when overlapping) */}
        {isSameEndpoint ? (
          <Marker
            position={[startPoint.lat, startPoint.lng]}
            icon={sameEndpointIcon}
            title={`Start and Destination: ${startPoint.name}`}
            alt={`Start and Destination: ${startPoint.name}`}
          >
            <Popup>
              <div className="space-y-0.5 text-xs">
                <span className="font-semibold uppercase tracking-wide text-emerald-400">
                  Start &amp; Destination
                </span>
                <p className="text-sm font-semibold text-slate-100">
                  {startPoint.name}
                </p>
                <p className="text-slate-300">
                  Start and destination are the same (0 m).
                </p>
              </div>
            </Popup>
          </Marker>
        ) : (
          <>
            {startPoint && (
              <Marker
                position={[startPoint.lat, startPoint.lng]}
                icon={startIcon}
                title={`Start Location: ${startPoint.name}`}
                alt={`Start Location: ${startPoint.name}`}
              >
                <Popup>
                  <div className="space-y-0.5 text-xs">
                    <span className="font-semibold uppercase tracking-wide text-sky-400">
                      Start Location
                    </span>
                    <p className="text-sm font-semibold text-slate-100">
                      {startPoint.name}
                    </p>
                    {startPoint.category && (
                      <p className="text-slate-300">{startPoint.category}</p>
                    )}
                  </div>
                </Popup>
              </Marker>
            )}

            {destinationPoint && (
              <Marker
                position={[destinationPoint.lat, destinationPoint.lng]}
                icon={destinationIcon}
                title={`Destination: ${destinationPoint.name}`}
                alt={`Destination: ${destinationPoint.name}`}
              >
                <Popup>
                  <div className="space-y-0.5 text-xs">
                    <span className="font-semibold uppercase tracking-wide text-emerald-400">
                      Destination
                    </span>
                    <p className="text-sm font-semibold text-slate-100">
                      {destinationPoint.name}
                    </p>
                    {destinationPoint.category && (
                      <p className="text-slate-300">{destinationPoint.category}</p>
                    )}
                  </div>
                </Popup>
              </Marker>
            )}
          </>
        )}
      </MapContainer>

      {/* Active Report Mode Top Banner */}
      {isReportMode && (
        <div className="pointer-events-none absolute inset-x-0 top-4 z-[1000] flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-amber-500/50 bg-slate-900/95 px-4 py-2 text-xs font-medium text-amber-200 shadow-2xl backdrop-blur-md">
            <Crosshair className="h-4 w-4 animate-pulse text-amber-400" />
            <span>
              Click anywhere on the map to pin an unsafe spot
            </span>
            {onCancelReportMode && (
              <button
                type="button"
                onClick={onCancelReportMode}
                aria-label="Cancel map pinning mode"
                title="Cancel map pinning mode"
                className="ml-1 inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-100 transition hover:bg-slate-700"
              >
                <X className="h-3 w-3" />
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* Map Legend Overlay */}
      <div className="pointer-events-none absolute bottom-5 right-4 z-[1000]">
        <div className="pointer-events-auto rounded-xl border border-slate-800/90 bg-slate-900/90 px-3.5 py-2.5 text-xs text-slate-200 shadow-xl backdrop-blur-md">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
            Map Legend
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-block h-1 w-5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
              <span>Safest Route</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-0 w-5 border-t-2 border-dashed border-red-500" />
              <span>Fastest Route</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded border border-emerald-400 bg-emerald-950 text-[8px] font-bold text-emerald-300">
                +
              </span>
              <span>Safe Haven</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-amber-400 bg-amber-950 text-[8px] font-bold text-amber-300">
                !
              </span>
              <span>Unsafe Spot</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
