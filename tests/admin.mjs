import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'
import {chromium,firefox,webkit} from 'playwright-core'
import {admin} from './admin-data.mjs'
import {render} from './frontend.mjs'

const engine=process.env.ENGINE||'chromium'
const stock=process.argv.includes('--stock')
const capture=process.argv.includes('--update')
const selected=process.argv.slice(2).filter(s=>!s.startsWith('--'))
const css=preset=>readFileSync('dist/material-you'+preset+'.css','utf8')
const all=css('-all'), only=css('-admin')
const cases=[
  ['users','identity/users','ak-user-list tbody tr',{shot:true}],
  ['mobile','identity/users','ak-user-list tbody tr',{width:390,height:844,dark:true}],
  ['dashboard','administration/overview','ak-admin-overview canvas',{dark:true,shot:true,width:1420,height:940}],
  ['wizard','identity/users','ak-user-list tbody tr',{dark:true,shot:true}],
  ['roles','identity/roles','ak-role-list tbody tr',{contrast:'more'}],
  ['permissions','identity/users/1','ak-tabs [role=tab]',{dark:true}],
  ['events','events/log','ak-event-list tbody tr',{motion:'reduce'}],
  ['brand','core/brands','ak-brand-list tbody tr',{}],
  ['provider','core/providers','ak-provider-list tbody tr',{}],
  ['diagram','flow/flows/example','ak-flow-diagram g.node',{shot:true}],
]
const style=(loc,key)=>loc.evaluate((el,k)=>getComputedStyle(el).getPropertyValue(k).trim(),key)
const browser=await ({chromium,firefox,webkit})[engine].launch()
try{
for(const [name,path,target,options] of cases){
  if(selected.length && !selected.includes(name))continue
  if(stock&&!options.shot)continue
  const {page,problems}=await render(browser,path,{...options,admin,css:stock?'':options.dark?only:all,width:options.width||1280,height:options.height||820})
  const first=s=>page.locator(s).first()
  const by=(role,label)=>page.getByRole(role,{name:label,exact:true}).first()
  const click=label=>by('button',label).click()
  page.setDefaultTimeout(5200)
  async function snapshot(){
    if(!options.shot||engine!=='chromium')return
    const path='docs/screens/'+(stock?'stock-':'')+'admin-'+name+'.png'
    if(capture)await page.screenshot({path, animations:'disabled',caret:'hide'})
  }
  try{
    await first(target).waitFor({state:'visible',timeout:11500})
    await page.waitForLoadState('networkidle',{timeout:8500})
    await page.evaluate(()=>document.fonts.ready)
    if(name==='wizard'||name==='provider'){
      await click(name==='wizard'?'New User':'New Provider')
      await first(name==='wizard'?'ak-wizard input[type=radio]':'ak-wizard [role=option]').waitFor()
    }
    await snapshot()
    assert.deepEqual(problems,[])
    if(stock){console.log('PASS stock',name);continue}
    const width=page.viewportSize().width
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow')
    const sidebar=first('ak-sidebar')
    const current=first('ak-sidebar [part~=current]')
    if(name==='mobile')await click('Expand navigation')
    if(name==='users'||name==='mobile'){
      await current.waitFor()
      assert.ok(parseFloat(await style(current,'border-radius'))>=20,'active navigation pill')
      const row=await current.boundingBox()
      const label=await current.locator('[part=label-text]').first().boundingBox()
      assert.ok(Math.abs(label.y+label.height/2-row.y-row.height/2)<=1.5,'off-center current item')
      await click('Directory')
      await current.waitFor({state:'hidden'})
      await click('Directory')
      await current.waitFor()
      if(name==='mobile'){
        await click('Collapse navigation')
        await sidebar.waitFor({state:'hidden'})
      }
      const newUser=by('button','New User')
      assert.ok(parseFloat(await style(newUser,'border-radius'))>=20)
      assert.ok(await by('button','Delete').isDisabled())
      const box=first('ak-user-list tbody input[type=checkbox]')
      const topBox=first('ak-user-list thead input[type=checkbox]')
      assert.ok(Math.abs((await topBox.boundingBox()).x-(await box.boundingBox()).x)<2,'checkbox column alignment')
      if(name==='users') {
        const title=await first('ak-page-navbar .page-title').boundingBox()
        const bar=await first('ak-page-navbar .main-content').boundingBox()
        assert.ok(Math.abs(title.y+title.height/2-bar.y-bar.height/2)<2,'toolbar heading alignment')
      }
      await box.check()
      assert.ok(await by('button','Delete').isEnabled())
      await click('Delete')
      const cancel=by('button','Cancel')
      await cancel.waitFor()
      await cancel.click()
      await cancel.waitFor({state:'hidden'})
      if(name==='users'){
        await click('Toggle notifications drawer')
        await first('.pf-c-drawer__panel:visible').waitFor()
        await click('Toggle notifications drawer')
        await by('button','New User').focus()
        await page.keyboard.press('Tab')
        await first('button:focus-visible').waitFor()
        assert.ok(parseFloat(await style(first('button:focus-visible'),'outline-width'))>=2)
      }
    }
    if(name==='wizard'||name==='provider'){
      assert.ok(parseFloat(await style(first('dialog.ak-c-dialog[open]'),'border-radius'))>=24)
      if(name==='wizard'){
        await by('radio','Internal User').check()
        await by('textbox','Username').fill('example')
        await by('button','Create').waitFor()
        await click('Back')
      }else{
        assert.ok(await page.locator('ak-wizard [role=option]').count()>=2)
      }
      await click('Cancel')
    }
    if(name==='dashboard'){
      assert.ok(parseFloat(await style(first('ak-admin-status-system .pf-c-card'),'border-radius'))>=12)
      assert.equal(await page.getByText('OK',{exact:true}).count(),1)
      assert.ok((await first(target).boundingBox()).height>40)
    }
    if(name==='roles')assert.ok(await page.getByText('Auditors',{exact:true}).first().isVisible())
    if(name==='events')assert.ok(await first('ak-event-list canvas').isVisible())
    if(name==='permissions'){
      await by('tab','Permissions').click()
      await by('button','Assign Role Object Permission').waitFor()
      assert.equal(await by('tab','Permissions').getAttribute('aria-selected'),'true')
    }
    if(name==='brand'){
      await click('Edit "authentik" Brand')
      const editor=first('ak-code-editor .cm-content')
      await editor.scrollIntoViewIfNeeded()
      assert.ok(await editor.isVisible())
      await click('Cancel')
    }
    if(name==='diagram')assert.equal(await page.locator('ak-flow-diagram g.node').count(),4)
    assert.deepEqual(problems,[])
    console.log('PASS admin',name)
  }catch(e){
    console.error(name,problems.slice(0,2))
    await page.screenshot({path:'.cache/admin-failure.png'})
    writeFileSync('.cache/admin-failure.txt',await page.locator('body').ariaSnapshot())
    throw e
  }finally{await page.close()}
}
}finally{await browser.close()}
