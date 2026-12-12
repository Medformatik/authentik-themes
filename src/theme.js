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

const scope =
  ':root:has(ak-flow-executor, ak-interface-user):not(:has(ak-interface-admin), .ak-m-safe-mode)'
function variables(seed, high) {
  return [false, true]
    .map((dark) => {
      const declarations = Object.entries(scheme(seed, dark, high))
        .map(([name, value]) => '  --m3-' + name + ': ' + value + ';')
        .join('\n')
      return scope + (dark ? '[data-theme="dark"]' : '') + ' {\n' + declarations + '\n}'
    })
    .join('\n')
}

export function createTheme({ seed = defaultSeed, font = true, backdrop = true }, assets) {
  const normal = variables(seed, false)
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
      '@media (prefers-contrast: more) {\n' + variables(seed, true) + '\n}',
      scope +
        ' {\n  container: ak-material / inline-size;\n  --m3-type: ' +
        (font ? 'AKMaterialRoboto, ' : '') +
        'Roboto, system-ui, sans-serif;\n' +
        assets.base +
        '\n}',
      '@container ak-material (min-width: 0px) {',
      assets.controls,
      assets.flow,
      backdrop && assets.backdrop,
      assets.user,
      '}',
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  )
}
