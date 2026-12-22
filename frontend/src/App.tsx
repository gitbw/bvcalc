import { useEffect, useState } from 'react'
import FlowerGuide from './FlowerGuide'
import {
  conditionDeltas, devices, drawDeltas, loadDelta, parseSettings,
  readSettings, settingsKey, soakDelta,
} from './flower'

const toFahrenheit = (value: number) => value * 9 / 5 + 32
const toCelsius = (value: number) => (value - 32) * 5 / 9
const rounded = (value: number) => Math.round(value * 10) / 10

function inRange(value: string, min: number, max: number) {
  return value.trim() !== '' && Number(value) >= min && Number(value) <= max
}

function Calibration({ unit, saved, onSave }: {
  unit: 'F' | 'C'
  saved: number | undefined
  onSave: (offset?: number) => void
}) {
  const [draft, setDraft] = useState(saved === undefined ? '' : String(rounded(unit === 'C' ? saved * 5 / 9 : saved)))
  const maximum = unit === 'C' ? rounded(400 * 5 / 9) : 400
  return (
    <div className="calibration">
      <label>Custom base offset (°{unit})
        <input type="number" min="0" max={maximum} step="any" value={draft} placeholder="Use profile default" onChange={event => setDraft(event.target.value)} />
      </label>
      <div className="actions">
        <button type="button" disabled={!inRange(draft, 0, maximum)} onClick={() => onSave(unit === 'C' ? Number(draft) * 9 / 5 : Number(draft))}>Save offset</button>
        {saved !== undefined && <button type="button" onClick={() => { setDraft(''); onSave() }}>Reset to default</button>}
      </div>
    </div>
  )
}

