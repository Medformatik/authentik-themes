const paths = {
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  copy: 'M9 8h10a1 1 0 0 1 1 1v11H9zM15 5V3H4v12h2',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l2-2',
  reset: 'M4 5v5h5M4 10a8 8 0 1 1 1.5 7',
  mobile: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm4 17h2',
  desktop: 'M3 4h18v13H3zM12 17v4m-5 0h10',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  close: 'M5 5l14 14m0-14L5 19',
  check: 'm5 12 4 4L19 6',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  edit: 'M4 16 17 3l4 4L8 20H4zM14 6l4 4',
  github:
    'M9 21c-6 1-4-3-7-3m14 4v-3.5a3 3 0 0 0-.8-2.3c3-.3 6.3-1.5 6.3-6.7a5.2 5.2 0 0 0-1.4-3.6 5 5 0 0 0-.1-3.6S19 2 16 3.7a13 13 0 0 0-8 0C5 2 4 2.3 4 2.3a5 5 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.3 6.4 6.3 6.7a3 3 0 0 0-.8 2.3V22',
}
export function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  )
}
