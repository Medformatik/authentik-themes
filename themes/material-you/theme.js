import { defaultSeed, scheme } from './tokens.js'
import { interfaceScopes, scopedRules, stylesheet } from '../../shared/authentik.js'

export { defaultSeed, scheme }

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
  const roots = interfaceScopes({ flow, user, admin })
  const normal = variables(roots.scope, seed, false)
  const declarations =
    '  --m3-type: ' +
    (font ? 'AKMaterialRoboto, ' : '') +
    'Roboto, system-ui, sans-serif;\n' +
    assets.base
  return stylesheet(assets.projectLicense, [
    '/* Material You for authentik ' + assets.authentik + ' | ' + seed.toLowerCase() + ' */',
    font &&
      '/*\n' +
        assets.license +
        '\n*/\n@font-face { font-family: AKMaterialRoboto; font-style: normal; font-weight: 100 900; font-display: swap; src: url(data:font/woff2;base64,' +
        assets.font +
        ') format("woff2"); }',
    normal,
    '@media (prefers-contrast: more) {\n' + variables(roots.scope, seed, true) + '\n}',
    scopedRules(roots.endUser, 'ak-material', declarations, [
      assets.controls,
      flow && assets.flow,
      flow && backdrop && assets.backdrop,
      user && assets.user,
    ]),
    scopedRules(roots.admin, 'ak-admin', declarations, [
      assets.admin,
      assets['admin-controls'],
      assets['admin-data'],
      assets['admin-workflows'],
    ]),
  ])
}
