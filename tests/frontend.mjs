import * as demo from './showcase.mjs'
import { readFileSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { dir } from './assets.mjs'
import { version } from './release.mjs'

const origin = 'https://theme.test'
const logo = '/static/dist/assets/icons/icon_left_brand.svg'
const avatar = '/static/dist/assets/icons/icon.svg'
const identity = { pending_user: 'alex@example.org', pending_user_avatar: '/avatar.svg' }
const stage = {
  component: 'ak-stage-identification',
  user_fields: ['username', 'email'],
  primary_action: 'Continue',
  password_fields: false,
  flow_designation: 'authentication',
  sources: [],
  recovery_url: '/recover/',
  enroll_url: '/join/',
}
const devices = (...names) =>
  names.map((name, i) => ({
    device_class: name,
    device_uid: String(i),
    challenge: {},
    last_used: null,
  }))
const errors = {
  password: [{ string: 'Please check your password and try again.', code: 'invalid' }],
}
const field = (type, label, order) => ({
  field_key: type,
  type,
  label,
  order,
  required: true,
  placeholder: label,
  choices: [],
})
export const flows = {
  login: ['Sign in', stage],
  combined: [
    'Sign in',
    {
      ...stage,
      password_fields: true,
      allow_show_password: true,
      passwordless_url: '/passkey/',
      show_source_labels: true,
      sources: [
        {
          name: 'Organization',
          icon_url: avatar,
          challenge: { component: 'xak-flow-redirect', to: '/sso/' },
        },
      ],
    },
  ],
  password: [
    'Sign in',
    {
      component: 'ak-stage-password',
      ...identity,
      allow_show_password: true,
      recovery_url: '/recover/',
    },
  ],
  recovery: [
    'Recover your account',
    { ...stage, flow_designation: 'recovery', enroll_url: null, recovery_url: null },
  ],
  enrollment: [
    'Create your account',
    {
      component: 'ak-stage-prompt',
      fields: [
        field('username', 'Username', 0),
        field('email', 'Email address', 1),
        field('password', 'Password', 2),
      ],
    },
  ],
  mfa: [
    'Verify your identity',
    {
      component: 'ak-stage-authenticator-validate',
      ...identity,
      device_challenges: devices('totp', 'static', 'email'),
      configuration_stages: [],
    },
  ],
  configure: [
    'Add a verification method',
    {
      component: 'ak-stage-authenticator-validate',
      ...identity,
      device_challenges: [],
      configuration_stages: [
        { pk: 'one', name: 'Authenticator app', verbose_name: 'Set up time-based codes' },
        { pk: 'two', name: 'Security key', verbose_name: 'Register your device' },
      ],
    },
  ],
  setup: [
    'Set up an authenticator',
    {
      component: 'ak-stage-authenticator-totp',
      config_url:
        'otpauth://totp/Example%20Workspace:alexander.morgan%40accounts.example.org' +
        '?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP&issuer=Example%20Workspace&digits=6&period=30',
    },
  ],
  code: [
    'Enter your code',
    {
      component: 'ak-stage-authenticator-validate',
      ...identity,
      device_challenges: devices('totp'),
      configuration_stages: [],
    },
  ],
  consent: [
    'Authorize Calendar',
    {
      component: 'ak-stage-consent',
      ...identity,
      permissions: [
        { name: 'Email address', id: 'email' },
        { name: 'Display name', id: 'profile' },
      ],
      additional_permissions: [],
      token: 'example',
      header_text: 'Calendar would like to access your account.',
    },
  ],
  deny: [
    'Access denied',
    {
      component: 'ak-stage-access-denied',
      error_message: 'Your account cannot open this application.',
    },
  ],
}
flows.error = ['Sign in', { ...flows.password[1], response_errors: errors }]

const user = {
  pk: 1,
  uid: 'user-1',
  username: 'alex',
  name: 'Alex Morgan',
  email: identity.pending_user,
  avatar: '/avatar.svg',
  is_active: true,
  is_superuser: false,
  groups: [],
  roles: [],
  settings: {},
  attributes: {},
  type: 'internal',
  system_permissions: [],
}
const apps = ['Calendar', 'Documents', 'Projects', 'Mail', 'Photos', 'Reports'].map((name, i) => ({
  pk: 'app' + i,
  name,
  slug: name.toLowerCase(),
  launch_url: '/app/' + i,
  meta_description: [
    'Meetings and events',
    'Shared files',
    'Tasks and milestones',
    'Team inbox',
    'Image library',
    'Analytics',
  ][i],
  group: i < 4 ? 'Workspace' : 'Collections',
  policy_engine_mode: 'any',
  meta_icon: '/icons/' + i + '.svg',
  meta_icon_url: '/icons/' + i + '.svg',
  backchannel_providers_obj: [],
  provider: 1,
  open_in_new_tab: false,
}))
const paths = [
  'M6 3v4m9-4v4M3 9h15M3 5h15v14H3zM7 13h3v2H7z',
  'M5 2h7l5 5v13H5zM12 2v6h5M8 12h6m-6 4h5',
  'M3 5h16v13H3zM7 9v5m4-5v7m4-7v2',
  'M2 5h18v13H2zM2 6l9 7 9-7',
  'M3 3h16v16H3zM3 16l5-6 4 5 3-3 4 5M14 7h1',
  'M4 3v16h16M8 15v-3m4 3V7m4 8V4',
]
function icon(n) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="${['#3457ad', '#007462', '#81469f', '#aa3e45', '#ac4c17', '#06658a'][n]}"/><path transform="translate(5 5)" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="${paths[n]}"/></svg>`
}
function list(results = []) {
  return {
    pagination: { next: 0, previous: 0, count: results.length, current: 1, total_pages: 1 },
    results,
  }
}
function shell(kind, brand, config, dark, lang, layout) {
  const flow = kind === 'flow'
  const path = { flow: 'FlowInterface', admin: 'AdminInterface', user: 'UserInterface' }[kind]
  const content = flow
    ? `<ak-drawer id="flow-drawer"><ak-flow-executor slug="sample" data-layout="${layout}" loading><ak-brand-links name="flow-links" slot="footer"></ak-brand-links></ak-flow-executor></ak-drawer>`
    : '<ak-interface-' + kind + '></ak-interface-' + kind + '>'
  const escape = (s) =>
    s.replace(/[<>&]/g, (c) => '\\u00' + c.charCodeAt(0).toString(16).toUpperCase())
  const mode = dark ? 'dark' : 'light'
  return `<!doctype html><html lang="${lang}" data-theme="${mode}" data-theme-choice="${mode}" class="${dark ? 'pf-theme-dark' : ''}">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="ak-locale" content="${lang}"><meta name="ak-version-family" content="${version.split('.').slice(0, 2).join('.')}">
  <meta name="ak-build" content="${version}"><meta name="ak-base-url" content="${origin}/"><meta name="ak-base-url-rel" content="/">
  ${flow ? '<meta name="ak-flow-layout" content="' + layout + '">' : ''}
  <script id="ak-config" type="application/json">${escape(JSON.stringify(config))}</script>
  <script id="ak-brand" type="application/json">${escape(JSON.stringify(brand))}</script>
  <script type="application/json" data-id="authentik-messages">[]</script>
  <link rel="stylesheet" href="/static/dist/styles/${flow ? 'flow' : 'interface'}-${version}.css">
  ${flow ? '<style>:root{--ak-global--background-image:url(/static/dist/assets/images/flow_background.jpg)}</style>' : ''}<style data-id="brand-css">${escape(brand.branding_custom_css)}</style>
  <script type="module" src="/static/dist/poly-${version}.js"></script>
  <script type="module" src="/static/dist/${kind}/${path}-${version}.js"></script></head>
  <body><ak-skip-to-content></ak-skip-to-content><ak-message-container></ak-message-container>${content}</body></html>`
}

export async function render(browser, screen, options = {}) {
  const {
    css = '',
    dark = false,
    width = 1080,
    height = 780,
    lang = 'en',
    layout = 'stacked',
    contrast = 'no-preference',
    motion = 'no-preference',
  } = options
  const { showcase = false } = options
  const catalog = showcase ? demo.catalog(apps[0]) : apps
  const flow = flows[screen]
  const kind = options.admin ? 'admin' : flow ? 'flow' : 'user'
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: options.scale ?? 1,
    ...(showcase ? { timezoneId: 'UTC' } : {}),
    colorScheme: dark ? 'dark' : 'light',
    contrast,
    reducedMotion: motion,
    forcedColors: options.forcedColors,
    serviceWorkers: 'block',
  })
  if (showcase && screen === 'administration/overview')
    await page.clock.install({ time: demo.moment })
  else if (showcase) await page.clock.setFixedTime(demo.moment)
  const brand = {
    domain: 'theme.test',
    branding_title: 'authentik',
    branding_logo: logo,
    branding_favicon: avatar,
    branding_custom_css: css,
    ui_theme: dark ? 'dark' : 'light',
    ui_footer_links: [{ name: 'Help', href: '/help/' }],
    ui_locale: lang,
    flow_authentication: 'sample',
    flow_user_settings: 'profile',
    attributes: {},
  }
  const config = {
    cache_timeout_brands: 30,
    capabilities: [],
    error_reporting: { enabled: false },
    cache_timeout: 30,
    cache_timeout_flows: 0,
  }
  const html = shell(kind, brand, config, dark, lang, layout)
  const currentUser = options.admin ? { ...user, is_superuser: true, is_staff: true } : user
  const problems = []
  page.on('pageerror', (err) => problems.push(err.stack?.slice(0, 600) ?? String(err)))
  if (process.env.DEBUG_THEME)
    page.on('console', (m) => console.log(m.type(), m.text().slice(0, 190)))
  await page.routeWebSocket('**/*', () => {})
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    const p = url.pathname
    if (url.origin !== origin) {
      problems.push('external ' + url.origin)
      return route.abort()
    }
    if (route.request().isNavigationRequest())
      return route.fulfill({ contentType: 'text/html', body: html })
    if (p.startsWith('/static/dist/')) {
      const root = resolve(dir, 'web')
      const file = join(root, p.slice(8))
      if (!file.startsWith(root + sep)) return route.abort()
      try {
        return await route.fulfill({ path: file })
      } catch {
        problems.push('asset ' + p)
        return route.abort()
      }
    }
    if (showcase && p.startsWith('/avatar'))
      return route.fulfill({
        contentType: 'image/svg+xml',
        body: demo.avatar(Number(p.match(/\d+/)?.[0] ?? 0)),
      })
    if (p === '/avatar.svg')
      return route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#d7ddfe"/><path d="M10 22l6-14 6 14m-10-4h8" stroke="#384476" stroke-width="2" fill="none"/></svg>',
      })
    if (p.startsWith('/icons/'))
      return route.fulfill({
        contentType: 'image/svg+xml',
        body: (showcase ? demo.icon : icon)(Number(p.split('/').pop().split('.')[0])),
      })
    if (process.env.DEBUG_THEME) console.log(p)
    let json = options.admin?.(url, { list, brand, user: currentUser, apps: catalog, showcase })
    if (json !== undefined) return route.fulfill({ json })
    json = list()
    if (p.includes('/flows/executor/')) {
      const [title, values] = flow || [
        'Profile',
        {
          component: 'ak-stage-prompt',
          fields: showcase
            ? demo.profile.map(([key, label], i) => ({
                ...field(key === 'email' ? 'email' : 'text', label, i),
                field_key: key,
              }))
            : [field('text', 'Name', 0), field('email', 'Email', 1)],
        },
      ]
      json = { type: 'native', flow_info: { title, layout, background: '' }, ...values }
    } else if (p.includes('/users/me/')) json = { user: currentUser, users: [currentUser] }
    else if (p.endsWith('/core/user_consent/'))
      json = list([
        {
          pk: 12,
          application: apps[0],
          expiring: false,
          expires: null,
          permissions: 'Email address',
        },
      ])
    else if (p.endsWith('/used_by/')) json = []
    else if (p.endsWith('/user_settings/')) json = []
    else if (p.includes('/applications/')) json = list(catalog)
    else if (p.includes('/brands/current/')) json = brand
    else if (p.includes('/root/config/')) json = config
    else if (p.includes('/ui/'))
      json = {
        theme: { base: brand.ui_theme },
        layout: { type: '3-column' },
        enabled_features: { search: true, settings: true },
      }
    return route.fulfill({ json })
  })
  const path = flow ? '/if/flow/sample/' : '/if/' + kind + '/' + screen
  await page.goto(origin + path, { waitUntil: 'load' })
  return { page, problems }
}
