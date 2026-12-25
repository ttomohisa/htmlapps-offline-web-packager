'use strict';
// Run against the official generated files in the unprivileged PR build job.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const buildSelector = "#helpDialog details.build-details";
const canonicalLicense = fs.readFileSync(path.join(__dirname, "..", "LICENSE"), "utf8").replace(/\r\n/g, "\n").trim();


async function prepareApp(page,width,label){
 await page.locator('#htmlInput').setInputFiles({name:'synthetic-page.html',mimeType:'text/html',buffer:Buffer.from('<!doctype html><html><head><title>Synthetic page</title></head><body><h1>Synthetic local page</h1><p>Sample only.</p></body></html>')});
 await page.waitForFunction(()=>!document.querySelector('#createHtmlButton').disabled);
 assert.equal(await page.locator('#mobileActionBar').isVisible(),width<=760,label+': functional action bar');
 if(width<=760)assert.ok(await page.locator('#mobileActionBar').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}),label+': functional bar fits');
}
async function smoke(page,results,file){
 await page.locator('#reportFilename').fill('mobile-help-report');let pending=page.waitForEvent('download');await page.locator('#saveReportButton').click();let download=await pending;assert.equal(download.suggestedFilename(),'mobile-help-report.txt');const report=path.join(results,file.includes('self-extract')?'synthetic-loader.txt':'synthetic-readable.txt');await download.saveAs(report);assert.match(fs.readFileSync(report,'utf8'),/synthetic-page.html/);
 await page.locator('#createHtmlButton').click();await page.locator('#saveHtmlButton').waitFor();pending=page.waitForEvent('download');await page.locator('#saveHtmlButton').click();download=await pending;assert.match(download.suggestedFilename(),/\.html$/);const target=path.join(results,file.includes('self-extract')?'synthetic-loader.html':'synthetic-readable.html');await download.saveAs(target);assert.match(fs.readFileSync(target,'utf8'),/Synthetic local page/);
 console.log('PASS synthetic static page to verified HTML and edited-name diagnostic report '+file);
}

