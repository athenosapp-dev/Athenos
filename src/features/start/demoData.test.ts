// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { isDrawings } from '../../drawings'
import { ROLES, type Role } from '../../store'
import { isOperations } from '../operations/model'
import { isReports } from '../reports/model'
import { isSoldiers } from '../soldierStatus/model'
import { demoData } from './demoData'

test('dane demo są poprawne i rosną z rolą', () => {
  let previous = 0
  for (const role of Object.keys(ROLES) as Role[]) {
    const data = demoData(role)
    expect(isDrawings(data.athenos_drawings_v1)).toBe(true)
    expect(isReports(data.athenos_reports_v1)).toBe(true)
    expect(isSoldiers(data.athenos_soldiers_v1)).toBe(true)
    expect(isOperations(data.athenos_operations_v1)).toBe(true)
    expect(data.athenos_units_v1.length).toBeGreaterThan(previous)
    previous = data.athenos_units_v1.length
  }
})
