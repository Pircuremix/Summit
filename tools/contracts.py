"""Check manifests and inventory before any package is promoted."""
from pathlib import Path
import json
from jsonschema import Draft202012Validator

root=Path(__file__).resolve().parents[1]
schema=json.loads((root/"packages/contracts/course.schema.json").read_text())
Draft202012Validator.check_schema(schema)
validator=Draft202012Validator(schema)
manifests=list((root/"courses").glob("*/manifest.json"))
assert manifests
for path in manifests:
    data=json.loads(path.read_text())
    validator.validate(data)
    assert data["slug"]==path.parent.name
    folder=root if data["slug"]=="cissp" else path.parent
    for file in data["inputs"]:
        assert (folder/file).is_file(),file
    assert len((folder/"course.txt").read_text().splitlines())==data["days"]
    print(data["slug"],data["version"],data["status"])
