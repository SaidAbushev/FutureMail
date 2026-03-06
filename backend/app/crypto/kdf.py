"""Key derivation using Argon2id."""

import os
import base64

from argon2.low_level import hash_secret_raw, Type


DEFAULT_TIME_COST = 3
DEFAULT_MEMORY_COST = 65536  # 64 MB
DEFAULT_PARALLELISM = 4
KEY_LENGTH = 32  # 256 bits


def derive_key(
    secret: str,
    salt: bytes | None = None,
    time_cost: int = DEFAULT_TIME_COST,
    memory_cost: int = DEFAULT_MEMORY_COST,
    parallelism: int = DEFAULT_PARALLELISM,
) -> tuple[bytes, bytes, str]:
    """Derive a 256-bit key from a secret using Argon2id.

    Returns (key, salt, kdf_params_json).
    """
    if salt is None:
        salt = os.urandom(16)

    key = hash_secret_raw(
        secret=secret.encode("utf-8"),
        salt=salt,
        time_cost=time_cost,
        memory_cost=memory_cost,
        parallelism=parallelism,
        hash_len=KEY_LENGTH,
        type=Type.ID,
    )

    import json
    kdf_params = json.dumps({
        "time_cost": time_cost,
        "memory_cost": memory_cost,
        "parallelism": parallelism,
    })

    return key, salt, kdf_params
