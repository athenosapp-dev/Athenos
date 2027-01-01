export interface Weather {
  windFrom: number
  windSpeed: number
  clouds: number
  visibility: number
  precipitation: string
  updatedAt: string
}

export const EMPTY_WEATHER: Weather = { windFrom: 0, windSpeed: 0, clouds: 0, visibility: 10, precipitation: 'brak', updatedAt: '' }

export const isWeather = (value: unknown): value is Weather =>
  typeof value === 'object' && value !== null && Number.isFinite((value as Weather).windFrom) && Number.isFinite((value as Weather).windSpeed)

export const toKnots = (ms: number) => ms * 1.94384
