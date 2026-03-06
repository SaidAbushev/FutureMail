"""AES-256-GCM authenticated encryption."""

import os
import base64

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

NONCE_LENGTH = 12  # 96 bits
KEY_LENGTH = 32  # 256 bits


def generate_key() -> bytes:
    """Generate a random 256-bit key."""
    return os.urandom(KEY_LENGTH)


def encrypt(key: bytes, plaintext: bytes, aad: bytes | None = None) -> tuple[str, str]:
    """Encrypt plaintext with AES-256-GCM.

    Returns (ciphertext_b64, nonce_b64).
    """
    nonce = os.urandom(NONCE_LENGTH)
    aesgcm = AESGCM(key)
    ciphertext = aesgcm.encrypt(nonce, plaintext, aad)
    return base64.b64encode(ciphertext).decode(), base64.b64encode(nonce).decode()


def decrypt(key: bytes, ciphertext_b64: str, nonce_b64: str, aad: bytes | None = None) -> bytes:
    """Decrypt ciphertext with AES-256-GCM."""
    ciphertext = base64.b64decode(ciphertext_b64)
    nonce = base64.b64decode(nonce_b64)
    aesgcm = AESGCM(key)
    return aesgcm.decrypt(nonce, ciphertext, aad)
