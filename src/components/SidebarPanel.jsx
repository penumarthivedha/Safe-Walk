import {
  AlertTriangle,
  ArrowUpDown,
  Clock,
  Footprints,
  Info,
  MapPin,
  Moon,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'

function formatWalkMins(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0'
  if (minutes < 1) return '<1'
  return String(Math.round(minutes))
}

function buildSafestSummary(fastestRoute, safestRoute, comparison) {
  const extraMinsRaw =
    (safestRoute.estimatedMinutes ?? 0) - (fastestRoute.estimatedMinutes ?? 0)
  const extraMinsRounded = Math.round(extraMinsRaw)
  const extraDist = Math.max(0, Math.round(comparison?.distanceDifference ?? 0))
  const safetyGain = Math.round(
    comparison?.safetyDifference ??
      (safestRoute.safetyPercentage ?? 0) - (fastestRoute.safetyPercentage ?? 0),
  )

  const timePart =
    extraMinsRaw <= 0.1
      ? 'Same walk time'
      : extraMinsRounded === 0
        ? '+<1 min walk'
        : `+${extraMinsRounded} ${extraMinsRounded === 1 ? 'min' : 'mins'} walk`

  const scorePart =
    safetyGain > 0
      ? 'higher safety score'
      : safetyGain < 0
        ? 'lower safety score'
        : 'same safety score'

  const litCount = safestRoute.litSegmentsCount ?? 0
  const amenityCount = safestRoute.safeAmenitiesCount ?? 0
  const distPart = extraDist > 0 ? ` (+${extraDist} m)` : ''

  return `${timePart}${distPart}, ${scorePart}, passes ${litCount} lit ${
    litCount === 1 ? 'road' : 'roads'
  } and ${amenityCount} open ${
    amenityCount === 1 ? 'shop/pharmacy' : 'shops/pharmacies'
  }.`
}

export default function SidebarPanel({
  locations = [],
  startId,
  destinationId,
  onStartChange,
  onDestinationChange,
  onSwapLocations,
  alpha,
  beta,
  onAlphaChange,
  onBetaChange,
  fastestRoute = null,
  safestRoute = null,
  comparison = null,
  status = '',
  isReportMode = false,
  onToggleReportMode,
  onResetDemoReports,
  unsafeCount = 0,
  safeHavenCount = 0,
}) {
  const hasRoutes = Boolean(fastestRoute && safestRoute)
  const isSameLocation =
    status === 'Same start and destination' ||
    (Boolean(startId && destinationId) && startId === destinationId)
  const isSamePath =
    hasRoutes &&
    Array.isArray(fastestRoute.nodeIds) &&
    Array.isArray(safestRoute.nodeIds) &&
    fastestRoute.nodeIds.join('->') === safestRoute.nodeIds.join('->')
  const isDetourFallback =
    hasRoutes &&
    !isSameLocation &&
    (status === 'Shortest route used as fallback' ||
      status === 'No higher-safety alternative within detour limit' ||
      isSamePath)

  return (
    <aside className="flex h-full w-full shrink-0 flex-col border-b border-slate-800 bg-slate-900 text-slate-100 md:w-[390px] md:border-b-0 md:border-r lg:w-[416px]">
      {/* Branding Header */}
      <header className="border-b border-slate-800/90 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  SafeWalk
                </h1>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/30">
                  Night Mode
                </span>
              </div>
              <p className="text-xs text-slate-300">
                NIT Rourkela • Night Route Safety Navigator
              </p>
            </div>
          </div>
        </div>

        {/* Live Context Pills */}
        <div className="mt-3 flex items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 px-2.5 py-1 text-emerald-300 ring-1 ring-slate-700/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {safeHavenCount} Safe Havens Open
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 px-2.5 py-1 text-amber-300 ring-1 ring-slate-700/80">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            {unsafeCount} Active Alerts
          </span>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {/* Start & Destination Selectors */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Route Endpoints
            </h2>
            <button
              type="button"
              onClick={onSwapLocations}
              title="Swap start and destination"
              aria-label="Swap start and destination"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-700 active:scale-95"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-sky-400" />
              <span>Swap</span>
            </button>
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            {/* Start Location */}
            <div>
              <label
                htmlFor="start-location"
                className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 text-[10px] font-bold text-slate-950">
                  A
                </span>
                Start Location
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400" />
                <select
                  id="start-location"
                  value={startId}
                  onChange={(e) => onStartChange(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-8 text-sm text-slate-100 outline-none transition focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                >
                  {locations.map((loc) => (
                    <option
                      key={loc.id}
                      value={loc.id}
                    >
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Destination Location */}
            <div>
              <label
                htmlFor="destination-location"
                className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-slate-950">
                  B
                </span>
                Destination
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400" />
                <select
                  id="destination-location"
                  value={destinationId}
                  onChange={(e) => onDestinationChange(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-8 text-sm text-slate-100 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                >
                  {locations.map((loc) => (
                    <option
                      key={loc.id}
                      value={loc.id}
                    >
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Penalty Weight Sliders */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-300" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Safety Priority Weights
            </h2>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            {/* Alpha Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="alpha-slider"
                  className="flex items-center gap-1.5 font-medium text-slate-200"
                >
                  <Moon className="h-3.5 w-3.5 text-indigo-400" />
                  Darkness Penalty Weight (α)
                </label>
                <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/30">
                  α = {alpha.toFixed(1)}
                </span>
              </div>
              <input
                id="alpha-slider"
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={alpha}
                onChange={(e) => onAlphaChange( parseFloat(e.target.value) )}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-indigo-400"
              />
              <div className="flex justify-between text-[10px] text-slate-300">
                <span>0.0 (Speed First)</span>
                <span>5.0 (Lit Roads Only)</span>
              </div>
            </div>

            {/* Beta Slider */}
            <div className="space-y-1.5 border-t border-slate-800/80 pt-3">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="beta-slider"
                  className="flex items-center gap-1.5 font-medium text-slate-200"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                  Incident / Hazard Penalty Weight (β)
                </label>
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30">
                  β = {beta.toFixed(1)}
                </span>
              </div>
              <input
                id="beta-slider"
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={beta}
                onChange={(e) => onBetaChange( parseFloat(e.target.value) )}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-400"
              />
              <div className="flex justify-between text-[10px] text-slate-300">
                <span>0.0 (Ignore Reports)</span>
                <span>5.0 (Max Avoidance)</span>
              </div>
            </div>
          </div>
        </section>

        {/* Route Trade-Off Comparison Card */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Route Trade-Off Comparison
            </h2>
            <span className="text-[11px] font-medium text-emerald-400">
              Live Comparison
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/75 shadow-lg">
            {!hasRoutes ? (
              <div className="p-4 text-xs text-slate-300">
                <p className="font-semibold text-amber-300">
                  {status || 'No route available'}
                </p>
                <p className="mt-1 text-slate-300">
                  Choose two different campus landmarks to compute the fastest and safest walking paths.
                </p>
              </div>
            ) : (
              <>
                {/* Red Route: Fastest */}
                <div className="border-b border-slate-800/90 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-block h-0 w-4 border-t-2 border-dashed border-red-500" />
                      <span className="text-xs font-semibold uppercase tracking-wide text-red-400">
                        Red Route • Fastest
                      </span>
                    </div>
                    <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[11px] font-medium text-red-300 ring-1 ring-red-500/30">
                      Safety score: {Math.round(fastestRoute.safetyPercentage ?? 0)}/100
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                      <Clock className="h-4 w-4 text-red-400" />
                      <span>{formatWalkMins(fastestRoute.estimatedMinutes)} mins</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <Footprints className="h-4 w-4 text-slate-300" />
                      <span>{Math.round(fastestRoute.totalDistanceMeters ?? 0)} m</span>
                    </div>
                  </div>
                </div>

                {/* Green Route: Safest */}
                <div className="bg-emerald-950/20 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-block h-1 w-4 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
                      <span className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
                        Green Route • Safest
                      </span>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/40">
                      Safety score: {Math.round(safestRoute.safetyPercentage ?? 0)}/100
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1.5 font-semibold text-white">
                        <Clock className="h-4 w-4 text-emerald-400" />
                        <span>{formatWalkMins(safestRoute.estimatedMinutes)} mins</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-200">
                        <Footprints className="h-4 w-4 text-slate-300" />
                        <span>{Math.round(safestRoute.totalDistanceMeters ?? 0)} m</span>
                      </div>
                    </div>
                  </div>

                  {/* Same Start/End, 30% Detour Fallback Notice, or Plain-English Summary */}
                  {isSameLocation ? (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs leading-relaxed text-emerald-100">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <div>
                        <p className="font-semibold text-emerald-300">
                          Start and destination are the same location.
                        </p>
                        <p className="mt-0.5 text-emerald-100/90">
                          You are already at your destination (0 m walk). Choose a different destination to compare walking routes.
                        </p>
                      </div>
                    </div>
                  ) : isDetourFallback ? (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 p-2.5 text-xs leading-relaxed text-sky-100">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                      <div>
                        <p className="font-semibold text-sky-300">
                          {status === 'Shortest route used as fallback'
                            ? 'Shortest route used as fallback'
                            : 'No higher-safety alternative within 30% detour limit'}
                        </p>
                        <p className="mt-0.5 text-sky-100/90">
                          The fastest route is shown because no alternative with a higher safety score exists within 30% extra walking time.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-xs leading-relaxed text-emerald-100">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <p>{buildSafestSummary(fastestRoute, safestRoute, comparison)}</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <p className="text-center text-[11px] text-slate-300">
            A guide, not a guarantee.
          </p>
        </section>
      </div>

      {/* Footer Action: Report Unsafe Spot Toggle & Reset Demo Reports */}
      <footer className="space-y-2 border-t border-slate-800/90 bg-slate-900/95 p-4">
        <button
          type="button"
          onClick={onToggleReportMode}
          aria-pressed={isReportMode}
          aria-label={isReportMode ? 'Cancel map pinning mode' : 'Report unsafe spot on map'}
          title={isReportMode ? 'Cancel map pinning mode' : 'Report unsafe spot on map'}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.99] ${
            isReportMode
              ? 'border border-amber-400/70 bg-amber-500/20 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:bg-amber-500/25'
              : 'border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:border-amber-400/60 hover:bg-amber-500/20'
          }`}
        >
          {isReportMode ? (
            <>
              <X className="h-4 w-4" />
              <span>Cancel Map Pinning Mode</span>
            </>
          ) : (
            <>
              <AlertTriangle className="h-4 w-4" />
              <span>+ Report Unsafe Spot on Map</span>
            </>
          )}
        </button>

        {onResetDemoReports && (
          <button
            type="button"
            onClick={onResetDemoReports}
            aria-label="Reset demo reports"
            title="Reset demo reports"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white active:scale-[0.99]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-300" />
            <span>Reset Demo Reports</span>
          </button>
        )}
      </footer>
    </aside>
  )
}
