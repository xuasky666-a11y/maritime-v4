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

try {
  await Promise.all([1920, 1024, 768, 390, 360].map(async width => {
    const p = await browser.newPage({ viewport: { width, height: width === 1920 ? 1080 : 900 }, reducedMotion: 'reduce' })
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    p.setDefaultTimeout(8000)
    await p.goto(url)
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

    // 3. 内嵌网页模块交互
    const emFrame = p.frameLocator('.em-iframe')
    await emFrame.locator('button[data-v="1"]').click()
    assert.ok(await emFrame.locator('#v1').isVisible(), '内嵌学习地图未切换显示')
    await p.locator('.em-sec .sec-more').click()
    await p.locator('dialog[open] .productPreview').waitFor()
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
    await checkWidth('after-all-interactions')

    assert.deepEqual(errors, [], `${width} 存在页面运行错误`)

    // 预览图更新
    if (width === 1920 || width === 390) {
      await p.evaluate(() => { location.hash = ''; window.scrollTo(0, 0) })
      await p.waitForTimeout(500)
      await p.screenshot({ path: `preview/full${width}.png`, fullPage: true })
      await p.addStyleTag({ content: 'header.v4-header{position:absolute!important}.v4-float{visibility:hidden!important}' })
      const shots = [['#s1', 'overview'], ['#s2', 'major'], ['#s3', 'courses'], ['#s5', 'labs'], ['#sKg', 'tools']]
      for (const [sel, name] of shots) await p.locator(sel).screenshot({ path: `preview/${name}${width}.png` })
      if (width === 1920) {
        await p.locator('#s4').screenshot({ path: 'preview/career1920.png' })
        await p.locator('#sAi').screenshot({ path: 'preview/ai1920.png' })
      }
    }
    console.log(`${width}px：无横向溢出、问答/专业/内嵌/课程库/岗位/4个实训三步练习/图谱/AI/页脚交互全部通过，零运行错误`)
    await p.close()
  }))
} finally {
  await browser.close()
}
