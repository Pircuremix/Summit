# Summit • CISSP

Linux study preview 0.1.0. A local browser app for a self-paced 100-day course. Independent of ISC2. This is a practice supplement with an editorial backlog, not a complete exam preparation guarantee.

## CachyOS / KDE Wayland

Use Git, Python 3.10 or newer, GNU coreutils, tar and a default browser. On CachyOS install missing packages with pacman. No Python packages or root access are required to run the app.

```fish
git clone -b preview https://github.com/Pircuremix/cissp-studying.git
cd cissp-studying
./launch
```

Run ./launch again from the same folder next time. Keep the terminal open. Ctrl+C stops the server. Use ./launch --no-browser to print a private loopback address. The browser handles fractional scaling. A normal git clone of preview is required for updates. ZIP and release archives are offline snapshots.

Before opening, the launcher checks the fixed GitHub preview branch over HTTPS, stages a fast-forward candidate in a temporary directory, runs Python tests and updates a clean checkout. It trusts repository writers to execute code as your user, including staged tests. There is no independent signing authority. Run env SUMMIT_OFFLINE=1 ./launch to skip updates. For recovery use a separate checkout of a previous reviewed SHA and launch offline. Back up data before migrations.

## Your first week

Start with Today. Write the decision before reading the distinctions. Complete the case and five recall prompts, retrying every miss. Explain the strongest alternative in your own words. The journal preserves your predictions. Start subsequent sessions with Review. For transfer, ask what changes if the business cannot tolerate an outage. At the end of each week, try ten mixed cases and revisit your two weakest domains. Run the four optional labs when their lessons appear. After day 100, keep reviewing due cards and practice with independent official questions.

Choose your target date in Library. April 15, 2027 switches domain labels and practice weights, not the lesson corpus. Both outlines are linked there. Official exam scope takes precedence. Objective 3.7 requires external reading. Subtopic coverage and independent answer review remain incomplete. See sources.json for official books, references and standards. No exam dumps, proprietary books or recalled items are included.

## Local data and sync

By default ~/.local/share/summit/cissp-v1 stores plaintext events. Use a private folder with a trusted sync provider on both computers to enable exchange. Example for fish after configuring your provider:

```fish
set -Ux SUMMIT_SYNC "$HOME/Sync/Summit"
```

Reload to merge. Each event is a separate immutable JSON file. Back up both stores. Deleting a file on one device does not delete replicas. Never put secrets in notes. No account, analytics, hosted sync server or mobile app is included.

## Quality checks

Run python3 -m unittest -v and node journey.js (Node 20+). For a browser check install Playwright in a development virtual environment, run python3 -m playwright install chromium and python3 smoke.py. Run python3 monitor.py online to check outline markers and review deadlines. See AGENTS.md for promotion rules.