async function main() {
  const results = path.resolve(__dirname, '..', 'test-results', 'mobile-help');
  fs.mkdirSync(results, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const file of ['dist/index.html', 'dist/index.self-extract.html', 'offline-web-packager.html']) {
      for (const language of ['ja', 'en']) {
        for (const [width, height] of [[1360, 900], [761, 568], [760, 568], [601, 568], [600, 568], [360, 640], [320, 568], [393, 252]]) {
          const context = await browser.newContext({ viewport: { width, height }, locale: language, reducedMotion: 'reduce', hasTouch: width === 320 });
          const page = await context.newPage();
          const errors = [], requests = [];
          page.on('pageerror', error => errors.push(error.message));
          page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
          page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
          const label = `${file} ${language} ${width}x${height}`;
          try {
            await page.goto(pathToFileURL(path.resolve(__dirname, '..', file)).href);
            await page.locator('#helpButton').waitFor();
            if (await page.locator('html').getAttribute('lang') !== language) await page.locator('#languageButton').click();
            await page.locator('#languageButton').click();await page.locator('#languageButton').click();
            assert.equal(await page.locator('html').getAttribute('lang'),language,label+': repeated language toggles');
            for(const id of ["buildVersion", "builtAt"]){assert.equal(await page.locator('#'+id).count(),1,label+': unique metadata after toggles');assert.ok(!['','—','-'].includes((await page.locator('#'+id).textContent()).trim()),label+': populated metadata after toggles');}
            assert.equal(await page.locator('[data-i18n="localBadge"]').textContent(), language === 'en' ? 'Fully local processing' : '完全ローカル処理', label);
            assert.equal(await page.locator('main h1').count(), 1, label);
            assert.equal(await page.locator('main h1').getAttribute('id'), 'inputTitle', label);
            assert.equal(await page.locator('.local-badge').isVisible(), page.viewportSize().width > 820 && (width > 760), label);
            if (await page.locator('.local-badge').isVisible()) assert.ok(await page.locator('.local-badge').evaluate(el => {
              const box = el.getBoundingClientRect();
              const range = document.createRange();
              range.selectNodeContents(el.querySelector('[data-i18n="localBadge"]'));
              return box.left >= 0 && box.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1
                && [...range.getClientRects()].every(rect => rect.left >= box.left - 1 && rect.right <= box.right + 1 && rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1);
            }), label + ': badge text fits');
            assert.equal(await page.locator('main #buildVersion').count(), 0, label);
            assert.doesNotMatch(await page.locator('header').innerText(), /\bv\d+\.\d+\.\d+\b/, label);
            assert.equal(await page.locator('footer').isVisible(), page.viewportSize().width > 820, label);
            assert.equal(await page.locator('#footerVersion').textContent(), 'v' + await page.locator('#buildVersion').textContent(), label);
            assert.equal(await page.locator('footer a').getAttribute('href'), 'https://github.com/ttomohisa/htmlapps-offline-web-packager', label);
            const dropzone = page.locator('#dropzone');
            const pickerLabel = language === 'ja' ? 'HTML / ZIPを選択' : 'Choose HTML / ZIP';
            const dropLabel = language === 'ja' ? 'ここにドラッグ＆ドロップ' : 'Drag & drop here';
            assert.equal(await page.getByRole('button', { name: width <= 760 ? pickerLabel : dropLabel, exact: true }).count(), 1, label);
            assert.equal(await dropzone.locator('[data-i18n="dropBody"]').isVisible(), width > 760, label);
            assert.equal(await page.locator('.privacy-strip, [data-i18n="guideTitle2"]').count(), 0, label);
            await prepareApp(page, width, label);

            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ': page width');

            await page.locator('#helpButton').click();
            const body = page.locator('#helpDialog > .dialog-body');
            assert.ok(await body.evaluate(el => el.lastElementChild.contains(document.querySelector('#buildVersion'))), label + ': build is final body child');
            assert.equal(await page.locator(buildSelector).count(), 1, label);
            assert.equal(await page.locator(buildSelector).isVisible(), true, label);
            for (const id of ["buildVersion", "builtAt"]) assert.equal(await page.locator('#' + id).count(), 1, label);

            const build = page.locator(buildSelector);
            const summary = build.locator(':scope > summary');
            assert.equal(await summary.innerText(), language === 'ja' ? 'アプリ情報' : 'About this app', label);
            assert.equal(await build.getAttribute('open'), null, label);
            await summary.focus();
            await page.keyboard.press('Enter');
            assert.equal(await build.getAttribute('open'), '', label);
            assert.match(await page.locator('#buildVersion').innerText(), /^\d+\.\d+\.\d+$/, label);
            assert.match(await page.locator('#builtAt').innerText(), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/, label);

            const license = build.locator('.license-details');
            const finalItem = license.locator('summary');
            assert.equal(await finalItem.innerText(), language === 'ja' ? 'ライセンス全文' : 'Full license text', label);
            await finalItem.focus();
            await page.keyboard.press('Enter');
            assert.equal(await license.getAttribute('open'), '', label);
            assert.equal((await page.locator('#appLicenseText').textContent()).trim(), canonicalLicense, label);
            await body.evaluate(el => { el.scrollTop = el.scrollHeight; });
            assert.ok(await page.locator('#appLicenseText').evaluate(el => {
              el.scrollIntoView({block:'end'});
              const body = el.closest('.dialog-body').getBoundingClientRect();
              const range = document.createRange();
              range.setStart(el.firstChild, el.textContent.trimEnd().length - 1);
              range.setEnd(el.firstChild, el.textContent.trimEnd().length);
              const last = range.getBoundingClientRect();
              return last.top >= body.top - 1 && last.bottom <= body.bottom + 1;
            }), label + ': end of license text reachable');
            await finalItem.focus();
            await page.keyboard.press('Enter');
            await body.evaluate(el => { el.scrollTop = el.scrollHeight; });
            await finalItem.scrollIntoViewIfNeeded();
            const finalBox = await finalItem.boundingBox(), bodyBox = await body.boundingBox();
            console.log('GEOMETRY ' + label + ' ' + JSON.stringify({ finalBox, bodyBox, viewportHeight: height }));
            assert.ok(finalBox && bodyBox && finalBox.y >= 0 && finalBox.y + finalBox.height <= height && finalBox.y >= bodyBox.y - 1 && finalBox.y + finalBox.height <= bodyBox.y + bodyBox.height + 1, label + ': final Help item reachable');
            assert.ok(await body.evaluate(el => el.scrollWidth <= el.clientWidth + 1), label + ': Help width');
            const headerBox = await page.locator('#helpDialog .dialog-header').boundingBox();
            assert.ok(headerBox && headerBox.x >= 0 && headerBox.x + headerBox.width <= width && headerBox.y >= 0 && headerBox.y + headerBox.height <= height, label + ': header visible');
            const closeBox=await page.locator('#closeHelpButton').boundingBox();
            assert.ok(closeBox && closeBox.x>=0 && closeBox.x+closeBox.width<=width && closeBox.y>=headerBox.y && closeBox.y+closeBox.height<=headerBox.y+headerBox.height+1,label+': Close fits header');
            if (file === 'dist/index.html' && [1360, 320].includes(width)) {
              await page.screenshot({ path: path.join(results, `help-${language}-${width}.png`) });
            }
            const dialogBox = await page.locator('#helpDialog').boundingBox();
            assert.ok(finalBox.y >= dialogBox.y - 1 && finalBox.y + finalBox.height <= dialogBox.y + dialogBox.height + 1, label + ': final item inside dialog');
            assert.ok(dialogBox.y > 1, label + ': top coordinate is genuine backdrop');
            const beforeScroll = await page.evaluate(() => scrollY);
            await page.mouse.move(2, 1);
            await page.mouse.wheel(0, 400);
            await page.waitForTimeout(100);
            assert.equal(await page.evaluate(() => scrollY), beforeScroll, label + ': background locked');
            const opener = page.locator('#helpButton');
            const dialog = page.locator('#helpDialog');
            const restoresFocus = async reason => {
              assert.equal(await dialog.isVisible(), false, label + ': ' + reason);
              assert.ok(await opener.evaluate(el => el === document.activeElement), label + ': focus restored after ' + reason);
            };
            const openWithKeyboard = async () => {
              await opener.focus();
              await page.keyboard.press('Enter');
              await dialog.waitFor();
            };
            await page.keyboard.press('Escape');
            await restoresFocus('Escape');
            await openWithKeyboard();
            await page.locator('#closeHelpButton').click();
            await restoresFocus('Close');

            await openWithKeyboard();
            // Check both directions: pointerdown/up on different sides is not a backdrop click.
            const target = await page.locator('#helpTitle').boundingBox();
            const inside = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
            const outside = { x: 2, y: 1 };
            await page.mouse.click(inside.x, inside.y);
            assert.ok(await dialog.isVisible(), label + ': inner click does not dismiss');
            await dialog.evaluate(el => el.click());
            assert.ok(await dialog.isVisible(), label + ': zero-coordinate activation does not dismiss');
            for (const [from, to] of [[inside, outside], [outside, inside], [outside, { x: 26, y: 1 }]]) {
              await page.mouse.move(from.x, from.y);
              await page.mouse.down();
              await page.mouse.move(to.x, to.y, { steps: 3 });
              await page.mouse.up();
              assert.ok(await dialog.isVisible(), label + ': drag does not dismiss');
            }
            await page.mouse.click(outside.x, outside.y);
            await restoresFocus('true backdrop click');
            if (width === 320) {
              await openWithKeyboard();
              await page.touchscreen.tap(outside.x, outside.y);
              await restoresFocus('true backdrop tap');
            }
            if(file!=='offline-web-packager.html' && language==='ja' && width===360) await smoke(page,results,file);
            assert.deepEqual(errors, [], label + ': console errors');
            assert.deepEqual(requests, [], label + ': external runtime requests');
            console.log('PASS ' + label);
          } catch (error) {
            await page.screenshot({ path: path.join(results, `failure-${file.replace(/[^a-z0-9]/gi, '-')}-${language}-${width}x${height}.png`) }).catch(() => {});
            throw error;
          } finally {
            await context.close();
          }
        }
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
