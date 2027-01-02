import { INJURIES, ZONES, type Sex, type Soldier, type Zone } from './model'

type Part = [Zone, string]

// Połowa ciała po lewej stronie rysunku; druga powstaje przez odbicie
const LIMBS: [string, string][] = [
  ['Shoulder', '23,36 34,34 34,48 22,50'], ['Arm', '22,51 33,49 29,72 20,71'], ['Elbow', '20,72 29,73 27,81 18,80'],
  ['Forearm', '18,81 27,82 20,110 13,108'], ['Hand', '13,110 20,112 17,126 9,122'], ['Leg', '34,104 49,110 47,148 37,148'],
  ['Knee', '37,149 47,149 46,162 38,162'], ['Shin', '38,163 46,163 45,202 40,202'], ['Foot', '39,204 46,204 46,214 34,214'],
]
const HEAD = '43,2 57,2 61,11 39,11'
const FACE = '39,12 61,12 58,22 50,26 42,22'
const NECK = '45,27 55,27 56,33 44,33'
const UPPER = '35,34 65,34 63,64 37,64'
const LOWER = '37,65 63,65 61,86 39,86'
const HIPS = '39,87 61,87 66,102 50,108 34,102'

const FRONT: Part[] = [['head', HEAD], ['face', FACE], ['neck', NECK], ['chest', UPPER], ['stomach', LOWER], ['pelvis', HIPS]]
const BACK: Part[] = [['head', `${HEAD} 58,22 50,26 42,22`], ['neck', NECK], ['upperBack', UPPER], ['lowerBack', LOWER], ['buttocks', HIPS]]

// Sylwetka kobieca: węższe barki i talia, szersze biodra
const width = (y: number) => (y < 30 ? 0.93 : y < 60 ? 0.86 : y < 85 ? 0.82 : y < 130 ? 1.13 : 0.95)

function shape(points: string, mirror: boolean, female: boolean) {
  return points
    .split(' ')
    .map((p) => {
      const [x, y] = p.split(',').map(Number)
      const fitted = female ? 50 + (x - 50) * width(y) : x
      return `${mirror ? 100 - fitted : fitted},${y}`
    })
    .join(' ')
}

export default function BodyMap({ injuries, sex = 'm', onPick, className }: { injuries: Soldier['injuries']; sex?: Sex; onPick?: (zone: Zone) => void; className: string }) {
  const view = (back: boolean) => {
    // Z przodu prawa strona żołnierza jest po lewej stronie rysunku, z tyłu odwrotnie
    const [near, far] = back ? ['left', 'right'] : ['right', 'left']
    const parts: [Zone, string, boolean][] = [
      ...(back ? BACK : FRONT).map(([z, p]): [Zone, string, boolean] => [z, p, false]),
      ...LIMBS.flatMap(([n, p]): [Zone, string, boolean][] => [[`${near}${n}` as Zone, p, false], [`${far}${n}` as Zone, p, true]]),
    ]
    return (
      <g transform={back ? 'translate(100 0)' : undefined}>
        {parts.map(([zone, points, mirror]) => {
          const injury = injuries[zone] ?? 'ok'
          return (
            <polygon key={zone} points={shape(points, mirror, sex === 'f')} fill={INJURIES[injury].color} stroke={INJURIES[injury].color} strokeWidth={1.5} strokeLinejoin="round" className={`${injury === 'massive' ? 'animate-pulse' : ''} ${onPick ? 'cursor-pointer' : ''}`} onClick={() => onPick?.(zone)}>
              <title>{`${ZONES[zone]}: ${INJURIES[injury].label}`}</title>
            </polygon>
          )
        })}
        <text x={50} y={225} textAnchor="middle" fontSize={8} fill="currentColor">{back ? 'Tył' : 'Przód'}</text>
      </g>
    )
  }

  return (
    <svg viewBox="0 0 200 228" className={className} role="img" aria-label="Sylwetka z urazami">
      {view(false)}
      {view(true)}
    </svg>
  )
}
