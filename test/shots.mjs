// Prova visiva: apre TV + telefoni, gioca qualche turno e salva schermate.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:7860';
const OUT = process.env.OUT || '/tmp/shots';
const N = Number(process.env.N || 4);
const LEVEL = process.env.LEVEL || 'facile';
const names = ['Giorgio', 'Lucia', 'Beppe', 'Enza', 'Cristal', 'Gabriel', 'Antonello', 'Andrea', 'Assunta', 'Franco'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const tvCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const tv = await tvCtx.newPage();
const errors = [];
tv.on('console', (m) => { if (m.type() === 'error') errors.push('TV: ' + m.text()); });
tv.on('pageerror', (e) => errors.push('TV pageerror: ' + e.message));
await tv.goto(BASE + '/tv');
await tv.waitForSelector('.lob-code');
const code = (await tv.textContent('.lob-code')).trim();
console.log('codice', code);
await sleep(1500);
await tv.screenshot({ path: `${OUT}/01-lobby-vuota.png` });
const phones = [];
for (let i = 0; i < N; i++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`P${i}: ` + m.text()); });
  p.on('pageerror', (e) => errors.push(`P${i} pageerror: ` + e.message));
  await p.goto(`${BASE}/p?r=${code}`);
  await p.waitForSelector('#name');
  await p.fill('#name', names[i]);
  await p.locator('.char:not(.taken)').nth(0).click();
  if (i === 0) await p.screenshot({ path: `${OUT}/02-telefono-ingresso.png` });
  await p.click('#join-btn');
  await p.waitForSelector('.me-card');
  phones.push(p);
}
await sleep(800);
if (LEVEL !== 'facile') { await phones[0].locator('.lvl').nth(LEVEL === 'medio' ? 1 : 2).click(); await sleep(2500); }
await tv.screenshot({ path: `${OUT}/03-lobby-piena.png` });
await phones[0].screenshot({ path: `${OUT}/04-telefono-lobby.png` });
await phones[0].locator('.btn', { hasText: 'Inizia' }).click();
await sleep(5000);
await tv.screenshot({ path: `${OUT}/05-intro.png` });
await phones[1].screenshot({ path: `${OUT}/06-telefono-intro.png` });
await phones[0].locator('.btn', { hasText: 'Salta' }).click();

