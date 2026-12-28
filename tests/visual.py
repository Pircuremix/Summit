"""Compare coarse regional colors to a reviewed Linux browser baseline."""
import json
import subprocess
from pathlib import Path
import sys

baseline=Path(__file__).with_name("regions.json")
pages=["desktop","laptop","narrow","daylight","insights","studio"]

def regions(image):
    return list(subprocess.check_output(["convert",str(image),"-alpha","off","-scale","16x12!","-depth","8","rgb:-"]))

if __name__=="__main__":
    root=Path(sys.argv[1]) if len(sys.argv)>1 else Path("screens")
    data={p:regions(root/(p+".png")) for p in pages}
    if "--record" in sys.argv:
        baseline.write_text(json.dumps(data,separators=(",",":"))+"\n")
    else:
        expected=json.loads(baseline.read_text())
        for p,pixels in data.items():
            delta=[abs(x-y) for x,y in zip(pixels,expected[p],strict=True)]
            print(p, "average drift",round(sum(delta)/len(delta),2),"max",max(delta))
            assert sum(delta)/len(delta)<4 and max(delta)<85,p
