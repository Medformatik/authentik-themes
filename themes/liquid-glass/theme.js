import { interfaceScopes, scopedRules, stylesheet } from '../../shared/authentik.js'
import { declarations, materials, defaultSeed, defaultTint } from './tokens.js'

export { scheme, defaultSeed, defaultTint } from './tokens.js'

export function createTheme(
  {
    seed = defaultSeed,
    tint = defaultTint,
    flow = true,
    user = true,
    admin = false,
    backdrop = true,
  },
  assets,
) {
  const { scope, endUser, admin: adminRoot } = interfaceScopes({ flow, user, admin })
  const palette = (high) =>
    [false, true]
      .map(
        (dark) =>
          scope +
          (dark ? '[data-theme="dark"]' : '') +
          ' {\n' +
          declarations(seed, dark, high) +
          '\n}',
      )
      .join('\n')
  const normal = palette(false)
  const art =
    flow &&
    backdrop &&
    [
      'body:has(ak-flow-executor)::before {',
      '  background: var(--lg-canvas) ' + assets.light + ' center / cover no-repeat;',
      '}',
      ':root[data-theme="dark"] body:has(ak-flow-executor)::before { background-image: ' +
        assets.dark +
        '; }',
    ].join('\n')
  return stylesheet(assets.projectLicense, [
    '/* Liquid Glass for authentik ' +
      assets.authentik +
      ' | ' +
      seed.toLowerCase() +
      ' | tint ' +
      tint +
      ' */',
    normal,
    '@media (prefers-contrast: more) {\n' + palette(true) + '\n}',
    scope + ' {\n' + assets.base + '\n}',
    materials(scope, tint),
    scopedRules(endUser, 'ak-glass-public', '', [
      assets.controls,
      flow && assets.flow,
      art,
      user && assets.user,
    ]),
    scopedRules(adminRoot, 'ak-glass-admin', '', [
      assets.controls,
      assets.admin,
      assets.tables,
      assets.workflows,
    ]),
  ])
}
