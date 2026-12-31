import { formatOffset, OP_STATUS, PHASE_STATUS, PRIORITY, SECTIONS, TASK_STATUS, type OperationPlan } from './model'

export function toText(op: OperationPlan) {
  const opord = SECTIONS.flatMap((s) => [
    '',
    s.title.toUpperCase(),
    ...Object.entries(s.fields).map(([key, label]) => `${label}: ${op.opord[`${s.id}.${key}`] || '-'}`),
  ])
  const phases = [...op.phases]
    .sort((a, b) => a.offsetMinutes - b.offsetMinutes)
    .map((p) => `${formatOffset(p.offsetMinutes)}  ${p.name} [${PHASE_STATUS[p.status]}] ${p.description}`)
  const tasks = op.tasks.map(
    (t) => `- ${t.title} | ${t.assignedUnit || '-'} | ${PRIORITY[t.priority]} | ${TASK_STATUS[t.status]} | ${formatOffset(t.dueOffsetMinutes)}`,
  )
  return [
    `${op.classificationLabel}`,
    `ROZKAZ OPERACYJNY: ${op.codename}`,
    `Status: ${OP_STATUS[op.status]}`,
    `Godzina H: ${op.hHour.slice(0, 16).replace('T', ' ')}Z`,
    ...opord,
    '', 'FAZY', ...phases,
    '', 'ZADANIA', ...tasks,
  ].join('\n')
}

export function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name.replace(/[^\p{L}\p{N}_.-]+/gu, '_')
  link.click()
  URL.revokeObjectURL(url)
}
