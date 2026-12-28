"""List dependencies of a lesson, control or objective, or export the full catalogue."""

from pathlib import Path
import sys, json

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import catalogue, summit

impact = catalogue.dependencies(summit.CATALOGUE)
print(
    json.dumps(
        impact.get(sys.argv[1], [])
        if len(sys.argv) > 1
        else dict(items=summit.CATALOGUE, impact=impact)
    )
)
