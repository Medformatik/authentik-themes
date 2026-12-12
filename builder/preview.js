// Static examples use the generated CSS in a separate, scriptless document.
// No credential controls, navigation, authentik connection or form submission.
const brand = `<div class="brand"><svg viewBox="0 0 32 32" width="30" height="30" fill="currentColor">
  <path d="M16 0 20 12 32 16 20 20 16 32 12 20 0 16 12 12Z"/>
  <path opacity=".6" d="M4 4 16 10 28 4 22 16 28 28 16 22 4 28 10 16Z"/></svg>Northstar</div>`
const bar = `<header>${brand}<span>Applications　 Settings</span><strong>AM</strong></header>`
const icons = [
  ['Calendar', '#d74041', 'M4 6h16v15H4zM8 3v5m8-5v5M4 11h16'],
  ['Drive', '#107cdf', 'M3 5h7l2 3h9v12H3Z'],
  ['Messages', '#168865', 'M21 11a9 8 0 0 1-12 8l-5 2 1-5a9 8 0 1 1 16-5Z'],
  ['Mail', '#6751be', 'M2 5h20v14H2zM2 6l10 8L22 6'],
  ['Analytics', '#bf5d0e', 'M5 18v-6m7 6V4m7 14V8'],
  ['Projects', '#10788a', 'm12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5'],
]
const examples = {
  flow: `<ak-flow-executor><div class="pf-c-login" data-layout="stacked"><article class="pf-c-login__main">
    ${brand}<h2>Sign in</h2><label>Username or email</label>
    <div class="pf-c-form-control"><span>alex@example.com</span></div>
    <button class="pf-c-button pf-m-primary">Continue</button>
    <p>Need help? <b>Recover your account</b></p>
  </article></div></ak-flow-executor>`,
  apps: `<ak-interface-user>${bar}<main><h2>Applications</h2><div class="tiles">
    ${icons.map(([name, color, path]) => `<div class="pf-c-card"><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" style="background:${color}"><path d="${path}"/></svg>${name}</div>`).join('')}
    </div></main></ak-interface-user>`,
  settings: `<ak-interface-user>${bar}<main><h2>Settings</h2>
    <nav><b>User details</b>　Sessions　Credentials</nav>
    <section class="pf-c-card"><label>Name</label><div class="pf-c-form-control">Alex Morgan</div>
    <label>Email</label><div class="pf-c-form-control">alex@example.com</div>
    <button class="pf-c-button pf-m-primary">Save changes</button></section>
  </main></ak-interface-user>`,
  admin: `<ak-interface-admin>${bar}<div class="workspace">
    <aside>Overview<br>Applications<br><b>Directory</b><br>　Users<br>　Groups<br>System</aside>
    <main><h2>Users</h2><section class="pf-c-card">
    <button class="pf-c-button pf-m-primary">Create</button>
    <table class="pf-c-table"><thead><tr><th>Username</th><th>Name</th><th>Status</th></tr></thead><tbody>
    ${['Alex Morgan', 'Casey Lee', 'Jordan Lane', 'Kim Park', 'Morgan Diaz'].map((name) => '<tr><td><b>' + name.split(' ')[0].toLowerCase() + '</b></td><td>' + name + '</td><td><span class="pf-c-label pf-m-green">Active</span></td></tr>').join('')}
    </tbody></table></section></main>
  </div></ak-interface-admin>`,
}

const layout = `
  * { box-sizing:border-box }
  html { color-scheme:light; overflow:hidden; background:var(--ak-global--background-color) }
  html[data-theme=dark] { color-scheme:dark }
  body { margin:0; min-height:100vh; display:grid; align-items:center; overflow-wrap:anywhere; color:var(--ak-global--color--ink); font:1rem/1.45 var(--ak-global--font-family--sans-serif) }
  body::before { content:""; position:fixed; inset:0; z-index:-1 }
  ak-flow-executor { display:block; padding:1rem }
  .pf-c-login__main { margin:auto; max-width:var(--ak-c-login--MaxWidth); padding-inline:var(--ak-c-login--spacer) }
  .brand { display:flex; align-items:center; gap:7px; font-size:1.15rem; letter-spacing:-.03em; font-weight:650 }
  .brand svg,b,header span { color:var(--pf-global--link--Color) }
  article .brand { justify-content:center; margin-bottom:2rem }
  h2 { font-size:clamp(1.7rem,5vw,2rem); line-height:1.12; letter-spacing:-.025em; margin:0 0 1.65rem }
  article h2 { text-align:center }
  label { display:block; font-size:.94rem; font-weight:500; padding:0 .125rem .5rem }
  .pf-c-form-control { display:flex; align-items:center; margin-bottom:1.25rem }
  .pf-c-form-control span { opacity:.63 }
  .pf-c-login button { width:100% }
  p { color:var(--ak-global--color--ink--muted); font-size:.9rem; text-align:center; margin:1.5rem 0 0 }
  b { font-weight:550 }
  header { display:flex; align-items:center; padding:1rem 1.75rem; gap:2.5rem; background:var(--lg-material,var(--m3-panel)); font-size:.93rem }
  strong { margin-left:auto; background:var(--ak-global--color--primary); color:var(--lg-on-primary,var(--m3-on-primary)); border-radius:50%; padding:.55rem; font-size:.85rem }
  ak-interface-user, ak-interface-admin { display:block; align-self:stretch }
  main { width:min(42rem,100% - 2.5rem); margin:clamp(2rem,7vh,5rem) auto }
  .tiles { display:grid; grid-template-columns:repeat(3,1fr); gap:1rem }
  section, .tiles .pf-c-card { padding:1.5rem; background:var(--ak-global--color--surface--raised); border-radius:1.25rem }
  .tiles .pf-c-card { display:grid; justify-items:center; gap:1rem; font-weight:500 }
  .tiles svg { width:3.5rem; padding:.75rem; border-radius:1rem }
  nav { padding:.35rem 0 1.5rem }
  nav b { background:var(--lg-group,var(--m3-secondary-container)); border-radius:2rem; padding:.625rem 1rem }
  .workspace { display:grid; grid-template-columns:11rem 1fr }
  aside { padding:2rem 1.5rem; line-height:2.6; background:var(--ak-global--color--surface--raised); min-height:100vh }
  table { margin-top:1.25rem; width:100%; text-align:left; border-collapse:collapse }
  td,th { padding:.72rem .5rem; border-top:1px solid var(--ak-global--color--border) }
  .pf-c-label { padding:.25rem .5rem }
  @media(max-width:600px){
    aside,header span { display:none }
    .tiles { grid-template-columns:repeat(2,1fr) }
    .workspace { display:block }
    section { padding:1rem }
    .workspace section { padding:.85rem }
    table,nav { font-size:.875rem }
    td,th { padding:.875rem .25rem }
  }
`

export function preview(frame) {
  const doc = frame.contentDocument
  doc.head.appendChild(doc.createElement('style')).textContent = layout
  const style = doc.head.appendChild(doc.createElement('style'))
  const bounds = frame.parentElement
  let current, phone
  function resize() {
    const { clientWidth: w, clientHeight: h } = bounds
    if (!w || !h) return
    const scale = Math.min(1, w / (phone ? 390 : 840), h / (phone ? 780 : 600))
    frame.width = phone ? 390 : Math.floor(w / scale)
    frame.height = phone ? 780 : Math.floor(h / scale)
    frame.style.transform = 'translate(-50%, -50%) scale(' + scale + ')'
  }
  new ResizeObserver(resize).observe(bounds)
  return ({ screen, dark, mobile }, css) => {
    doc.documentElement.dataset.theme = dark ? 'dark' : 'light'
    if (current !== screen) {
      doc.body.innerHTML = examples[screen]
      current = screen
    }
    if (style.textContent !== css) style.textContent = css
    phone = mobile
    frame.classList.toggle('phone', mobile)
    resize()
  }
}
