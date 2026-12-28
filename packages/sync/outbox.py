"""One bounded worker per server. Committed rows survive process shutdown."""
import threading
import sqlite3


class Outbox:
    def __init__(self, store, write):
        self.store = store
        self.write = write
        self.wake = threading.Event()
        self.stopping = False
        self.thread = threading.Thread(target=self.run, name="summit-mirror", daemon=True)

    def pending(self):
        with self.store.transaction() as db:
            return bool(db.execute("SELECT 1 FROM events WHERE pending=1 LIMIT 1").fetchone())

    def run(self):
        while True:
            self.wake.wait()
            self.wake.clear()
            if self.stopping:
                return
            try:
                while not self.stopping:
                    with self.store.transaction() as db:
                        first = db.execute("SELECT id FROM events WHERE pending=1 LIMIT 1").fetchone()
                    if not first or not self.store.flush(self.write):
                        break
                    with self.store.transaction() as db:
                        if db.execute("SELECT pending FROM events WHERE id=?",first).fetchone()[0]:
                            break  # Offline destination. Retry only after another wake.
            except sqlite3.Error:
                continue

    def close(self):
        self.stopping = True
        self.wake.set()
        self.thread.join(timeout=1)
