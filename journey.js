// Exercise real ES modules against a disposable loopback server without evaluating source strings.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');

async function main() {
  const dir = fs.mkdtempSync('./test-');
  const child = spawn('python3', ['summit.py', '--no-browser'], {
    env: { ...process.env, SUMMIT_HOME: dir, SUMMIT_SYNC: '' },
  });
  child.stderr.pipe(process.stderr);
  try {
    const [output] = await once(child.stdout, 'data');
    const base = String(output).trim();
    const nativeFetch = global.fetch;
    global.fetch = (path, options = {}) =>
      nativeFetch(base + path, {
        ...options,
        headers: { ...options.headers, Origin: new URL(base).origin },
      });
    const nodes = {};
    const empty = () => {};
    global.document = {
      querySelector: (key) =>
        (nodes[key] ??= {
          value: '',
          focus: empty,
          scrollIntoView: empty,
          classList: { toggle: empty },
        }),
      querySelectorAll: () => [],
      documentElement: { dataset: {}, style: {}, classList: { toggle: empty } },
      addEventListener: empty,
    };
    global.window = { scrollTo: empty, addEventListener: empty };
    const {
      model: m,
      save,
      load,
      record,
      dayMs,
      initialize,
      due,
      edition,
    } = await import('./ui/model.mjs');
    const { mount } = await import('./ui/core.mjs');
    const { home, statistics, goals } = await import('./ui/stats.mjs');
    const { lesson, course, review, labs, library, settings } = await import('./ui/study.mjs');
    const { question, practice, examPool, pick } = await import('./ui/practice.mjs');
    mount({});
    await load();
    const payload = await (await fetch('data')).json();
    await save({}, [record('note', 1, 'memo')]);
    await load();
    assert.equal(m.notes[1], 'memo');
    for (const render of [
      home,
      statistics,
      goals,
      course,
      review,
      practice,
      labs,
      library,
      settings,
    ])
      render();
    const {searchIndex,findEntries}=await import('./ui/knowledge.mjs');
    const concepts=searchIndex();
    assert.equal(concepts.length,500);
    assert.equal(findEntries(concepts,'recovery point objective')[0].entry.term,'RPO');
    assert.equal(findEntries(concepts,'RPO',2).length,0);
    assert.equal(findEntries(concepts,'',0,true).length,0);
    for(const {entry} of concepts) {
      assert.equal(findEntries(concepts,entry.term)[0].entry.term,entry.term);
      assert.equal(m.bank[entry.ids[0]].answer,entry.term);
      assert.equal(m.bank[entry.ids[1]].answer,entry.definition);
    }
    for (const day of m.days) {
      assert.equal(findEntries(concepts,'day '+day.day).length,5);
      lesson(day, true);
      assert(nodes.main.innerHTML.includes(day.case));
      assert(nodes.main.innerHTML.includes(day.reading));
      for(const x of ['theory','prompt','response'])
        assert(nodes.main.innerHTML.includes(day.knowledge[x]), day.day+' '+x);
      assert(nodes.main.innerHTML.includes(day.coach.prompt));
      const {normalizeTerm}=await import('./ui/coaching.mjs');
      assert.equal(new Set(day.terms.map(([term])=>normalizeTerm(term))).size,5);
      assert(nodes.main.innerHTML.includes('Recall without choices'));
    }
    for (const q of m.items) {
      m.state.session = {
        type: "study",
        key: q.id,
        options: Object.keys(q.choices),
        selection: q.answer,
        day: q.day,
      };
      question();
      assert(nodes.main.innerHTML.includes(q.why));
      const {example} = await import('./ui/coaching.mjs');
      for(const option of Object.keys(q.choices)){
        const cue=example(q,option);
        assert(cue && nodes.main.innerHTML.includes(cue));
      }
      m.state.session.selection=Object.keys(q.choices).find(o=>o!==q.answer);
      question();
      assert(nodes.main.innerHTML.includes('When your choice would fit'));
    }
    for (const date of ['2027-04-14', '2027-04-15']) {
      initialize({ ...payload, events: [record('exam', 'date', date)] });
      for(const day of m.days){
        lesson(day,true);
        for(const pair of Object.values(day.tasks)){
          assert(nodes.main.innerHTML.includes(pair[+m.future]));
          assert(nodes.main.innerHTML.includes(pair[2]));
        }
      }
      library();
      assert.equal((nodes.main.innerHTML.match(/Practice [1-8]\.\d+ cases/g)||[]).length,61);
      const ids = examPool();
      assert.ok(ids.every(id=>m.bank[id].kind==="Case"));
      assert.equal(new Set(ids).size, date.endsWith('15') ? 125 : 100);
      edition().weights.forEach((w, i) =>
        assert.equal(
          ids.filter((id) => m.bank[id].domain === i + 1).length,
          Math.round((w * ids.length) / 100),
        ),
      );
    }
    for (let filter = 1; filter <= 8; filter++) {
      for (const mode of ['Case', 'Recall']) {
        const q = m.bank[pick(filter, mode, [])];
        assert.equal(q.domain, filter);
        assert.equal(q.kind, mode);
      }
    }
    const now = Date.now();
    const sample = (value, offset) => ({
      kind: 'answer',
      key: '1.10',
      value,
      at: now - offset * dayMs,
    });
    initialize({ ...payload, events: [sample('Integrity', 1.1)] });
    assert.deepEqual(due(), ['1.10']);
    initialize({ ...payload, events: [sample('Integrity', 1.1), sample('Integrity', 0)] });
    assert.deepEqual(due(), []);
    initialize({ ...payload, events: [sample('wrong', 0)] });
    assert.deepEqual(due(), ['1.10']);
    const events = Array.from({ length: 50000 }, (_, i) => {
      const q = m.items[i % m.items.length];
      return { kind: 'answer', key: q.id, value: q.answer, at: now - 50000 + i };
    });
    const started = performance.now();
    initialize({ ...payload, events });
    const ready = performance.now();
    for (let i = 0; i < 100; i++) pick(0, 'Mixed', []);
    const elapsed = performance.now() - ready;
    console.log(
      '50k attempts indexed in',
      Math.round(ready - started),
      'ms. 100 draws in',
      Math.round(elapsed),
      'ms.',
    );
    assert(elapsed < 5000, 'Adaptive selection regression');
    initialize({ ...payload, events: m.days.map((d) => record('complete', d.day, true)) });
    home();
    assert(nodes.main.innerHTML.includes('Course complete'));
    console.log('Study journey passed');
  } finally {
    child.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
