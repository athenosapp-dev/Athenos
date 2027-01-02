// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { isLocked, lock, openCard, unlock } from './vault'

test('blokada usuwa jawne dane, a odblokowanie je przywraca', async () => {
  localStorage.setItem('athenos_test', 'tajne')
  localStorage.setItem('athenos_profile_v1', JSON.stringify({ name: 'Test', contact: 'ukryty' }))
  await lock('dlugie-haslo', '4321')
  expect(isLocked()).toBe(true)
  expect(localStorage.getItem('athenos_test')).toBeNull()

  const card = await openCard('4321')
  expect(card.name).toBe('Test')
  expect(card.contact).toBeUndefined()
  await expect(unlock('4321')).rejects.toThrow()
  expect(isLocked()).toBe(true)

  await unlock('dlugie-haslo')
  expect(localStorage.getItem('athenos_test')).toBe('tajne')
  expect(isLocked()).toBe(false)
}, 30_000)
