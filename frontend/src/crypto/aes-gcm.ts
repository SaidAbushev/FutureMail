/**
 * AES-256-GCM encryption/decryption using Web Crypto API.
 */

const NONCE_LENGTH = 12 // 96 bits
const KEY_LENGTH = 32 // 256 bits

function toBase64(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export async function generateKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    { name: 'AES-GCM', length: KEY_LENGTH * 8 },
    true,
    ['encrypt', 'decrypt'],
  )
}

export async function exportKey(key: CryptoKey): Promise<string> {
  const raw = await crypto.subtle.exportKey('raw', key)
  return toBase64(raw)
}

export async function importKey(keyB64: string): Promise<CryptoKey> {
  const raw = fromBase64(keyB64)
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, true, [
    'encrypt',
    'decrypt',
  ])
}

export async function encrypt(
  key: CryptoKey,
  plaintext: string,
  aad?: string,
): Promise<{ ciphertext: string; nonce: string }> {
  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_LENGTH))
  const encoded = new TextEncoder().encode(plaintext)

  const params: AesGcmParams = { name: 'AES-GCM', iv: nonce }
  if (aad) {
    params.additionalData = new TextEncoder().encode(aad)
  }

  const cipherBuffer = await crypto.subtle.encrypt(params, key, encoded)

  return {
    ciphertext: toBase64(cipherBuffer),
    nonce: toBase64(nonce.buffer),
  }
}

export async function decrypt(
  key: CryptoKey,
  ciphertextB64: string,
  nonceB64: string,
  aad?: string,
): Promise<string> {
  const ciphertext = fromBase64(ciphertextB64)
  const nonce = fromBase64(nonceB64)

  const params: AesGcmParams = { name: 'AES-GCM', iv: nonce }
  if (aad) {
    params.additionalData = new TextEncoder().encode(aad)
  }

  const plainBuffer = await crypto.subtle.decrypt(params, key, ciphertext)
  return new TextDecoder().decode(plainBuffer)
}

export { toBase64, fromBase64 }
