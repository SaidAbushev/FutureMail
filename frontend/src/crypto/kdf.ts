/**
 * Key derivation using PBKDF2 (browser-compatible alternative to Argon2id).
 *
 * Note: Argon2id is used on the server side. In the browser we use PBKDF2
 * with high iteration count via Web Crypto API for key derivation from passwords.
 */

import { toBase64, fromBase64 } from './aes-gcm'

const ITERATIONS = 600_000
const KEY_LENGTH = 32 // 256 bits
const SALT_LENGTH = 16

export async function deriveKey(
  secret: string,
  saltB64?: string,
): Promise<{ key: CryptoKey; salt: string; kdfParams: string }> {
  const salt = saltB64
    ? fromBase64(saltB64)
    : crypto.getRandomValues(new Uint8Array(SALT_LENGTH))

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    'PBKDF2',
    false,
    ['deriveKey'],
  )

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: KEY_LENGTH * 8 },
    true,
    ['encrypt', 'decrypt'],
  )

  const kdfParams = JSON.stringify({
    algorithm: 'PBKDF2',
    iterations: ITERATIONS,
    hash: 'SHA-256',
  })

  return { key, salt: toBase64(salt.buffer), kdfParams }
}