const shot = {};
const snap = async (key, page, file) => { if (shot[key]) return; shot[key] = 1; await page.screenshot({ path: `${OUT}/${file}.png` }); };
const phase = () => tv.evaluate(() => null).then(() => null);
void phase;
const deadline = Date.now() + Number(process.env.MAXMS || 150000);
let turns = 0;
while (Date.now() < deadline) {
  await sleep(350);
  if (await tv.locator('#end:not([hidden])').count()) break;
  const ovTitle = (await tv.locator('#stage .ov-title').count()) ? await tv.locator('#stage .ov-title').first().textContent().catch(() => '') : '';
  if (await tv.locator('#stage .ov.dim .quote').count()) { await sleep(3300); await snap('hyp', tv, '09-tv-ipotesi'); }
  if (await tv.locator('#stage .ov.compact .chip.yes').count()) await snap('dis', tv, '10-tv-smentita');
  if (await tv.locator('#stage .big-msg').count()) await snap('nobody', tv, '10b-tv-nessuno');
  if (await tv.locator('#stage .bcard:not(.open)').count()) await snap('eventback', tv, '11-tv-carta-coperta');
  if (await tv.locator('#stage .brindisi.done').count()) { await sleep(700); await snap('event', tv, '11b-tv-carta-brindisi'); }
  if (await tv.locator('#stage .fx-emoji').count()) await snap('fx', tv, '11c-tv-effetto');
  if (ovTitle && ovTitle.includes('COLPO')) { await sleep(1600); await snap('clue', tv, '12-tv-indizio'); }
  if (await tv.locator('#stage .stamp').count()) await snap('fail', tv, '13-tv-sbagliato');
  if (await tv.locator('.midnight-clock').count()) await snap('mid', tv, '14-tv-mezzanotte');
  for (const p of phones) { try {
    p.setDefaultTimeout(2500);
    if (await p.locator('.btn.huge').count()) { await snap('roll', tv, '07-tv-turno'); await snap('rollp', p, '07b-telefono-dado'); await p.locator('.btn.huge').click({ force: true }); await sleep(1900); await snap('dice', tv, '08-tv-dado'); turns++; break; }
    if (await p.locator('.room-go .pick').count() && await p.locator('.lead', { hasText: /dove vai|vai dove vuoi/ }).count()) { await snap('movetv', tv, '08b-tv-mossa'); await snap('movep', p, '08c-telefono-mossa'); const sp = p.locator('.pick.spot'); const near = p.locator('.room-go .pick:not(.spot):not(.far)'); const all = p.locator('.room-go .pick'); const n = await all.count(); const ns = await sp.count(); const nn = await near.count();
      // SPOT=1: si va apposta sulle Caselle Brindisi, per vedere le carte
      if (ns && (process.env.SPOT || Math.random() < 0.3)) await sp.first().click(); else if (nn > 1 || (nn === 1 && !(await near.first().textContent()).includes('resta qui'))) await near.nth(nn - 1).click(); else await all.nth(Math.floor(Math.random() * n)).click();
      await sleep(1100); await snap('moving', tv, '08d-tv-movimento'); break; }
    if (await p.locator('.lead', { hasText: 'Chi vuoi spiare' }).count()) { await p.locator('.room-go .pick').first().click(); break; }
    if (await p.locator('.btn', { hasText: /Scegli sospettato/ }).count()) {
      const sus = p.locator('.picks').nth(0).locator('.pick:not(.known)'); const obj = p.locator('.picks').nth(1).locator('.pick:not(.known)');
      const ns = await sus.count(); const no = await obj.count();
      if (ns === 1 && no === 1 && process.env.ACCUSE) {
        await p.locator('.btn', { hasText: 'Accusa finale' }).click();
        await p.locator('.picks').nth(0).locator('.pick:not(.known)').first().click();
        await p.locator('.picks').nth(1).locator('.pick:not(.known)').first().click();
        await p.locator('.picks').nth(2).locator('.pick:not(.known)').first().click();
        await snap('accp', p, '15-telefono-accusa');
        await p.locator('.btn.danger', { hasText: 'Conferma' }).click(); await sleep(4200); await snap('acctv', tv, '16-tv-accusa');
        break;
      }
      await (ns ? sus.nth(Math.floor(Math.random() * ns)) : p.locator('.picks').nth(0).locator('.pick').first()).click();
      await (no ? obj.nth(Math.floor(Math.random() * no)) : p.locator('.picks').nth(1).locator('.pick').first()).click();
      await snap('hypp', p, '09b-telefono-ipotesi');
      await p.locator('.sticky .btn').first().click(); break;
    }
    if (await p.locator('.hand.pickable .card').count()) { await snap('showp', p, '10c-telefono-smentisci'); await p.locator('.hand.pickable .card').first().click(); break; }
    if (await p.locator('.btn', { hasText: 'Fine turno' }).count()) { await snap('wrapp', p, '10d-telefono-risultato'); await p.locator('.btn', { hasText: 'Fine turno' }).click(); break; }
    if (await p.locator('.btn.danger', { hasText: 'Invia' }).count()) {
      for (let k = 0; k < 3; k++) { const q = p.locator('.picks').nth(k).locator('.pick:not(.known)'); await ((await q.count()) ? q.first() : p.locator('.picks').nth(k).locator('.pick').first()).click(); }
      await snap('midp', p, '14b-telefono-mezzanotte');
      await p.locator('.btn.danger', { hasText: 'Invia' }).click(); break;
    }
  } catch (e) { /* la schermata è cambiata: riprovo al prossimo giro */ } }
}
phones.forEach((p) => p.setDefaultTimeout(8000));
await phones[1].locator('.nav button').nth(1).click(); await sleep(300); await phones[1].screenshot({ path: `${OUT}/17-telefono-taccuino.png` });
await phones[1].locator('.nav button').nth(2).click(); await sleep(300); await phones[1].screenshot({ path: `${OUT}/18-telefono-carte.png` });
if (await tv.locator('#end:not([hidden])').count()) { await sleep(9000); await tv.screenshot({ path: `${OUT}/19-tv-finale.png` }); await phones[0].locator('.nav button').nth(0).click(); await phones[0].screenshot({ path: `${OUT}/20-telefono-finale.png` }); }
else await tv.screenshot({ path: `${OUT}/19-tv-stato.png` });
console.log('turni giocati', turns, 'schermate', Object.keys(shot).join(','));
console.log(errors.length ? 'ERRORI:\n' + errors.join('\n') : 'nessun errore in console');
await browser.close();