export default function App() {
  const [settings, setSettings] = useState(readSettings)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [status, setStatus] = useState('')
  const [mode, setMode] = useState<'flower' | 'pid'>('flower')
  const [temperatures, setTemperatures] = useState<Record<typeof mode, { text: string; unit: 'F' | 'C' }>>({
    flower: { text: '555', unit: 'F' },
    pid: { text: '390', unit: 'F' },
  })
  const [draw, setDraw] = useState<keyof typeof drawDeltas>('Slow')
  const [soak, setSoak] = useState('30')
  const [load, setLoad] = useState('200')
  const [condition, setCondition] = useState<keyof typeof conditionDeltas>('Cured')

  useEffect(() => {
    try {
      localStorage.setItem(settingsKey, JSON.stringify(settings))
      setStorageAvailable(true)
    } catch {
      setStorageAvailable(false)
    }
  }, [settings])

  const { unit } = settings
  const device = devices.find(profile => profile.name === settings.device) ?? devices[0]
  const savedOffset = settings.offsets[device.name]
  const base = savedOffset ?? device.delta
  const adjustments = drawDeltas[draw] + soakDelta(Number(soak)) + loadDelta(Number(load)) + conditionDeltas[condition]
  const total = base + adjustments
  const input = temperatures[mode]
  const value = input.unit === 'C' ? toFahrenheit(Number(input.text)) : Number(input.text)
  const result = value + (mode === 'flower' ? -total : total)
  const showTemp = (fahrenheit: number) => rounded(unit === 'C' ? toCelsius(fahrenheit) : fahrenheit)
  const showDelta = (fahrenheit: number) => `${rounded(unit === 'C' ? fahrenheit * 5 / 9 : fahrenheit)}°${unit}`
  const min = showTemp(mode === 'flower' ? 0 : 200)
  const max = showTemp(mode === 'flower' ? 1000 : 500)
  const displayedInput = input.text === '' || input.unit === unit ? input.text : String(showTemp(value))
  const valid = inRange(displayedInput, min, max)
    && inRange(soak, 0, 120) && Number.isInteger(Number(soak)) && inRange(load, 10, 1000)

  function saveOffset(offset?: number) {
    const offsets = { ...settings.offsets }
    if (offset === undefined) delete offsets[device.name]
    else offsets[device.name] = offset
    setSettings({ ...settings, offsets })
  }

  function exportSettings() {
    const file = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'bvcalc-settings.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="flower-page">
      <header className="flower-header">
        <div>
          <p className="eyebrow">Dry-herb ball vape calculator</p>
          <h1>BVCalc</h1>
          <p>Estimate the temperature gap between your controller and the flower.</p>
        </div>
        <div className="switch" role="group" aria-label="Temperature units">
          {(['F', 'C'] as const).map(scale => (
            <button type="button" key={scale} aria-pressed={unit === scale} onClick={() => setSettings({ ...settings, unit: scale })}>°{scale}</button>
          ))}
        </div>
      </header>

      <section className="panel temperature" aria-labelledby="temperature-heading">
        <h2 id="temperature-heading">Temperature calculator</h2>
        <div className="calculator-grid">
          <div>
            <div className="switch modes" role="group" aria-label="Calculation direction">
              <button type="button" aria-pressed={mode === 'flower'} onClick={() => setMode('flower')}>PID → Flower</button>
              <button type="button" aria-pressed={mode === 'pid'} onClick={() => setMode('pid')}>Flower → PID</button>
            </div>
            <label>Device
              <select value={device.name} onChange={event => setSettings({ ...settings, device: event.target.value })}>
                {devices.map(profile => <option key={profile.name}>{profile.name}</option>)}
              </select>
            </label>
            <p className="profile">
              {device.type} · {device.count} × {device.diameter} mm · {device.screen.toLowerCase()} screen
              <br /><span className="confidence">{device.confidence}</span>
            </p>
            <label>{mode === 'flower' ? 'Controller setting' : 'Target flower temperature'} (°{unit})
              <input type="number" step="any" min={min} max={max}
                value={displayedInput}
                onChange={event => setTemperatures({ ...temperatures, [mode]: { text: event.target.value, unit } })} />
            </label>
          </div>
          <div className="result" aria-live="polite" aria-atomic="true">
            <p>{mode === 'flower' ? 'Estimated flower temperature' : 'Estimated controller setting'}</p>
            <output className="result-number">{valid ? `${showTemp(result)}°${unit}` : '—'}</output>
            {valid ? (
              <dl>
                <div><dt>Base offset{savedOffset !== undefined && ' (custom)'}</dt><dd>{showDelta(base)}</dd></div>
                <div><dt>Adjustments</dt><dd>{adjustments > 0 && '+'}{showDelta(adjustments)}</dd></div>
                <div><dt>Total offset</dt><dd>{showDelta(total)}</dd></div>
              </dl>
            ) : <p>Enter a temperature from {min} to {max}°{unit}, a whole heat soak from 0 to 120 seconds, and a load from 10 to 1,000 mg.</p>}
          </div>
        </div>
        <details className="advanced">
          <summary>Advanced settings</summary>
          <div className="fields">
            <label>Draw speed<select value={draw} onChange={event => setDraw(event.target.value as keyof typeof drawDeltas)}>
              {Object.keys(drawDeltas).map(speed => <option key={speed}>{speed}</option>)}
            </select></label>
            <label>Heat soak (seconds)<input type="number" min="0" max="120" step="1" value={soak} onChange={event => setSoak(event.target.value)} /></label>
            <label>Load size (mg)<input type="number" min="10" max="1000" step="any" value={load} onChange={event => setLoad(event.target.value)} /></label>
            <label>Flower condition<select value={condition} onChange={event => setCondition(event.target.value as keyof typeof conditionDeltas)}>
              {Object.keys(conditionDeltas).map(option => <option key={option}>{option}</option>)}
            </select></label>
          </div>
          <Calibration key={`${device.name}:${unit}:${savedOffset}`} unit={unit} saved={savedOffset} onSave={saveOffset} />
        </details>
      </section>

      <FlowerGuide />
      <details className="panel storage">
        <summary>My saved settings</summary>
        <p>{storageAvailable
          ? 'Your selected device, units, and saved offsets stay in this browser. Use a settings file to move them to another browser or domain.'
          : 'Browser storage is unavailable. You can still export your settings to a file.'}</p>
        <div className="actions">
          <button type="button" onClick={exportSettings}>Export settings</button>
          <label>Import settings (replaces current settings)
            <input type="file" accept=".json,application/json" onChange={async event => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              try {
                setSettings(parseSettings(await file.text()))
                setStatus('Settings imported.')
              } catch {
                setStatus('Could not read a BVCalc settings file. Your settings are unchanged.')
              }
            }} />
          </label>
        </div>
        {status && <p role="status">{status}</p>}
      </details>
    </main>
  )
}
