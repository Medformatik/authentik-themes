export const interfaces = ['flow', 'user', 'admin']
export const screens = {
  flow: 'flow',
  password: 'flow',
  mfa: 'flow',
  apps: 'user',
  settings: 'user',
  admin: 'admin',
}
export const site = 'https://medformatik.github.io/authentik-themes/'
export const validColor = (value) => /^#[0-9a-f]{6}$/i.test(value)

export function initialState(themes, file, hash = '') {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const theme =
    themes.find((t) => t.id === params.get('theme')) ??
    themes.find((t) => t.builder === file) ??
    themes[0]
  const targets = params.get('apply')?.split(',')
  const selected = targets?.every((id) => interfaces.includes(id))
    ? targets
    : theme.presets[theme.id + '.css']
  const seed = '#' + params.get('color')
  const tint = params.get('tint')
  return {
    theme,
    seed: validColor(seed) ? seed : theme.generator.defaultSeed,
    font: params.get('font') !== 'system',
    backdrop: params.get('art') !== 'off',
    tint: /^(100|[1-9]?\d)$/.test(tint) ? Number(tint) : theme.generator.defaultTint,
    ...Object.fromEntries(interfaces.map((id) => [id, selected.includes(id)])),
    screen: Object.hasOwn(screens, params.get('screen')) ? params.get('screen') : 'flow',
    dark: params.get('mode') === 'dark',
    mobile: params.get('device') === 'mobile',
    page: ['gallery', 'install'].includes(params.get('page')) ? params.get('page') : 'configure',
  }
}

// Never include arbitrary text, local file paths, or the generated CSS in shared links.
export function fragment(state) {
  const { theme, seed, tint, font, backdrop, screen, dark, mobile, page } = state
  const params = new URLSearchParams({
    theme: theme.id,
    color: seed.slice(1).toLowerCase(),
    apply: interfaces.filter((id) => state[id]).join(','),
    screen,
  })
  if (theme.generator.defaultTint !== undefined) params.set('tint', tint)
  if (theme.assets.font && !font) params.set('font', 'system')
  if (!backdrop) params.set('art', 'off')
  if (dark) params.set('mode', 'dark')
  if (mobile) params.set('device', 'mobile')
  if (page !== 'configure') params.set('page', page)
  return '#' + params
}
