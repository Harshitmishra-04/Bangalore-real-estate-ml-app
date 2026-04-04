import { useEffect, useState } from 'react'

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

async function parseJsonResponse(response) {
  const text = await response.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('Server returned an invalid response. Is the API running?')
  }
}

function App() {
  const [locations, setLocations] = useState([])
  const [locationsLoading, setLocationsLoading] = useState(true)
  const [form, setForm] = useState({ location: '', sqft: '', bath: '', bhk: '' })
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchLocations()
  }, [])

  async function fetchLocations() {
    setLocationsLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE}/get_location_names`)
      const data = await parseJsonResponse(response)
      if (!response.ok) {
        throw new Error(data.error || 'Unable to load locations')
      }
      const list = data.locations || []
      setLocations(list)
      setForm((prev) => ({ ...prev, location: list[0] || '' }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load locations.')
      setLocations([])
    } finally {
      setLocationsLoading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setPrediction(null)

    const { location, sqft, bath, bhk } = form
    if (!location || !sqft || !bath || !bhk) {
      setError('Please fill all fields before predicting.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/predict_price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location,
          sqft: Number(sqft),
          bath: Number(bath),
          bhk: Number(bhk),
        }),
      })
      const data = await parseJsonResponse(response)
      if (!response.ok) {
        throw new Error(data.error || 'Prediction request failed')
      }
      const lakhs = data.estimated_price_lakhs
      const rupees = data.estimated_price_rupees
      if (lakhs == null || rupees == null) {
        throw new Error('Invalid prediction response from server.')
      }
      setPrediction({ lakhs: Number(lakhs), rupees: Number(rupees) })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed.')
    } finally {
      setLoading(false)
    }
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const formDisabled = locationsLoading || locations.length === 0

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
      <div className="mx-auto max-w-3xl rounded-3xl bg-slate-900/95 p-10 shadow-2xl shadow-slate-900">
        <header className="mb-8">
          <h1 className="mb-2 text-3xl font-semibold text-emerald-300">Bangalore House Price Predictor</h1>
          <p className="text-slate-400">
            Enter the property details and get an instant estimated price for Bangalore.
          </p>
        </header>

        {locationsLoading && (
          <p className="mb-6 rounded-2xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-slate-300">
            Loading locations…
          </p>
        )}

        {!locationsLoading && locations.length === 0 && !error && (
          <p className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-100">
            No locations returned from the server. Check that the backend is running and{' '}
            <code className="rounded bg-slate-800 px-1">columns.json</code> is valid.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Location</span>
              <select
                name="location"
                value={form.location}
                onChange={handleChange}
                disabled={formDisabled}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-slate-100 outline-none focus:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {locations.length === 0 ? (
                  <option value="">—</option>
                ) : (
                  locations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Total Area (sqft)</span>
              <input
                type="number"
                name="sqft"
                value={form.sqft}
                onChange={handleChange}
                disabled={formDisabled}
                min="100"
                step="1"
                placeholder="e.g. 1200"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-slate-100 outline-none focus:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Bathrooms</span>
              <input
                type="number"
                name="bath"
                value={form.bath}
                onChange={handleChange}
                disabled={formDisabled}
                min="1"
                step="1"
                placeholder="e.g. 2"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-slate-100 outline-none focus:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Bedrooms (BHK)</span>
              <input
                type="number"
                name="bhk"
                value={form.bhk}
                onChange={handleChange}
                disabled={formDisabled}
                min="1"
                step="1"
                placeholder="e.g. 3"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-slate-100 outline-none focus:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || formDisabled}
            className="inline-flex w-full justify-center rounded-2xl bg-emerald-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Predicting…' : 'Predict price'}
          </button>
        </form>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-200">
            <strong className="font-semibold">Error:</strong> {error}
            {!locationsLoading && locations.length === 0 && (
              <button
                type="button"
                onClick={() => fetchLocations()}
                className="mt-3 block w-full rounded-xl border border-rose-400/50 py-2 text-sm font-medium text-rose-100 hover:bg-rose-500/20"
              >
                Retry loading locations
              </button>
            )}
          </div>
        )}

        {prediction !== null && !error && (
          <div className="mt-6 rounded-3xl bg-slate-800 p-6 text-slate-100 shadow-xl shadow-slate-900/50">
            <p className="text-sm uppercase tracking-[0.3em] text-emerald-400">Estimated resale price</p>
            <p className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              ₹{prediction.rupees.toLocaleString('en-IN')}
            </p>
            <p className="mt-2 text-lg text-emerald-200/90">
              {prediction.lakhs.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 })}{' '}
              <span className="font-medium text-emerald-300">lakhs</span>
              <span className="text-slate-500"> · </span>
              <span className="text-sm text-slate-400">1 lakh = ₹1,00,000</span>
            </p>
            {prediction.lakhs >= 100 && (
              <p className="mt-1 text-sm text-slate-400">
                ≈ {(prediction.lakhs / 100).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 })}{' '}
                crore
              </p>
            )}
            <p className="mt-4 text-sm text-slate-400">
              Model predicts in lakhs; rupees above are that value × 1,00,000. Indicative only.
            </p>
          </div>
        )}

        <footer className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          Estimates are indicative; not financial advice.
        </footer>
      </div>
    </div>
  )
}

export default App
