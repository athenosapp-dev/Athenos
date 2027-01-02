// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { isLocked, lock, unlock } from './vault'

test('blokada usuwa jawne dane, a odblokowanie je przywraca', async () => {
  localStorage.setItem('athenos_test', 'tajne')
  await lock('dlugie-haslo')
  expect(isLocked()).toBe(true)
  expect(localStorage.getItem('athenos_test')).toBeNull()
  await expect(unlock('zle-haslo')).rejects.toThrow()
  expect(isLocked()).toBe(true)
  await unlock('dlugie-haslo')
  expect(localStorage.getItem('athenos_test')).toBe('tajne')
  expect(isLocked()).toBe(false)
}, 20_000)
