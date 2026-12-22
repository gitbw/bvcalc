export const devices = [
  { name: 'RubyTwist', type: 'Injector', delta: 165, diameter: 3, count: 230, screen: 'Metal', confidence: 'Community thermocouple report' },
  { name: 'B0 (Cannabis Hardware)', type: 'Injector', delta: 170, diameter: 3, count: 200, screen: 'Metal', confidence: 'Community estimate' },
  { name: 'Qaroma', type: 'Injector', delta: 175, diameter: 3, count: 180, screen: 'Metal', confidence: 'Community estimate' },
  { name: 'Universal Baller', type: 'Diffuser', delta: 85, diameter: 2, count: 500, screen: 'Glass', confidence: 'Community thermocouple report' },
  { name: 'B1 (Cannabis Hardware)', type: 'Diffuser', delta: 110, diameter: 3, count: 350, screen: 'Glass', confidence: 'Community estimate' },
  { name: 'B2 (Cannabis Hardware)', type: 'Diffuser', delta: 75, diameter: 3, count: 700, screen: 'Glass', confidence: 'Community estimate' },
  { name: 'Taroma', type: 'Diffuser', delta: 95, diameter: 3, count: 400, screen: 'Glass', confidence: 'Community estimate' },
  { name: 'Freight Train Pro', type: 'Diffuser', delta: 80, diameter: 2.5, count: 600, screen: 'Glass', confidence: 'Community estimate' },
]

export const drawDeltas = { Slow: 0, Moderate: 10, Fast: 25 }
export const conditionDeltas = { Dry: -5, Cured: 0, Sticky: 10 }
export const soakDelta = (seconds: number) => seconds >= 30 ? -15 : seconds >= 15 ? -8 : 0
export const loadDelta = (mg: number) => mg >= 400 ? 10 : mg <= 100 ? -5 : 0

export type Settings = {
  version: 1
  device: string
  unit: 'F' | 'C'
  offsets: Record<string, number>
}

export const settingsKey = 'bvcalc-flower-settings'
export const defaultSettings: Settings = { version: 1, device: devices[0].name, unit: 'F', offsets: {} }

export function parseSettings(text: string): Settings {
  const value = JSON.parse(text)
  if (value?.version !== 1 || !devices.some(device => device.name === value.device)
    || (value.unit !== 'F' && value.unit !== 'C')
    || !value.offsets || typeof value.offsets !== 'object' || Array.isArray(value.offsets)) {
    throw new Error('Invalid BVCalc settings')
  }

  const offsets: Record<string, number> = {}
  for (const [name, offset] of Object.entries(value.offsets)) {
    if (!devices.some(device => device.name === name)
      || typeof offset !== 'number' || !Number.isFinite(offset) || offset < 0 || offset > 400) {
      throw new Error('Invalid device offset')
    }
    offsets[name] = offset
  }
  return { version: 1, device: value.device, unit: value.unit, offsets }
}

export function readSettings(): Settings {
  try {
    const stored = localStorage.getItem(settingsKey)
    return stored ? parseSettings(stored) : defaultSettings
  } catch {
    return defaultSettings
  }
}
