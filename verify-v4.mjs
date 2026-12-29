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

try {
  await Promise.all([1920, 1024, 768, 390, 360].map(async width => {
    const p = await browser.newPage({ viewport: { width, height: width === 1920 ? 1080 : 900 }, reducedMotion: 'reduce' })
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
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
    await p.keyboard.press('Escape')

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

    // 3. 内嵌网页模块：多内嵌页 tab 切换 + 放大预览弹窗
    assert.equal(await p.locator('.em-tabs button').count(), 4, '内嵌 tab 数量不为 4')
    assert.deepEqual(await p.locator('.em-tabs button').allTextContents(), ['岗位地图', '学习地图', '课程地图', '专业群图谱'])
    assert.ok(await p.locator('.em-live-iframe').nth(0).isVisible(), '默认应显示第 1 个内嵌 iframe')
    await p.locator('.em-tabs button').nth(1).click()
    assert.ok(await p.locator('.em-tabs button').nth(1).evaluate(el => el.classList.contains('on')), '学习地图 tab 未选中')
    assert.ok(await p.locator('.em-live-iframe').nth(1).isVisible(), '切换后学习地图 iframe 未显示')
    await p.locator('.em-tabs button').nth(0).click()
    await p.locator('.em-sec .sec-more').click()
    await p.locator('dialog[open] .embed-preview-blank iframe').waitFor()
    await p.keyboard.press('Escape')

    // 4. 课程体系 5 卡与完整课程库弹窗
    assert.equal(await p.locator('.cs-card').count(), 5)
    await p.locator('.cs-card').first().click()
    await p.locator('dialog[open] .courseReader').waitFor()
    assert.equal(await p.locator('dialog[open] .courseReader h3').innerText(), '船舶定位与导航')
    await p.keyboard.press('Escape')
    await p.locator('.cs-sec .sec-more').click()
    await p.locator('dialog[open] .courseLibDialog').waitFor()
    await p.locator('dialog[open] .filters button').nth(4).click()
    assert.equal(await p.locator('dialog[open] .courseCard').count(), 3, '已接入门户课程数不为 3')
    await p.locator('dialog[open] .courseSearch input').fill('无匹配测试')
    assert.ok(await p.locator('dialog[open] .empty').isVisible())
    await p.keyboard.press('Escape')

    // 5. 岗位学习路径切换与海图阶段
    await p.locator('.cp-opts button', { hasText: '海船三管轮' }).first().click()
    assert.equal(await p.locator('.cp-tinfo h3').innerText(), '海船三管轮')
    await p.locator('.cp-station').nth(1).click()
    assert.ok((await p.locator('.cp-dtitle small').innerText()).includes('2'), '海图第 2 站未选中')
    await p.locator('.cp-plan-btn').click()
    await p.locator('dialog[open] .planDialog').waitFor()
    await p.keyboard.press('Escape')
    await p.locator('.cp-sec .sec-more').click()
    await p.locator('dialog[open] .jobsOverview').waitFor()
    await p.keyboard.press('Escape')

    // 6. 虚拟仿真实训切换、展开更多、进入实训三步练习
    await p.locator('.vb-tabs button').nth(1).click()
    assert.ok((await p.locator('.vb-dtext h3').innerText()).includes('机舱巡检与交接'))
    await p.locator('.vb-core-r button').click()
    assert.ok((await p.locator('.vb-core-r button').innerText()).includes('收起'))
    await p.locator('.vb-go').click()
    await p.locator('.labPage').waitFor()
    assert.equal(await p.evaluate(() => location.hash), '#lab/engine', '从第2个实训 tab 进入未打开机舱实训')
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

    // 7. 知识图谱标签与放大预览、AI 资源中心
    await p.locator('.kg-tag').first().click()
    await p.locator('dialog[open] .courseReader').waitFor()
    await p.keyboard.press('Escape')
    await p.locator('.kg-sec .sec-more').click()
    await p.locator('dialog[open]').waitFor()
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('.ai-card').count(), 6)
    await p.locator('.ai-card').first().click()
    await p.locator('dialog[open]').waitFor()
    await p.keyboard.press('Escape')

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
        await p.waitForTimeout(450)
        const top = await p.evaluate(id => document.getElementById(id).getBoundingClientRect().top, expectedSections[i])
        assert.ok(Math.abs(top) < 20, `点击「${expectedNav[i]}」后未定位到对应模块（top=${top.toFixed(1)}）`)
        const cls = await p.locator('.vh-nav button').nth(i).getAttribute('class')
        assert.ok((cls || '').includes('on'), `点击「${expectedNav[i]}」后未高亮该菜单`)
      }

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
      const shots = [['#s1', 'overview'], ['#s2', 'major'], ['#s3', 'courses'], ['#s5', 'labs'], ['#sKg', 'tools']]
      for (const [sel, name] of shots) await p.locator(sel).screenshot({ path: `preview/${name}${width}.png` })
      if (width === 1920) {
        await p.locator('#s4').screenshot({ path: 'preview/career1920.png' })
        await p.locator('#sAi').screenshot({ path: 'preview/ai1920.png' })
      }
    }
    console.log(`${width}px：无横向溢出、导航顺序锚点/悬停动效（适用宽度）及全部交互流程通过，零运行错误`)
    await p.close()
  }))
} finally {
  await browser.close()
}
