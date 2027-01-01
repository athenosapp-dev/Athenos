import { INJURIES, ZONES, type Soldier, type Zone } from './model'

// Widok od przodu: prawa strona żołnierza jest po lewej stronie rysunku
const SHAPES: Record<Zone, [number, number, number, number]> = {
  head: [38, 2, 24, 28], chest: [28, 34, 44, 36], stomach: [31, 73, 38, 32],
  rightArm: [10, 36, 15, 70], leftArm: [75, 36, 15, 70], rightLeg: [31, 109, 17, 84], leftLeg: [52, 109, 17, 84],
}

export default function BodyMap({ injuries, onPick, className }: { injuries: Soldier['injuries']; onPick?: (zone: Zone) => void; className: string }) {
  return (
    <svg viewBox="0 0 100 196" className={className} role="img" aria-label="Sylwetka z urazami">
      {(Object.keys(SHAPES) as Zone[]).map((zone) => {
        const [x, y, width, height] = SHAPES[zone]
        const injury = injuries[zone] ?? 'ok'
        const title = `${ZONES[zone]}: ${INJURIES[injury].label}`
        return (
          <rect key={zone} x={x} y={y} width={width} height={height} rx={zone === 'head' ? 12 : 5} fill={INJURIES[injury].color} className={`${injury === 'massive' ? 'animate-pulse' : ''} ${onPick ? 'cursor-pointer' : ''}`} onClick={() => onPick?.(zone)}>
            <title>{title}</title>
          </rect>
        )
      })}
    </svg>
  )
}
