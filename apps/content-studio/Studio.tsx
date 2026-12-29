import { useState } from 'react';
import type { Model } from '../../packages/contracts/model';
export function Studio({ m }: { m: Model }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [pending, setPending] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [id, setId] = useState(m.items[0].id);
  const q = m.bank[id],
    d = m.days[q.day - 1],
    meta = m.catalogue[id];
  const matches = m.items.filter((i) =>
    (!pending || m.catalogue[i.id].status === 'Pending review') &&
    (!flagged || m.catalogue[i.id].flags.length > 0) &&
    (!filter || m.catalogue[i.id].difficulty === filter) &&
    [i.id, ...Object.values(i.labels ?? {}), i.stem, i.answer, m.days[i.day - 1].obj, m.days[i.day - 1].reading, ...m.catalogue[i.id].flags]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <h1>Content studio</h1>
      <p>Editorial preview · Answer keys visible. Review evidence is managed in Git.</p>
      <div className="split">
        <article>
          <label htmlFor="query">Search questions</label>
          <input id="query" value={query} onChange={(e) => setQuery(e.target.value)} />
          <p>{matches.length} matches · Showing up to 40</p>
          <div className="scroll">
            {matches.slice(0, 40).map((i) => (
              <button
                key={i.id}
                className={id === i.id ? 'active' : ''}
                onClick={() => setId(i.id)}
              >
                {i.id} · {i.stem}
              </button>
            ))}
          </div>
        </article>
        <article>
          <small>
            {d.obj} · {d.title} · {q.kind}
          </small>
          <h2>{q.stem}</h2>
          {Object.entries(q.choices).map(([k, v]) => (
            <details key={k}>
              <summary>
                {k === q.answer ? '✓ ' : ''}
                {q.labels?.[k] ?? k}
              </summary>
              <p>{v}</p>
              {meta.distractors?.[k] && <p>Check {meta.distractors[k].category} · {meta.distractors[k].cue}</p>}
              {d.coach && <p>Example · {d.coach.examples[k] ?? d.coach.examples[v]}</p>}
            </details>
          ))}
          <aside>{q.why}</aside>
          <p>Reading · {d.reading}</p>
          <small>
            Revision {meta?.revision.slice(0, 12)} · {meta?.status || 'Unreviewed'}
          </small>
          {d.coach && <details><summary>Application and evidence</summary>
            <p>{d.coach.prompt}</p><p>{d.coach.action}</p><p>{d.coach.evidence}</p>
          </details>}
          {meta?.flags.map((f) => <p key={f}>{f}</p>)}
        </article>
      </div>
      <details>
        <summary>Academic audit</summary>
        <p>Filters affect the list. The selected item stays open for comparison. Flags are screening signals. Verify each source passage independently.</p>
        <label>Question form
          <select value={filter} onChange={e=>setFilter(e.target.value)}>
            <option value="">All forms</option>
            {['decision','recognition','reverse recall'].map(form=><option key={form}>{form}</option>)}
          </select>
        </label>
        <label><input type="checkbox" checked={pending} onChange={e=>setPending(e.target.checked)} /> Pending review</label>
        <label><input type="checkbox" checked={flagged} onChange={e=>setFlagged(e.target.checked)} /> Wording flags</label>
        <p>Selected {id} · {meta.difficulty} · {meta.status}</p>
        {Array.from(new Set(m.items.map(i=>i.domain))).sort().map(domain=>{
          const pool=matches.filter(i=>i.domain===domain);
          return <p key={domain}>Domain {domain} · {pool.filter(i=>i.kind==='Case').length} decisions of {pool.length} matches</p>;
        })}
      </details>
    </>
  );
}
