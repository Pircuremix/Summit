"""List or restore a checked copy to a new data directory, even if startup fails."""

from pathlib import Path
import argparse
from packages.storage import recovery
from summit import DATA, SPACE

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--snapshot")
    parser.add_argument("--into", type=Path)
    args = parser.parse_args()
    path = DATA / (SPACE + ".sqlite3")
    if args.snapshot and args.into:
        recovery.recover(path, args.snapshot, args.into)
        print("Recovered into a separate folder. Use SUMMIT_HOME with sync disabled.")
    else:
        for entry in recovery.list_backups(path):
            print(entry.name)
