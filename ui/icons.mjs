const paths = {
  Today: 'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  Course: 'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
  Practice: 'M15 3 4 14h7l-2 7 11-12h-7z',
  Review: 'M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v5l3 2',
  Labs: 'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  Statistics: 'M4 20V10h3v10zM11 20V4h3v16zM18 20v-7h3v7z',
  Goals: 'M7 3h10v6a5 5 0 1 1-10 0zM7 5H3v2q0 5 5 5M17 5h4v2q0 5-5 5M12 14v6m-5 1h10',
  Library: 'M4 4v16m5-16v16m5-15 5 15',
  Settings:
    'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  Search: 'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
  Saved: 'M6 3h12v18l-6-4-6 4z',
  Target: 'M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0',
  Check: 'M4 12l5 5L20 6',
  Arrow: 'M4 12h16m-6-6 6 6-6 6',
  Fire: 'M11 3q1 5-4 8l-1-3q-8 15 7 13 13-2-2-18z',
  Calendar: 'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
  Star: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
};
export function icon(name) {
  return (
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' + (paths[name] || paths.Star) + '"/></svg>'
  );
}
