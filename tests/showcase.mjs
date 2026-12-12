// Fictional directory and application data for the gallery and inert configurator.
export const people = [
  'Alex Morgan',
  'Jules Lee',
  'Robin Kim',
  'Sofia Costa',
  'Mika Schmidt',
  'Lena Nguyen',
  'Owen Patel',
]
const colors = [
  ['#cee4ff', '#153e82'],
  ['#fbe5be', '#7d4212'],
  ['#bcf0da', '#075c4b'],
  ['#f7d8ed', '#842958'],
  ['#dbd5ff', '#483d94'],
  ['#c8ebf3', '#105870'],
  ['#ffdacc', '#8d302c'],
]
export function avatar(id) {
  const [paper, ink] = colors[id]
  const initials = people[id]
    .split(' ')
    .map((word) => word[0])
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="32" fill="${paper}"/>
    <text x="32" y="41" fill="${ink}" font-family="system-ui,sans-serif" font-weight="600" font-size="25" text-anchor="middle">${initials}</text></svg>`
}

const tiles = [
  [
    'Calendar',
    'Meetings and events',
    '#f86960',
    '#cf2345',
    'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
  ],
  ['Mail', 'Team inbox', '#32a6fc', '#0350d9', 'M2.5 5h19v14h-19zM3 6l9 7 9-7'],
  ['Files', 'Shared documents', '#38cee1', '#0077bd', 'M2 5h7l3 3h10v12H2zM3 12h18'],
  ['Meet', 'Video calls', '#48d4a0', '#008569', 'M3 6h12v12H3zM15 10l6-3v10l-6-3'],
  ['Projects', 'Tasks and milestones', '#a383fa', '#6444ce', 'M4 4h16v16H4zM8 8v7m4-7v4m4-4v9'],
  ['Analytics', 'Workspace activity', '#f7a543', '#db4a0f', 'M3 3v17h18M8 16v-6m5 6V5m5 11v-4'],
  [
    'Directory',
    'People and groups',
    '#7288fc',
    '#393fae',
    'M15 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM4 20a7.5 6 0 0 1 15 0',
  ],
  [
    'Knowledge',
    'Guides and policies',
    '#44c4c0',
    '#036d78',
    'M12 7Q8 4 3 5v13q5-1 9 2 4-3 9-2V5q-5-1-9 2v13',
  ],
  [
    'Support',
    'Help desk',
    '#f07db0',
    '#b22069',
    'M3 14v-2a9 9 0 0 1 18 0v5q0 4-7 4M3 12h4v6H3zM21 12h-4v6h4',
  ],
  [
    'Vault',
    'Passwords and secrets',
    '#536880',
    '#1d2845',
    'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  ],
]
export function icon(index) {
  const [, , start, end, path] = tiles[index]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 32 32">
    <defs><linearGradient id="t" x2="0.35" y2="1"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient></defs>
    <rect width="32" height="32" rx="8" fill="url(#t)"/>
    <path d="${path}" transform="translate(4 4)" stroke="white" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
export function catalog(example) {
  return tiles.map(([name, meta_description], index) => ({
    ...example,
    name,
    meta_description,
    pk: 'app' + index,
    slug: name.toLowerCase(),
    launch_url: '/app/' + index,
    meta_icon: '/icons/' + index + '.svg',
    meta_icon_url: '/icons/' + index + '.svg',
    group: index < 5 ? 'Daily tools' : 'Team resources',
  }))
}

export const profile = [
  ['username', 'Username', 'alex.morgan'],
  ['name', 'Name', 'Alex Morgan'],
  ['email', 'Email', 'alex.morgan@example.org'],
]
export const moment = new Date('2026-11-18T10:30:00Z')
