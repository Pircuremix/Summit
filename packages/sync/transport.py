"""Optional encrypted offline exchange. Both devices configure all recipients."""

import subprocess
import os
import json
import re
from pathlib import Path


def encrypted():
    return bool(os.getenv("SUMMIT_AGE_RECIPIENTS") or os.getenv("SUMMIT_AGE_KEY"))


def transform(data, decrypt=False):
    key = Path(os.environ.get("SUMMIT_AGE_KEY", "")).expanduser()
    recipients = os.environ.get("SUMMIT_AGE_RECIPIENTS", "").split()
    if (
        not key.is_file()
        or not recipients
        or not all(re.fullmatch(r"age1[a-z0-9]+", r) for r in recipients)
    ):
        raise ValueError("Missing age identity or recipient list")
    args = ["-d", "-i", str(key)] if decrypt else [x for r in recipients for x in ("-r", r)]
    try:
        return subprocess.run(
            ["age", *args], input=data, check=True, timeout=12, capture_output=True
        ).stdout
    except subprocess.SubprocessError as exc:
        raise ValueError("Encrypted exchange unavailable") from exc


def read(path):
    if path.stat().st_size > 131072:
        raise ValueError("Oversized record")
    data = path.read_bytes()
    return json.loads(transform(data, True) if path.suffix == ".age" else data)
