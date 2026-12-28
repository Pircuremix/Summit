"""Prove selected safety invariants detect regressions in isolated copies."""

import subprocess, tempfile, sys, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
cases = [
    (
        "storage.py",
        "WHERE id=1 AND revision=?",
        "WHERE id=1 AND revision>=?",
        "test_storage.Persistence.test_second_writer_cannot_replace_newer_work",
    ),
    (
        "storage.py",
        "if not self.valid(event):",
        "if False:",
        "test_storage.Persistence.test_mid_batch_failure_is_atomic",
    ),
    (
        "updater.py",
        "    verify(archive)",
        "    pass",
        "test_summit.UpdateTests.test_reject_unsigned",
    ),
]
with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    for path in [*ROOT.glob("*.py"), *ROOT.glob("*.txt"), *ROOT.glob("*.json")]:
        shutil.copy(path, folder)
    for sub in ["packages", "courses", "quality"]:
        shutil.copytree(ROOT / sub, folder / sub, ignore=shutil.ignore_patterns("__pycache__"))
    for file, old, new, test in cases:
        path = folder / file
        original = path.read_text()
        assert original.count(old) == 1
        run = lambda: subprocess.run(
            [sys.executable, "-B", "-m", "unittest", test], cwd=folder, capture_output=True
        )
        assert run().returncode == 0, test
        path.write_text(original.replace(old, new))
        result = run()
        assert result.returncode and b"FAILED (" in result.stderr, test
        print("Killed mutant", test)
        path.write_text(original)
