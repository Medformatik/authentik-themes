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
