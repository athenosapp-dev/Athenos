import { describe, expect, it } from 'vitest'
import { decryptText, encryptText, isEncrypted } from './crypto'

describe('szyfrowanie backupu', () => {
  it('odtwarza treść i odrzuca złe hasło', async () => {
    const sealed = await encryptText('zażółć gęślą jaźń', 'haslo-testowe')
    expect(isEncrypted(sealed)).toBe(true)
    expect(sealed).not.toContain('gęślą')
    expect(await decryptText(sealed, 'haslo-testowe')).toBe('zażółć gęślą jaźń')
    await expect(decryptText(sealed, 'inne-haslo')).rejects.toThrow('Błędne hasło')
  })
})
