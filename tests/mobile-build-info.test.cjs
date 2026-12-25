const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../src/index.template.html'),'utf8');
test('app information and the nested license are unique and final in the Help body', () => {
  const help = html.match(/<dialog[^>]*id="helpDialog"[^>]*>([\s\S]*?)<\/dialog>/)[1];
  assert.match(help, /<details data-bk-about class="build-details">[\s\S]*<\/details>\s*<\/div>\s*$/);
  for (const id of ['buildVersion', 'builtAt', 'appLicenseText']) {
    assert.equal((html.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1);
    assert.ok(help.includes(`id="${id}"`));
  }
  assert.match(help, /<dt data-i18n="appLicense">[^<]+<\/dt><dd>MIT License<\/dd>/);
  assert.match(help, /<details data-bk-license class="license-details">[\s\S]*<pre[^>]*>__APP_LICENSE_HTML__<\/pre>/);
});

test('desktop footer has version, license, and repository link and is hidden at 600px', () => {
  const footer = html.match(/<footer data-bk-footer>[\s\S]*?<\/footer>/)[0];
  assert.match(footer, /id="footerVersion"/);
  assert.match(footer, /MIT License/);
  assert.match(footer, /href="https:\/\/github\.com\/ttomohisa\/htmlapps-offline-web-packager"/);
  assert.match(html, /@media \(max-width:600px\) \{\s*footer \{ display:none; \}/);
  assert.match(html, /@media \(max-width:760px\) \{[\s\S]*?\.mobile-action-bar:not\(\[hidden\]\)/);
});
test('Help retains the explicit Close and Escape actions', () => {
  assert.match(html, /\$\('#closeHelpButton'\)\.addEventListener\('click',\s*closeHelp\)/);
  assert.match(html, /helpDialog\.addEventListener\('cancel',\s*event\s*=>\s*\{\s*event\.preventDefault\(\);\s*closeHelp\(\);\s*\}\)/);
});
