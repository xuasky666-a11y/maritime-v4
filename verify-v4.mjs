import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const url = pathToFileURL(process.cwd() + '/航海技术专业群-V4.html').href
const labAnswers = [
  [1, 2, 0], // chart
  [0, 1, 2], // engine
  [1, 2, 0], // signal
  [1, 0, 2]  // guest
]
const expectedNav = ['首页', '专业群概况', '专业建设', '课程建设', '岗位学习路径', '虚拟仿真', '图谱与地图']
const expectedSections = ['s0', 's1', 's2', 's3', 's4', 's5', 'sEmbed']

async function closeModal(p) {
  await p.keyboard.press('Escape')
  const d = p.locator('dialog[open]')
  if (await d.count()) {
    await d.locator('button[aria-label="关闭"]').first().click({ timeout: 2000 }).catch(() => {})
  }
}

try {
  await Promise.all([1920, 1024, 768, 390, 360].map(async width => {
    const p = await browser.newPage({ viewport: { width, height: width === 1920 ? 1080 : 900 }, reducedMotion: 'reduce' })
    const errors = [], embedErrors = []
    const cdp = await p.context().newCDPSession(p)
    await cdp.send('Runtime.enable')
    cdp.on('Runtime.exceptionThrown', ev => {
      const d = ev.exceptionDetails || {}
      const u = d.url || ''
      const msg = String((d.exception && (d.exception.description || d.exception.value)) || d.text || '')
      if (u.includes('chaoxing.com')) embedErrors.push(msg.split('\n')[0])
      else errors.push(msg + ' (exception url=' + u + ')')
    })
    p.setDefaultTimeout(8000)
    await p.goto(url, { waitUntil: 'domcontentloaded' })
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(1000)

    const checkWidth = async label => {
      const sw = await p.evaluate(() => document.documentElement.scrollWidth)
      assert.equal(sw, width, `${width}@${label} 横向溢出: scrollWidth=${sw}`)
    }
    await checkWidth('initial')

    // 1. 首屏问答与换一批
    const firstHint = await p.locator('.hero-hints button').first().innerText()
    await p.locator('.hero-renew').click()
    assert.notEqual(await p.locator('.hero-hints button').first().innerText(), firstHint, '换一批问题未切换')
    await p.locator('.hero-hints button').first().click()
    await p.locator('dialog[open]').waitFor()
    assert.ok((await p.locator('dialog[open] .mine').allTextContents()).length >= 1, '小航问答未生成提问记录')
    await closeModal(p)

    // 2. 专业建设切换与标签页
    await p.locator('.pb-tabs button').nth(1).click()
    assert.equal(await p.locator('.pb-htxt h3').innerText(), '轮机工程技术专业')
    assert.ok((await p.locator('.pb-metric').nth(1).innerText()).includes('176'))
    await p.locator('.pb-ptabs button').nth(1).click()
    await p.locator('.pb-people').waitFor()
    await p.locator('.pb-ptabs button').nth(2).click()
    await p.locator('.pb-events').waitFor()
    await p.locator('.pb-ptabs button').nth(0).click()
    await p.locator('.pb-tabs button').nth(0).click()

    // 3. 4 个独立内嵌模块：标题各自正确、各自内嵌真实网址
    const emIds = ['sEmbed', 'sAbility', 'sCourseMap', 'sCourseGraph']
    const emTitles = await p.evaluate(ids => ids.map(id => document.querySelector('#' + id + ' h2')?.textContent), emIds)
    assert.deepEqual(emTitles, ['岗位图谱', '能力图谱', '课程地图', '课程图谱'], '4 个内嵌模块标题不正确')
    const srcList = []
    for (const id of emIds) {
      assert.equal(await p.locator('#' + id + ' .em-single-iframe').count(), 1, id + ' 缺少独立内嵌 iframe')
      const href = await p.locator('#' + id + ' .sec-more').getAttribute('href')
      assert.ok((href || '').startsWith('https://'), id + ' 查看更多链接不正确')
      const src = await p.locator('#' + id + ' .em-single-iframe').getAttribute('src')
      srcList.push(src)
    }
    assert.equal(new Set(srcList).size, 4, '4 个内嵌 iframe 地址应各不相同')

    // 4. 课程体系 5 卡与完整课程库弹窗
    assert.equal(await p.locator('.cs-card').count(), 5)
    await p.locator('.cs-card').first().click()
    await p.locator('dialog[open] .courseReader').waitFor()
    assert.equal(await p.locator('dialog[open] .courseReader h3').innerText(), '船舶定位与导航')
    await closeModal(p)
    await p.locator('.cs-sec .sec-more').click()
    await p.locator('dialog[open] .courseLibDialog').waitFor()
    await p.locator('dialog[open] .filters button').nth(4).click()
    assert.equal(await p.locator('dialog[open] .courseCard').count(), 3, '已接入门户课程数不为 3')
    await p.locator('dialog[open] .courseSearch input').fill('无匹配测试')
    assert.ok(await p.locator('dialog[open] .empty').isVisible())
    await closeModal(p)

    // 5. 岗位学习路径切换与海图阶段
    await p.locator('.cp-opts button', { hasText: '海船三管轮' }).first().click()
    assert.equal(await p.locator('.cp-tinfo h3').innerText(), '海船三管轮')
    await p.locator('.cp2-station').nth(1).click()
    assert.ok((await p.locator('.cp2-dtitle h4').innerText()).includes('第2站'), '海图第 2 站未选中')
    assert.equal(await p.locator('.cp2-sline').count(), 2, '并列展示应具备 2 条能力项')
    assert.equal(await p.locator('.cp2-citem').count(), 4, '关联课程应展示 4 张卡片')
    const courseNames = await p.locator('.cp2-citem .cp2-cinfo b').allTextContents()
    assert.equal(new Set(courseNames).size, courseNames.length, `关联课程不应重复: ${courseNames.join(',')}`)
    await p.locator('.cp-plan-btn').click()
    await p.locator('dialog[open] .planDialog').waitFor()
    await closeModal(p)
    await p.locator('.cp-sec .sec-more').click()
    await p.locator('dialog[open] .jobsOverview').waitFor()
    await closeModal(p)

    // 6. 虚拟仿真实训切换、展开更多、进入实训三步练习
    // 左侧基地卡点击查看详情弹窗
    await p.locator('.vb2-intro').click()
    await p.locator('dialog[open]').waitFor()
    assert.ok((await p.locator('dialog[open]').innerText()).includes('建设平台'), '实训基地详情弹窗未正确展示')
    await closeModal(p)

    await p.locator('.vb2-tabs button').nth(1).click()
    assert.ok((await p.locator('.vb2-dhead h3').innerText()).includes('机舱巡检与交接'))
    await p.locator('.vb2-core-r button').click()
    assert.ok((await p.locator('.vb2-core-r button').innerText()).includes('收起'))
    await p.locator('.vb2-tabs button').nth(0).click()
    await p.locator('.vb2-go').click()
    await p.locator('.labPage').waitFor()
    assert.equal(await p.evaluate(() => location.hash), '#lab/chart', '从默认实训进入未打开对应练习页')
    const labOrder = ['chart', 'engine', 'signal', 'guest']
    for (let idx = 0; idx < 4; idx++) {
      if ((await p.evaluate(() => location.hash)) !== '#lab/' + labOrder[idx]) {
        await p.evaluate(id => { location.hash = '#lab/' + id }, labOrder[idx])
        await p.waitForTimeout(250)
      }
      await p.locator('.labReadouts button').first().click()
      for (const a of labAnswers[idx]) {
        await p.locator('.labAnswer').nth(a).click()
        await p.locator('.labFeedback button').click()
      }
      assert.match(await p.locator('.labExercise h3').innerText(), /3 \/ 3/)
      if (idx === 1 && width === 1920) await p.screenshot({ path: 'preview/experiment1920.png' })
      await p.locator('.backLab').click()
      await p.locator('.v4-main').waitFor({ state: 'visible' })
    }

    // 7. 知识图谱独立模块已删除；验证专业建设入口悬停大图切换与 AI 资源中心
    assert.equal(await p.locator('#sKg').count(), 0, '知识图谱独立模块未删除')
    if (width === 1920) {
      await p.locator('#s2').scrollIntoViewIfNeeded()
      const srcDefault = await p.locator('.pb-fig img').getAttribute('src')
      await p.locator('.pb-lk').nth(1).hover()
      await p.waitForTimeout(300)
      const srcHover = await p.locator('.pb-fig img').getAttribute('src')
      assert.ok(srcHover && srcHover !== srcDefault, '悬停第 2 个入口后大预览图未切换')
      const hoverBorder = await p.locator('.pb-lk').nth(1).evaluate(el => getComputedStyle(el).borderTopColor)
      assert.ok(hoverBorder.includes('0, 129, 229'), `入口悬停描边颜色异常: ${hoverBorder}`)
      await p.mouse.move(0, 0)
      await p.waitForTimeout(200)
      assert.equal(await p.locator('.pb-fig img').getAttribute('src'), srcDefault, '鼠标移开后大预览图未恢复默认')
    }
    assert.equal(await p.locator('.ai-card').count(), 6)
    await p.locator('.ai-card').first().click()
    await p.locator('dialog[open]').waitFor()
    await closeModal(p)

    // 页脚 hover 二维码弹层
    await p.locator('.ft-plat').first().hover()
    assert.ok(await p.locator('.ft-plat .ft-qrpop').first().isVisible(), '页脚悬停二维码未显示')

    // 桌面端：导航文案、锚点顺序一一对应 + 悬停动效验证
    if (width === 1920) {
      assert.deepEqual(await p.locator('.vh-nav button').allTextContents(), expectedNav, '导航文案与预期不符')
      // 模块在页面中的纵向位置严格递增
      const ys = await p.evaluate(ids => ids.map(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.top + window.scrollY }), expectedSections)
      for (let i = 1; i < ys.length; i++) assert.ok(ys[i] > ys[i - 1], `模块纵向顺序不递增: ${ys.join(',')}`)

      // 依次点击 7 个导航，确认滚动落点与菜单顺序一一对应且高亮正确
      await p.evaluate(() => window.scrollTo(0, 0))
      for (let i = 0; i < expectedNav.length; i++) {
        await p.locator('.vh-nav button').nth(i).click()
        // 轮询等待平滑滚动动画停止（最多 2s，连续两次位置变化 <0.5px 视为稳定）
        let prevY = await p.evaluate(() => window.scrollY)
        for (let w = 0; w < 20; w++) {
          await p.waitForTimeout(100)
          const curY = await p.evaluate(() => window.scrollY)
          if (Math.abs(curY - prevY) < 0.5 && w >= 1) break
          prevY = curY
        }
        const pos = await p.evaluate(id => {
          const top = document.getElementById(id).getBoundingClientRect().top
          const hBottom = document.querySelector('.v4-header').getBoundingClientRect().bottom
          return { top, hBottom }
        }, expectedSections[i])
        if (i === 0) assert.ok(Math.abs(pos.top) < 10, `点击「首页」后未回到顶部（top=${pos.top}）`)
        else {
          assert.ok(pos.top >= pos.hBottom - 4 && pos.top <= pos.hBottom + 45, `点击「${expectedNav[i]}」后模块被吸顶遮挡或定位异常（top=${pos.top.toFixed(1)}, headerBottom=${pos.hBottom.toFixed(1)}）`)
          assert.ok(Math.abs(pos.top - pos.hBottom) <= 5, `点击「${expectedNav[i]}」后模块顶部与吸顶导航之间仍有夹缝（top=${pos.top.toFixed(1)}, headerBottom=${pos.hBottom.toFixed(1)}）`)
        }
        const cls = await p.locator('.vh-nav button').nth(i).getAttribute('class')
        assert.ok((cls || '').includes('on'), `点击「${expectedNav[i]}」后未高亮该菜单`)
      }

      // 下滑吸顶浅色导航验证：背景浅色、文字深色
      await p.evaluate(() => window.scrollTo(0, 1500))
      await p.waitForTimeout(550)
      const solidInfo = await p.locator('.v4-header').evaluate(el => {
        const bg = getComputedStyle(el).backgroundColor
        const btnColor = getComputedStyle(el.querySelectorAll('.vh-nav button')[1]).color
        return { bg, btnColor, hasSolid: el.classList.contains('solid'), h: el.getBoundingClientRect().height }
      })
      assert.ok(solidInfo.hasSolid, '滚动后 header 未进入吸顶状态')
      assert.ok(Math.abs(solidInfo.h - 100) < 1, `吸顶导航高度应为 100px，实际 ${solidInfo.h}`)
      const bgNums = solidInfo.bg.match(/[\d.]+/g).map(Number)
      assert.ok(bgNums[0] > 240 && bgNums[1] > 240 && bgNums[2] > 240, `吸顶导航背景不是浅色: ${solidInfo.bg}`)
      const txtNums = solidInfo.btnColor.match(/[\d.]+/g).map(Number)
      assert.ok(txtNums[0] < 120, `吸顶导航文字不是深色: ${solidInfo.btnColor}`)

      // 动效：专业群概况船体剖面正片叠底与悬停视差位移验证
      await p.evaluate(() => document.getElementById('s1').scrollIntoView({ behavior: 'instant' }))
      await p.waitForTimeout(250)
      const blendMode = await p.locator('.ov-ship-img').evaluate(el => getComputedStyle(el).mixBlendMode)
      assert.equal(blendMode, 'normal', `船体剖面透明底切图混合模式异常: ${blendMode}`)
      // 动效：卡片悬停位移
      await p.evaluate(() => window.scrollTo(0, 0))
      await p.locator('#s3').scrollIntoViewIfNeeded()
      await p.locator('.cs-card').first().hover()
      await p.waitForTimeout(380)
      const tf = await p.locator('.cs-card').first().evaluate(el => getComputedStyle(el).transform)
      assert.notEqual(tf, 'none', '课程卡片悬停位移未生效')

      // 动效：按钮悬停流光
      await p.locator('#s1').scrollIntoViewIfNeeded()
      await p.locator('.ov-sec .sec-more').hover()
      await p.waitForTimeout(120)
      const anim = await p.locator('.ov-sec .sec-more').evaluate(el => getComputedStyle(el, ':after').animationName)
      assert.ok(anim.includes('btnShine'), `按钮流光动画未生效: ${anim}`)
      await p.mouse.move(0, 0)
      
            // 本轮契约断言：顶部蓝线已移除、小航机器人无悬浮律动、查看更多描边已变浅
            assert.equal(await p.locator('.vh-topline').count(), 0, '顶部蓝线元素仍存在')
            const botAnim = await p.evaluate(() => getComputedStyle(document.querySelector('.hero-botbox img')).animationName)
            assert.equal(botAnim, 'none', `小航机器人仍存在悬浮动画（animationName=${botAnim}）`)
            const moreBorder = await p.locator('.ov-sec .sec-more').evaluate(el => getComputedStyle(el).borderTopColor)
            const mbNums = moreBorder.match(/[\d.]+/g).map(Number)
            assert.ok(mbNums[0] > 215 && mbNums[1] > 225, `查看更多描边未变浅（color=${moreBorder}）`)
    }

    await checkWidth('after-all-interactions')
    assert.deepEqual(errors, [], `${width} 存在页面运行错误`)

    if (width === 1920 || width === 390) {
      await p.evaluate(() => { location.hash = ''; window.scrollTo(0, 0) })
      await p.mouse.move(0, 0)
      await p.waitForTimeout(500)
      await p.screenshot({ path: `preview/full${width}.png`, fullPage: true })
      await p.addStyleTag({ content: 'header.v4-header{position:absolute!important}.v4-float{visibility:hidden!important}*{animation:none!important;transition:none!important}' })
      await p.evaluate(() => window.scrollTo(0, 0))
      await p.waitForTimeout(200)
      const shots = [['#s1', 'overview'], ['#s2', 'major'], ['#s3', 'courses'], ['#s5', 'labs'], ['#sAi', 'tools']]
      for (const [sel, name] of shots) await p.locator(sel).screenshot({ path: `preview/${name}${width}.png` })
      if (width === 1920) {
        await p.locator('#s4').screenshot({ path: 'preview/career1920.png' })
        await p.locator('#sAi').screenshot({ path: 'preview/ai1920.png' })
      }
    }
    if (embedErrors.length) console.log(`${width}px：内嵌第三方超星 iframe 内部异常提示 ${embedErrors.length} 条（非主站脚本）：`, embedErrors.slice(0, 3))
    console.log(`${width}px：无横向溢出、导航顺序锚点/悬停动效（适用宽度）及全部交互流程通过，主站零运行错误`)
    await p.close()
  }))
