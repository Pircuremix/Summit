import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Download } from 'lucide-react';
import { create } from 'zustand';
import { init, use } from 'echarts/core';
import { RadarChart, LineChart } from 'echarts/charts';
import { RadarComponent, TooltipComponent, GridComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { question, type Model, type Node } from '../contracts/model';
import { summary, rate } from '../analytics/metrics';
import { Studio } from '../../apps/content-studio/Studio';
use([RadarChart, LineChart, GridComponent, RadarComponent, TooltipComponent, SVGRenderer]);

const useWindow = create<{ days: number; set: (days: number) => void }>((set) => ({
  days: 30,
  set: (days) => set({ days }),
}));
function Chart({ options, label }: { options: object; label: string }) {
  const div = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chart = init(div.current!, undefined, { renderer: 'svg' });
    chart.setOption({ animation: false, tooltip: { renderMode: 'richText' }, ...options });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(div.current!);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [options]);
  return <div ref={div} style={{ height: 300 }} role="img" aria-label={label} />;
}
const key = (date: Date) =>
  new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
function download(payload: object) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
  );
  a.download = 'summit-report-' + key(new Date()) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
type Props = { m: Model; nodes: Node[]; train: (id: string) => void };
function Insights({ m, nodes, train }: Props) {
  const { days, set } = useWindow();
  const [selected, select] = useState(key(new Date()));
  const dates = Array.from({ length: 91 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 90 + i);
    return key(d);
  });
  const sample = m.answers.filter((e) => !days || key(new Date(e.at)) >= dates[91 - days]);
  const stats = summary(m, sample);
  const first = new Map<string, boolean>();
  for (const e of sample) {
    if (!first.has(e.key)) first.set(e.key, e.value === m.bank[e.key].answer);
  }
  const sessions = [...stats.sessions.values()].reverse();
  const domains = m.domains.map((name, i) => {
    const group = nodes.filter((n) => n.domain === i + 1);
    return {
      name,
      mastered: group.filter((n) => n.rank === 'Mastered').length,
      total: group.length,
    };
  });
  const timeline = new Map<string, number[]>();
  for (const e of sample) {
    const date = key(new Date(e.at));
    const point = timeline.get(date) || [0, 0];
    point[0] += Number(m.bank[e.key].answer === e.value);
    point[1]++;
    timeline.set(date, point);
  }
  const report = {
    days,
    attempts: sample.length,
    correct: stats.correct,
    confidence: stats.confidence,
    seconds: stats.seconds,
    recall: stats.intervals,
    domains,
    byDate: Object.fromEntries(timeline),
  };
  const primary = getComputedStyle(document.documentElement).getPropertyValue('--accent');
  const text = getComputedStyle(document.documentElement).getPropertyValue('--muted');
  const activity = Object.entries(m.activity);
  const compare = (range: number, offset: number) =>
    activity
      .filter(([k]) => k >= dates[91 - range - offset] && (!offset || k < dates[91 - offset]))
      .reduce((s, [, n]) => s + n, 0);
  return (
    <>
      <div className="row">
        <h1>Insights</h1>
        <button onClick={() => download(report)}>
          <Download size={16} /> Export report
        </button>
      </div>
      <div className="row">
        <p>
          Attempts · {sample.length} &nbsp; Accuracy · {rate(stats.correct, sample.length)} &nbsp;
          Average elapsed · {stats.seconds === null ? '—' : stats.seconds + 's'}
        </p>
        <select aria-label="Report period" value={days} onChange={(e) => set(+e.target.value)}>
          {[7, 30, 90, 0].map((n) => (
            <option key={n} value={n}>
              {n ? n + ' days' : 'All attempts'}
            </option>
          ))}
        </select>
      </div>
      <Tabs.Root defaultValue="Progress">
        <Tabs.List aria-label="Analysis">
          {['Progress', 'Retention', 'Sessions'].map((t) => (
            <Tabs.Trigger key={t} value={t}>
              {t}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Content value="Progress">
          <article>
            <h2>Study calendar</h2>
            <p>
              Last seven days · {compare(7, 0)} vs {compare(7, 7)} previous &nbsp; Last 30 ·{' '}
              {compare(30, 0)} vs {compare(30, 30)} previous
            </p>
            <div className="heat">
              {dates.map((d) => (
                <button
                  key={d}
                  aria-label={d + ' · ' + (m.activity[d] || 0) + ' answers'}
                  aria-pressed={d === selected}
                  title={d}
                  style={{
                    background: m.activity[d] ? 'var(--mint)' : 'var(--lift)',
                    opacity: m.activity[d] ? Math.min(1, 0.45 + m.activity[d] / 30) : 1,
                  }}
                  onClick={() => select(d)}
                />
              ))}
            </div>
            <p>
              {selected} · {m.activity[selected] || 0} answers
            </p>
          </article>
          <div className="split">
            <article>
              <h2>Current mastery</h2>
              <Chart
                label="Mastered concepts per domain, listed below"
                options={{
                  radar: {
                    radius: '69%',
                    axisName: { color: text },
                    indicator: domains.map((d, i) => ({ name: 'D' + (i + 1), max: d.total })),
                  },
                  series: [
                    {
                      type: 'radar',
                      color: primary,
                      data: [{ name: 'Concepts', value: domains.map((d) => d.mastered) }],
                    },
                  ],
                }}
              />
              {domains.map((d, i) => (
                <p key={d.name}>
                  {i + 1} · {d.name} · {d.mastered}/{d.total}
                </p>
              ))}
            </article>
            <article>
              <h2>Accuracy by study day</h2>
              {timeline.size ? (
                <Chart
                  label="Daily percentage correct"
                  options={{
                    xAxis: {
                      type: 'category',
                      data: [...timeline.keys()],
                      axisLabel: { color: text },
                    },
                    yAxis: { max: 100, axisLabel: { color: text } },
                    series: [
                      {
                        type: 'line',
                        color: primary,
                        data: [...timeline.values()].map(([a, b]) => Math.round((100 * a) / b)),
                      },
                    ],
                  }}
                />
              ) : (
                <p>Answer a question to start a timeline.</p>
              )}
              <h2>Confidence</h2>
              {Object.entries(stats.confidence).map(([name, [a, b]]) => (
                <p key={name}>
                  {name} · {a}/{b} correct · {rate(a, b)}
                </p>
              ))}
              <aside>{stats.confidentErrors} confident mistakes</aside>
            </article>
          </div>
        </Tabs.Content>
        <Tabs.Content value="Retention">
          <article>
            <h2>Recall by gap since last try</h2>
            <p>Each repeat counts once in the longest matching interval.</p>
            {stats.intervals.map((b) => (
              <p key={b.days}>
                {b.days}+ days · {b.hits}/{b.total} correct · {rate(b.hits, b.total)}
              </p>
            ))}
            <h2>First attempts in this period</h2>
            {['Recall', 'Case'].map(kind => {
              const rows = [...first].filter(([id]) => m.bank[id].kind === kind);
              const wins = rows.filter(([,hit]) => hit).length;
              return <p key={kind}>{kind} · {wins}/{rows.length} correct · {rate(wins,rows.length)}</p>;
            })}
            <p>One attempt per item. A vocabulary score alone cannot establish applied judgment.</p>
            <h2>Concepts to revisit · All time</h2>
            {nodes
              .filter((n) => n.rank === 'Revisit' || n.rank === 'Refresh')
              .slice(0, 25)
              .map((n) => (
                <button key={n.keys[0]} onClick={() => train(n.keys[0])}>
                  {n.term} · {n.misses} misses · {n.confused} confident
                </button>
              ))}
          </article>
        </Tabs.Content>
        <Tabs.Content value="Sessions">
          <article>
            <h2>Session history</h2>
            <p>Most recent 50 sessions with timing data. Time includes pauses.</p>
            {sessions.slice(0, 50).map((list) => (
              <details key={list[0].id}>
                <summary>
                  {new Date(list[0].at).toLocaleString()} · {summary(m, list).correct}/{list.length}{' '}
                  correct
                </summary>
                {list.map((e) => (
                  <p key={e.id}>
                    {m.bank[e.key].stem} · {e.value === m.bank[e.key].answer ? 'Correct' : 'Review'}{' '}
                    · {Math.round(m.ratings[e.id].ms / 1000)}s
                  </p>
                ))}
              </details>
            ))}
          </article>
        </Tabs.Content>
      </Tabs.Root>
    </>
  );
}
export function render(
  el: HTMLElement,
  name: string,
  m: Model,
  nodes: Node[],
  train: Props['train'],
) {
  question.array().parse(m.items);
  const root = createRoot(el);
  root.render(
    name === 'Studio' ? <Studio m={m} /> : <Insights m={m} nodes={nodes} train={train} />,
  );
  return () => root.unmount();
}
export { markdown } from './markdown';
