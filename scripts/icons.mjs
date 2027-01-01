// Generuje ikony PNG z public/logo.svg przed budowaniem
import { readFileSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

const svg = readFileSync('public/logo.svg', 'utf8')
const square = svg.replace(' rx="24"', '')
const inner = square.slice(square.indexOf('<g'), square.lastIndexOf('</svg>'))
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" fill="#0f141a"/><g transform="translate(16 16) scale(.75)">${inner}</g></svg>`

for (const [name, source, size] of [
  ['icon-192.png', svg, 192],
  ['icon-512.png', svg, 512],
  ['icon-maskable-512.png', maskable, 512],
  ['apple-touch-icon.png', square, 180],
]) {
  const png = new Resvg(source, { fitTo: { mode: 'width', value: size } }).render().asPng()
  writeFileSync(`public/${name}`, png)
}
