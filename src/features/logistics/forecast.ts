export interface Reading {
  t: number
  value: number
}

const HOUR = 3_600_000
const MIN_SPAN = 0.5 * HOUR
const HORIZON = 240

// Średni spadek w % na godzinę; dostawy (wzrosty) nie są zużyciem
export function burnRate(readings: Reading[]): number | null {
  if (readings.length < 2) return null
  const span = readings[readings.length - 1].t - readings[0].t
  if (span < MIN_SPAN) return null
  const used = readings.slice(1).reduce((sum, r, i) => sum + Math.max(0, readings[i].value - r.value), 0)
  return used / (span / HOUR)
}

function percentile(sorted: number[], p: number) {
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))]
}

export function simulate(level: number, rate: number, maxDelay: number, random = Math.random, runs = 1000) {
  const empty: number[] = []
  const delays: number[] = []
  for (let run = 0; run < runs; run++) {
    let left = level
    let hours = 0
    while (left > 0 && hours < HORIZON) {
      // 15% godzin to skok intensywności (x2,5)
      const factor = random() < 0.15 ? 2.5 : 0.5 + random() * 0.8
      const use = rate * factor
      hours += use >= left ? left / use : 1
      left -= use
    }
    empty.push(Math.min(hours, HORIZON))
    delays.push(random() * maxDelay)
  }
  empty.sort((a, b) => a - b)
  delays.sort((a, b) => a - b)
  return {
    p50: percentile(empty, 0.5),
    // Wariant pesymistyczny: w 90% przebiegów zapas wystarcza co najmniej tyle
    p90: percentile(empty, 0.1),
    delay90: percentile(delays, 0.9),
  }
}
