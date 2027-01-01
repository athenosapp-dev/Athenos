import L from 'leaflet'

// Kafelki OpenStreetMap przyciemnione filtrem CSS: nie wymagają klucza API
export const darkTiles = () =>
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
    maxNativeZoom: 19,
    maxZoom: 19,
    className: '[filter:invert(1)_hue-rotate(180deg)_brightness(0.9)_contrast(0.9)]',
  })
