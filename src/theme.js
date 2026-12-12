import { Hct, SchemeTonalSpot, argbFromHex, hexFromArgb } from '@material/material-color-utilities'

export const defaultSeed = '#6750a4'
const roles = [
  'primary',
  'onPrimary',
  'primaryContainer',
  'onPrimaryContainer',
  'secondary',
  'onSecondary',
  'secondaryContainer',
  'onSecondaryContainer',
  'tertiary',
  'onTertiary',
  'tertiaryContainer',
  'onTertiaryContainer',
  'error',
  'onError',
  'errorContainer',
  'onErrorContainer',
  'surface',
  'surfaceContainerLowest',
  'surfaceContainerLow',
  'surfaceContainer',
  'surfaceContainerHigh',
  'surfaceContainerHighest',
  'onSurface',
  'onSurfaceVariant',
  'outline',
  'outlineVariant',
  'inverseSurface',
  'inverseOnSurface',
  'inversePrimary',
]
export function scheme(seed, dark, high = false) {
  if (!/^#[a-f0-9]{6}$/i.test(seed)) throw new Error('Use # and six hexadecimal digits')
  const theme = new SchemeTonalSpot(Hct.fromInt(argbFromHex(seed)), dark, high ? 1 : 0, '2021')
  const colors = {}
  for (const role of roles) {
    colors[role.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())] = hexFromArgb(theme[role])
  }
  // Stronger tones for ink and boundaries placed on raised containers.
  const tone = (palette, lightTone, darkTone) => hexFromArgb(palette.tone(dark ? darkTone : lightTone))
  colors.link = high ? colors.primary : tone(theme.primaryPalette, 32, 82)
  colors.edge = high ? colors.outline : tone(theme.neutralVariantPalette, 45, 68)
  return colors
}

const adminScope = ':root:has(ak-interface-admin):not(.ak-m-safe-mode)'
function publicScope(flow, user) {
  if (!flow && !user) return ''
  const targets = [flow && 'ak-flow-executor', user && 'ak-interface-user'].filter(Boolean)
  // An executor can be embedded inside an interface. The outer page owns the layout.
  const exclude = user ? 'ak-interface-admin' : 'ak-interface-admin, ak-interface-user'
  return ':root:has(' + targets.join(', ') + '):not(:has(' + exclude + '), .ak-m-safe-mode)'
}
function variables(scope, seed, high) {
  return [false, true]
    .map((dark) => {
      const declarations = Object.entries(scheme(seed, dark, high))
        .map(([name, value]) => '  --m3-' + name + ': ' + value + ';')
        .join('\n')
      return scope + (dark ? '[data-theme="dark"]' : '') + ' {\n' + declarations + '\n}'
    })
    .join('\n')
}

export function createTheme(
  { seed = defaultSeed, font = true, backdrop = true, flow = true, user = true, admin = false },
  assets,
) {
  const endUser = publicScope(flow, user)
  if (!endUser && !admin) throw new Error('Choose at least one interface')
  const scope = !admin ? endUser : !endUser ? adminScope : ':is(' + endUser + ', ' + adminScope + ')'
  const normal = variables(scope, seed, false)
  function bridge(selector, name) {
    return (
      selector +
      ' {\n  container: ' +
      name +
      ' / inline-size;\n  --m3-type: ' +
      (font ? 'AKMaterialRoboto, ' : '') +
      'Roboto, system-ui, sans-serif;\n' +
      assets.base +
      '\n}'
    )
  }
  return (
    [
      '/* Material You for authentik 2026.11.0 | ' + seed.toLowerCase() + ' */',
      font &&
        '/*\n' +
          assets.license +
          '\n*/\n@font-face { font-family: AKMaterialRoboto; font-style: normal; font-weight: 100 900; font-display: swap; src: url(data:font/woff2;base64,' +
          assets.font +
          ') format("woff2"); }',
      normal,
      '@media (prefers-contrast: more) {\n' + variables(scope, seed, true) + '\n}',
      endUser && bridge(endUser, 'ak-material'),
      endUser && '@container ak-material (min-width: 0px) {',
      endUser && assets.controls,
      flow && assets.flow,
      flow && backdrop && assets.backdrop,
      user && assets.user,
      endUser && '}',
      admin && bridge(adminScope, 'ak-admin'),
      admin && '@container ak-admin (min-width: 0px) {',
      admin && assets.admin,
      admin && assets["admin-controls"],
      admin && assets["admin-data"],
      admin && assets["admin-workflows"],
      admin && '}',
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  )
}
