// An embedded flow belongs to its outer interface. Safe mode always stays stock.
export function interfaceScopes({ flow, user, admin }) {
  if (!flow && !user && !admin) throw new Error('Choose at least one interface')
  const targets = [flow && 'ak-flow-executor', user && 'ak-interface-user'].filter(Boolean)
  const exclude = user ? 'ak-interface-admin' : 'ak-interface-admin, ak-interface-user'
  const endUser = targets.length
    ? ':root:has(' + targets.join(', ') + '):not(:has(' + exclude + '), .ak-m-safe-mode)'
    : ''
  const adminRoot = admin ? ':root:has(ak-interface-admin):not(.ak-m-safe-mode)' : ''
  const scope = endUser && adminRoot ? ':is(' + endUser + ', ' + adminRoot + ')' : endUser || adminRoot
  return { scope, endUser, admin: adminRoot }
}

// Named containers let styles adopted by authentik's shadow roots see the outer page.
export function scopedRules(root, name, declarations, sections) {
  if (!root) return ''
  return [
    root + ' {\n  container: ' + name + ' / inline-size;\n' + declarations + '\n}',
    '@container ' + name + ' (min-width: 0px) {',
    ...sections,
    '}',
  ]
    .filter(Boolean)
    .join('\n\n')
}

export function stylesheet(projectLicense, sections) {
  return ['/*\n' + projectLicense + '\n*/', ...sections].filter(Boolean).join('\n\n') + '\n'
}
