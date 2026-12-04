import { useState, useEffect } from 'react'
import './App.css'

const readings = [
  { id: '17', label: 'Energy used', unit: 'kWh', scale: 3, decimals: 3 },
  { id: '18', label: 'Current', unit: 'mA', scale: 0, decimals: 0 },
  { id: '19', label: 'Power', unit: 'W', scale: 1, decimals: 1 },
  { id: '20', label: 'Voltage', unit: 'V', scale: 1, decimals: 1 },
]

function formatReading(value, scale, decimals) {
  if (value === undefined || value === null || value === '') {
    return '—'
  }

  const number = Number(value)
  if (!Number.isFinite(number)) {
    return String(value)
  }

  return (number / 10 ** scale).toFixed(decimals)
}

function App() {
  const [deviceInfo, setDeviceInfo] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    let requestInProgress = false

    async function loadDeviceInfo() {
      if (requestInProgress) return
      requestInProgress = true

      try {
        const response = await fetch('/api/device_info', {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }

        const data = await response.json()
        setDeviceInfo(Array.isArray(data) ? data[0] ?? null : data)
        setError('')
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        requestInProgress = false
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadDeviceInfo()
    const intervalId = window.setInterval(loadDeviceInfo, 500)

    return () => {
      window.clearInterval(intervalId)
      controller.abort()
    }
  }, [])

  const dps = deviceInfo?.dps ?? {}
  const switchValue = dps['1']
  const switchState =
    typeof switchValue === 'boolean'
      ? switchValue ? 'On' : 'Off'
      : 'Unknown'

  return (
    <main className="device-dashboard">
      <header className="device-heading">
        <div>
          <p className="eyebrow">HOMESERVER HUD</p>
          <h1>3D Printer</h1>
        </div>
        {!loading && !error && (
          <span className={`switch-state ${switchState === 'On' ? 'is-on' : ''}`}>
            {switchState}
          </span>
        )}
      </header>

      {loading && <p>Loading device information…</p>}
      {!loading && error && (
        <p role="alert">Could not load device information: {error}</p>
      )}
      {!loading && !error && Object.keys(dps).length > 0 && (
        <section className="readings-grid" aria-label="Device readings">
          {readings.map(({ id, label, unit, scale, decimals }) => (
            <article className="reading-card" key={id}>
              <h2>{label}</h2>
              <p className="reading-value">
                {formatReading(dps[id], scale, decimals)}
                <span>{unit}</span>
              </p>
            </article>
          ))}
        </section>
      )}
      {!loading && !error && Object.keys(dps).length === 0 && (
        <p>No device readings were returned.</p>
      )}
    </main>
  )
}

export default App
