import { ShieldCheck } from 'lucide-react'

function App() {
  return (
    <main className="min-h-screen w-full bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          SafeWalk Setup Complete
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          React, Vite, Tailwind CSS, Leaflet, and Lucide icons are ready.
        </p>
      </div>
    </main>
  )
}

export default App
