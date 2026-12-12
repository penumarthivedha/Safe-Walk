import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  EyeOff,
  LightbulbOff,
  MapPin,
  Radar,
  ShieldAlert,
  X,
} from 'lucide-react'

const INCIDENT_TYPES = [
  {
    id: 'Broken Streetlight',
    label: 'Broken Streetlight',
    description: 'Dark or unlit stretch with poor visibility at night.',
    icon: LightbulbOff,
  },
  {
    id: 'Deserted Alley',
    label: 'Deserted Alley',
    description: 'Isolated shortcut with low foot traffic or blind corners.',
    icon: EyeOff,
  },
  {
    id: 'Harassment/Unsafe Crowd',
    label: 'Harassment/Unsafe Crowd',
    description: 'Verbal harassment, aggressive group, or unsafe gathering.',
    icon: ShieldAlert,
  },
  {
    id: 'Suspicious Activity',
    label: 'Suspicious Activity',
    description: 'Unusual or concerning activity reported in the area.',
    icon: Radar,
  },
]

export default function ReportModal({ isOpen, coords, onClose, onSubmit }) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen || !coords) return null

  return (
    <ReportModalContent
      key={`${coords.lat}-${coords.lng}`}
      coords={coords}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}

function ReportModalContent({ coords, onClose, onSubmit }) {
  const [selectedType, setSelectedType] = useState(INCIDENT_TYPES[0].id)
  const [note, setNote] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit({
      type: selectedType,
      description: note.trim(),
      lat: coords.lat,
      lng: coords.lng,
    })
  }

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-slate-900 p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/40">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="report-modal-title"
                className="text-base font-bold text-white"
              >
                Report Unsafe Spot
              </h2>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-300">
                <MapPin className="h-3 w-3 text-amber-400" />
                <span>
                  {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            title="Close report modal"
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Select Incident Type
            </legend>
            <div className="space-y-2 pt-1">
              {INCIDENT_TYPES.map((item) => {
                const Icon = item.icon
                const isSelected = selectedType === item.id
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                      isSelected
                        ? 'border-amber-400/70 bg-amber-500/10 ring-1 ring-amber-400/30'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="incidentType"
                      value={item.id}
                      checked={isSelected}
                      onChange={() => setSelectedType(item.id)}
                      className="sr-only"
                    />
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-100">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-300">
                        {item.description}
                      </p>
                    </div>
                    <span
                      className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                        isSelected
                          ? 'border-amber-400 bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.7)]'
                          : 'border-slate-600'
                      }`}
                    />
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="report-note"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Optional Note
            </label>
            <input
              id="report-note"
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Dark bend near hostel rear gate"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-400 outline-none transition focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Cancel hazard report"
              title="Cancel hazard report"
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              aria-label="Submit hazard report"
              title="Submit hazard report"
              className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