// 补充：非减少动态环境下的真实动效验收（模块出现动画、船体视差吸附）
  const bm = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'no-preference' })
  const mErr = []
  const mCdp = await bm.context().newCDPSession(bm)
  await mCdp.send('Runtime.enable')
  mCdp.on('Runtime.exceptionThrown', ev => {
    const d = ev.exceptionDetails || {}
    const u = d.url || ''
    if (!u.includes('chaoxing.com')) mErr.push(String((d.exception && d.exception.description) || d.text || ''))
  })
  await bm.goto(url, { waitUntil: 'domcontentloaded' })
  await bm.evaluate(() => document.fonts.ready)
  await bm.waitForTimeout(900)

  // 验证滚动进入视口前模块处于待出现状态（低透明或已出现），进入视口后稳定变为完全可见
  const preOpacity = await bm.locator('#s5').evaluate(el => Number(getComputedStyle(el).opacity))
  assert.ok(preOpacity < 1, `虚拟仿真未滚动到视口前应处于待出现状态（实际 opacity=${preOpacity}）`)
  await bm.evaluate(() => document.getElementById('s5').scrollIntoView({ behavior: 'instant' }))
  await bm.waitForTimeout(1700)
  const postOpacity = await bm.locator('#s5').evaluate(el => Number(getComputedStyle(el).opacity))
  assert.ok(postOpacity > 0.99, `滚动出现后模块透明度应恢复 1（实际 ${postOpacity}）`)

  // 验证船体悬停船头产生视差位移且移开回正
  await bm.evaluate(() => document.getElementById('s1').scrollIntoView({ behavior: 'instant' }))
  await bm.waitForTimeout(900)
  const sBox = await bm.locator('.ov-ship').boundingBox()
  await bm.mouse.move(sBox.x + sBox.width * 0.2, sBox.y + sBox.height * 0.5, { steps: 6 })
  await bm.waitForTimeout(500)
  const st = await bm.locator('.ov-ship-img').evaluate(el => el.style.transform)
  assert.ok(st.includes('translate3d'), `悬停船头未产生视差位移: ${st}`)
  const trMatch = st.match(/translate3d\(\s*([-\d.]+)px,\s*([-\d.]+)px/)
  assert.ok(trMatch && Number(trMatch[1]) < -3, `鼠标在左侧船头时船图应向船头（左）轻移吸附（实际 x=${trMatch ? trMatch[1] : 'none'}）`)
  await bm.mouse.move(10, 10)
  await bm.waitForTimeout(700)
  const stAfter = await bm.locator('.ov-ship-img').evaluate(el => el.style.transform)
  assert.ok(stAfter === 'none' || stAfter === '', `移开后船图应回正归位（实际 ${stAfter}）`)

  // 验证鼠标滚轮阻尼效果：滚轮一次后不是瞬时跳完，而是按平滑曲线推进并最终收敛
  await bm.evaluate(() => window.scrollTo(0, 600))
  await bm.waitForTimeout(200)
  await bm.locator('body').hover({ position: { x: 960, y: 500 } })
  const yBefore = await bm.evaluate(() => window.scrollY)
  await bm.mouse.wheel(0, 600)
  await bm.waitForTimeout(60)
  const y60 = await bm.evaluate(() => window.scrollY)
  await bm.waitForTimeout(150)
  const y210 = await bm.evaluate(() => window.scrollY)
  await bm.waitForTimeout(800)
  const yFinal = await bm.evaluate(() => window.scrollY)
  console.log('wheel damping trajectory:', { yBefore, y60: +y60.toFixed(1), y210: +y210.toFixed(1), yFinal: +yFinal.toFixed(1) })
  assert.ok(y60 > yBefore && y60 < yFinal, `滚轮阻尼应在 60ms 时部分推进而非瞬时到位（yBefore=${yBefore}, y60=${y60}, yFinal=${yFinal}）`)
  assert.ok(y210 > y60 && yFinal > y210, '滚轮阻尼轨迹应单调平滑推进')
  assert.ok(Math.abs(yFinal - (yBefore + 630)) < 60, `滚轮阻尼最终落点应接近目标（期望约 ${yBefore+630}，实际 ${yFinal}）`)

  // 浅色模块背景一致性验证（s2/s3/s4 统一 #ebf2fa）
  const lightBgs = await bm.evaluate(() => ['s2','s3','s4'].map(id => getComputedStyle(document.getElementById(id)).backgroundColor))
  assert.ok(lightBgs.every(c => c === 'rgb(235, 242, 250)'), `浅色模块背景未统一为 #ebf2fa: ${lightBgs.join(' | ')}`)

  assert.deepEqual(mErr, [], '非减少动态模式下主站出现运行错误')
  await bm.close()
  console.log('非减少动态模式：模块出现动效与船头视差吸附交互验证通过')

  // 验证 PC 等比缩放与移动端保持不变
  const pcP = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await pcP.goto(url, { waitUntil: 'domcontentloaded' })
  await pcP.waitForTimeout(300)
  const pcState = await pcP.evaluate(() => ({
    on: document.documentElement.classList.contains('pc-scale-on'),
    narrowDisabled: document.getElementById('narrow-responsive-css').disabled,
    transform: document.querySelector('.pc-scale-stage').style.transform,
    scrollW: document.documentElement.scrollWidth
  }))
  assert.ok(pcState.on && pcState.narrowDisabled && pcState.transform.includes('0.75'), `1440 PC 等比缩放未正确启用: ${JSON.stringify(pcState)}`)
  assert.ok(pcState.scrollW <= 1440, `1440 PC 出现横向溢出: ${pcState.scrollW}`)
  await pcP.close()

  const mbP = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await mbP.goto(url, { waitUntil: 'domcontentloaded' })
  await mbP.waitForTimeout(300)
  const mbState = await mbP.evaluate(() => ({
    on: document.documentElement.classList.contains('pc-scale-on'),
    narrowDisabled: document.getElementById('narrow-responsive-css').disabled,
    transform: document.querySelector('.pc-scale-stage').style.transform
  }))
  assert.ok(!mbState.on && !mbState.narrowDisabled && !mbState.transform, `移动端应保持原自适应不缩放: ${JSON.stringify(mbState)}`)
  await mbP.close()
  console.log('PC 等比缩放（1440）与移动端原样（390）断言验证通过')
} finally {
  await browser.close()
}
