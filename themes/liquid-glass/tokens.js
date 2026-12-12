import { contrastRatio } from '../../shared/contrast.js'

export const defaultSeed = '#0088ff'
export const defaultTint = 25

function mix(a, b, amount) {
  const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16)
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(channel(a, i) * (1 - amount) + channel(b, i) * amount)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

// Find the smallest adjustment towards the appropriate pole for this role.
// Work in the same sRGB space as our CSS, including rounding at the boundary.
function adjusted(seed, background, pole, target) {
  for (let n = 0; n <= 100; n++) {
    const color = mix(seed, pole, n / 100)
    if (contrastRatio(color, background) >= target) return color
  }
  throw new Error('Unreachable contrast target on ' + background)
}

export function scheme(seed = defaultSeed, dark = false, high = false) {
  if (typeof seed !== 'string' || !/^#[\da-f]{6}$/i.test(seed))
    throw new Error('Use six hex digits after #')
  const pick = (light, night) => (dark ? night : light)
  const ink = high ? pick('#000000', '#ffffff') : pick('#1d1d1f', '#f5f5f7')
  const panel = high ? pick('#ffffff', '#101012') : pick('#ffffff', '#242427')
  const glass = high ? panel : pick('#ffffff', '#141416')
  const pole = pick('#000000', '#ffffff')
  const worst = high ? pick('#efefef', '#202022') : mix(glass, pole, 0.2)
  const target = high ? 7 : 4.5
  const link = adjusted(seed, worst, pole, target + 0.1)
  const selection = mix(panel, link, high ? 0.035 : 0.105)
  return {
    ink,
    panel,
    glass,
    worst,
    link,
    selection,
    canvas: high ? pick('#f5f5f5', '#000000') : pick('#f2f2f7', '#111113'),
    muted: adjusted(pick('#585860', '#babac2'), worst, pole, target),
    edge: adjusted(pick('#808087', '#87878d'), worst, pole, high ? 4.5 : 3),
    line: high ? ink : pick('#d8d8de', '#414145'),
    field: high ? panel : pick('#fcfcfd', '#313135'),
    group: high ? panel : pick('#e8e8ed', '#343438'),
    primary: adjusted(seed, '#ffffff', '#000000', target + 0.15),
    'on-primary': '#ffffff',
    'primary-container': selection,
    accent: adjusted(seed, panel, pole, 3),
    error: high ? '#9c0013' : '#cb202d',
    'on-error': '#ffffff',
    danger: high ? pick('#880010', '#ffcad0') : pick('#ac1022', '#ff9f9e'),
    'danger-panel': pick('#fff0f1', '#401c21'),
    success: pick('#07532b', '#82edaa'),
    'success-panel': pick('#e0fae9', '#123321'),
    warning: pick('#683600', '#ffdb95'),
    'warning-panel': pick('#fff2d6', '#3c290f'),
    info: pick('#003e88', '#a8d7ff'),
    'info-panel': pick('#eaf4ff', '#142d48'),
  }
}

export function declarations(seed, dark, high) {
  return Object.entries(scheme(seed, dark, high))
    .filter(([name]) => name !== 'worst')
    .map(([name, value]) => '  --lg-' + name + ': ' + value + ';')
    .join('\n')
}

// Define complete surfaces here so that the offline preview uses the same
// composition and fallback behavior as the actual Brand stylesheet.
export function materials(root, tint = defaultTint) {
  if (!Number.isInteger(tint) || tint < 0 || tint > 100)
    throw new Error('Tint must be an integer from 0 to 100')
  const solid = '  --lg-material: var(--lg-panel);\n  --lg-filter: none;'
  const lines = [root + ' {\n' + solid + '\n}']
  if (tint < 100) {
    const strength = 80 + tint / 5
    lines.push(
      '@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {',
      root + ' {',
      '  --lg-material: color-mix(in srgb, var(--lg-glass) ' + strength + '%, transparent);',
      '  --lg-filter: blur(28px) saturate(165%);',
      '}',
      '}',
    )
  }
  lines.push(
    '@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {',
    root + ' {\n' + solid + '\n  --lg-rim: inset 0 0 0 1px var(--lg-edge);\n}',
    '}',
  )
  return lines.join('\n')
}
