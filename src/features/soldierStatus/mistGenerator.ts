import { INJURIES, ZONES, type Soldier, type Zone } from './model'

export interface MistInput {
  mechanism: string
  signs: string
  treatment: string
}

const injured = (s: Soldier) => Object.entries(s.injuries).filter(([, i]) => i && i !== 'ok') as [Zone, 'minor' | 'fracture' | 'massive'][]

export function buildMist(s: Soldier, input: Partial<MistInput>) {
  const injuries = injured(s).map(([zone, i]) => `${ZONES[zone]}: ${INJURIES[i].label}`)
  const treatment = [
    s.tourniquetAt && `Staza założona ${s.tourniquetAt.slice(11, 16)}Z (${s.tourniquetAt.slice(0, 10)})`,
    input.treatment?.trim(),
  ].filter(Boolean)
  return [
    `MIST – ${s.name}`,
    `M: ${input.mechanism?.trim() || 'nie podano'}`,
    `I: ${injuries.join('; ') || 'nie zaznaczono'}`,
    `S: ${input.signs?.trim() || 'nie podano'}`,
    `T: ${treatment.join('; ') || 'nie podano'}`,
    `Grupa krwi: ${s.blood} | Alergie: ${s.allergies.trim() || 'nie podano'}`,
  ].join('\n')
}

// Tylko propozycja: pilność i sposób transportu ocenia ratownik
export function suggestLines(s: Soldier) {
  const list = injured(s)
  const urgent = Boolean(s.tourniquetAt) || list.some(([, i]) => i === 'massive')
  const litter = list.some(([zone, i]) => /(Leg|Knee|Shin|Foot)$/.test(zone) || (i !== 'minor' && ['head', 'face', 'neck', 'chest', 'stomach', 'pelvis', 'upperBack', 'lowerBack', 'buttocks'].includes(zone)))
  return {
    l3: `1 ${urgent ? 'A (pilny)' : list.some(([, i]) => i === 'fracture') ? 'C (priorytetowy)' : 'D (rutynowy)'} – sprawdź`,
    l5: `${litter ? 'L1' : 'A1'} – sprawdź`,
  }
}
