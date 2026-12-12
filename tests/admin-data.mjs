import { moment, people } from './showcase.mjs'
import { version } from './release.mjs'

// Synthetic responses for the pinned admin entrypoint. No live service or credentials.
export function admin(url, { list, brand, user, apps, showcase }) {
  const p = url.pathname.replace('/api/v3/', '')
  const now = showcase ? +moment : Date.now()
  const users = people.map((name, i) => ({
    ...user,
    pk: i + 1,
    name,
    username: name.split(' ')[0].toLowerCase(),
    email: name.split(' ')[0].toLowerCase() + '@example.org',
    uid: 'example' + i,
    is_active: i !== 3,
    is_superuser: i === 0,
    path: 'users',
    groups_obj: [],
    roles_obj: [],
    date_joined: '2026-02-01T10:00:00Z',
    ...(showcase ? { avatar: '/avatar' + i + '.svg' } : {}),
    last_login:
      showcase && i !== 3
        ? new Date(now - [240, 1080, 3300, 0, 12720, 19500, 99600][i] * 1000).toISOString()
        : null,
  }))
  if (p === 'core/users/')
    return list(
      users.filter((u) =>
        u.name.toLowerCase().includes(url.searchParams.get('search')?.toLowerCase() || ''),
      ),
    )
  if (p === 'core/users/1/') return users[0]
  if (p === 'core/users/paths/') return ['users', 'service-accounts']
  if (p === 'core/brands/') return list([{ ...brand, brand_uuid: 'brand', default: true }])
  if (p === 'core/brands/brand/') return { ...brand, brand_uuid: 'brand', default: true }
  if (p === 'admin/version/')
    return {
      version_current: version,
      version_latest: { valid: true, version: version },
      build: version,
      outdated: false,
    }
  if (p === 'admin/system/')
    return {
      http_is_secure: true,
      server_time: new Date(now).toISOString(),
      embedded_outpost_disabled: true,
      runtime: { authentik_version: version },
    }
  if (p === 'tasks/workers/')
    return [{ worker_id: 'worker', version: version, version_matching: true }]
  if (p === 'events/events/volume/')
    return Array.from({ length: 42 }, (_, i) =>
      ['login', 'authorize_application'].map((action, j) => ({
        action,
        time: new Date(now - (42 - i) * 8 * 3600000).toISOString(),
        count: 16 + ((i * 7 + j * 11) % 23) + j * 13,
      })),
    ).flat()
  if (p === 'events/events/')
    return list(
      ['login', 'authorize_application', 'login_failed', 'logout', 'login'].map((action, i) => ({
        pk: 'log-' + i,
        action,
        user: users[i],
        context: {},
        app: 'authentik.core',
        created: new Date(now - 60000 * (15 + i * 29)).toISOString(),
        client_ip: '192.0.2.' + (4 + i),
      })),
    )
  if (p === 'events/events/top_per_user/')
    return showcase
      ? apps
          .slice(0, 5)
          .map((application, i) => ({ application, counted_events: [298, 243, 187, 115, 98][i] }))
      : list([])
  if (p === 'rbac/roles/') {
    const roles = ['Support', 'Application managers', 'Auditors', 'Maintainers'].map((name, i) => ({
      name,
      pk: 'role' + i,
      assigned_to_groups: [],
      assigned_to_users: [],
    }))
    const search = url.searchParams.get('search')
    if (search)
      return list(roles.filter((r) => r.name.toLowerCase().includes(search.toLowerCase())))
    const second = url.searchParams.get('page') === '2'
    return {
      results: second ? roles.slice(3) : roles.slice(0, 3),
      pagination: {
        current: second ? 2 : 1,
        total_pages: 2,
        count: roles.length,
        next: second ? 0 : 2,
        previous: second ? 1 : 0,
      },
    }
  }
  if (p === 'admin/file/') return []
  if (p === 'providers/all/types/')
    return ['OAuth2/OpenID', 'SAML', 'LDAP'].map((name, i) => ({
      name: name + ' Provider',
      description: 'Configure ' + name + ' for an application',
      component: ['ak-provider-oauth2-form', 'ak-provider-saml-form', 'ak-provider-ldap-form'][i],
      model_name: ['oauth2provider', 'samlprovider', 'ldapprovider'][i],
      model: 'authentik_providers_oauth2.oauth2provider',
    }))
  if (p === 'providers/all/')
    return list(
      apps.slice(0, 4).map((app, i) => ({
        name: app.name,
        pk: i + 1,
        verbose_name: 'OAuth2/OpenID Provider',
        application: app.slug,
        component: 'ak-provider-oauth2-form',
        assigned_application_slug: app.slug,
        assigned_application_name: app.name,
      })),
    )
  if (p === 'flows/instances/example/')
    return {
      name: 'Workspace sign-in',
      title: 'Sign in',
      pk: 'example',
      slug: 'example',
      stages: [],
      policies: [],
      designation: 'authentication',
      authentication: 'none',
      layout: 'stacked',
    }
  if (p === 'flows/instances/example/diagram/')
    return {
      nodes: ['flow-start', 'stage', 'stage', 'flow-end'].map((type, i) => ({
        identifier: String(i),
        type,
        binding_model: 'authentik_flows.flowstagebinding',
        binding_pk: 'bind-' + i,
        component: i === 1 ? 'ak-stage-identification-form' : 'ak-stage-password-form',
        pk: type === 'stage' ? 'stage-' + i : null,
        verbose_name: i === 1 ? 'Identification' : 'Password',
        name: ['Workspace sign-in', 'Identify account', 'Verify password', 'End'][i],
        binding_order: i * 10,
      })),
      edges: [0, 1, 2].map((i) => ({ origin: String(i), target: String(i + 1), type: 'proceed' })),
    }
  if (p === 'root/config/')
    return {
      capabilities: [],
      error_reporting: { enabled: false },
      cache_timeout: 30,
      cache_timeout_flows: 0,
    }
  if (p.endsWith('/used_by/')) return []
}
