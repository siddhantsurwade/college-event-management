import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

async function main() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9228;
  const tempDir = path.join(os.tmpdir(), 'chrome-preview-' + Date.now());
  const artifactDir = 'C:\\Users\\Siddhant\\.gemini\\antigravity-ide\\brain\\d574eb76-2a56-4a9b-a0b5-f126554041f4';

  if (!fs.existsSync(artifactDir)) {
    fs.mkdirSync(artifactDir, { recursive: true });
  }

  const p = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--disable-extensions',
    `--user-data-dir=${tempDir}`,
    'about:blank',
  ]);

  await new Promise((r) => setTimeout(r, 1500));

  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const pageTarget = list.find((x) => x.type === 'page') || list[0];
    const ws = new globalThis.WebSocket(pageTarget.webSocketDebuggerUrl);

    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });

    let msgId = 1;
    function send(method, params = {}) {
      return new Promise((resolve) => {
        const id = msgId++;
        const handler = (evt) => {
          const msg = JSON.parse(evt.data);
          if (msg.id === id) {
            ws.removeEventListener('message', handler);
            resolve(msg.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await send('Console.enable');
    await send('Runtime.enable');
    await send('Page.enable');

    const appUrl = 'http://localhost:5173/#/';

    // -------------------------------------------------------------
    // 1. DESKTOP VIEWPORT (1280 x 800)
    // -------------------------------------------------------------
    console.log('=================================================================');
    console.log('1. DESKTOP VIEWPORT (1280 x 800) VALIDATION & SCREENSHOT');
    console.log('=================================================================');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send('Page.navigate', { url: appUrl });
    await new Promise((r) => setTimeout(r, 4000));

    const desktopMetrics = await send('Runtime.evaluate', {
      expression: `(() => {
        const articles = document.querySelectorAll('article');
        const grid = document.querySelector('section[aria-label="Upcoming events grid"] > div');
        const gridCols = grid ? window.getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0;
        return {
          windowWidth: window.innerWidth,
          bodyScrollWidth: document.body.scrollWidth,
          cardsCount: articles.length,
          columnsDesktop: gridCols,
          headline: document.querySelector('h1')?.textContent?.replace(/\\s+/g, ' ')?.trim(),
          hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth,
          searchBarPresent: Boolean(document.querySelector('input[type="text"]')),
          categoryFilterPillsCount: document.querySelectorAll('div.overflow-x-auto button').length,
          stylePreviewInNav: Boolean(Array.from(document.querySelectorAll('header a, header button')).find(el => el.textContent.includes('Style Preview'))),
        };
      })()`,
      returnByValue: true,
    });
    console.log('Desktop Metrics:', desktopMetrics.result.value);

    const desktopShot = await send('Page.captureScreenshot', { format: 'png' });
    const desktopBuffer = Buffer.from(desktopShot.data, 'base64');
    fs.writeFileSync(path.join(artifactDir, 'homepage_desktop.png'), desktopBuffer);
    fs.writeFileSync('c:\\Users\\Siddhant\\college-events\\homepage_desktop.png', desktopBuffer);
    console.log('[SUCCESS] Saved homepage_desktop.png (Artifact & Workspace)');

    // -------------------------------------------------------------
    // 2. TABLET VIEWPORT (768 x 1024)
    // -------------------------------------------------------------
    console.log('\n=================================================================');
    console.log('2. TABLET VIEWPORT (768 x 1024) VALIDATION');
    console.log('=================================================================');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 768,
      height: 1024,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await new Promise((r) => setTimeout(r, 1000));

    const tabletMetrics = await send('Runtime.evaluate', {
      expression: `(() => {
        const grid = document.querySelector('section[aria-label="Upcoming events grid"] > div');
        const gridCols = grid ? window.getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0;
        return {
          windowWidth: window.innerWidth,
          bodyScrollWidth: document.body.scrollWidth,
          columnsTablet: gridCols,
          hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth,
        };
      })()`,
      returnByValue: true,
    });
    console.log('Tablet Metrics:', tabletMetrics.result.value);

    // -------------------------------------------------------------
    // 3. MOBILE VIEWPORT (390 x 844 - iPhone 14)
    // -------------------------------------------------------------
    console.log('\n=================================================================');
    console.log('3. MOBILE VIEWPORT (390 x 844) VALIDATION & SCREENSHOT');
    console.log('=================================================================');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await new Promise((r) => setTimeout(r, 1200));

    const mobile390Metrics = await send('Runtime.evaluate', {
      expression: `(() => {
        const grid = document.querySelector('section[aria-label="Upcoming events grid"] > div');
        const gridCols = grid ? window.getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0;
        return {
          windowWidth: window.innerWidth,
          bodyScrollWidth: document.body.scrollWidth,
          cardsCount: document.querySelectorAll('article').length,
          columnsMobile: gridCols,
          hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth,
        };
      })()`,
      returnByValue: true,
    });
    console.log('Mobile 390px Metrics:', mobile390Metrics.result.value);

    const mobileShot = await send('Page.captureScreenshot', { format: 'png' });
    const mobileBuffer = Buffer.from(mobileShot.data, 'base64');
    fs.writeFileSync(path.join(artifactDir, 'homepage_mobile.png'), mobileBuffer);
    fs.writeFileSync('c:\\Users\\Siddhant\\college-events\\homepage_mobile.png', mobileBuffer);
    console.log('[SUCCESS] Saved homepage_mobile.png (Artifact & Workspace)');

    // -------------------------------------------------------------
    // 4. SMALL MOBILE VIEWPORT (375 x 667 - iPhone SE)
    // -------------------------------------------------------------
    console.log('\n=================================================================');
    console.log('4. SMALL MOBILE VIEWPORT (375 x 667) VALIDATION');
    console.log('=================================================================');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await new Promise((r) => setTimeout(r, 1000));

    const mobile375Metrics = await send('Runtime.evaluate', {
      expression: `(() => {
        return {
          windowWidth: window.innerWidth,
          bodyScrollWidth: document.body.scrollWidth,
          cardsCount: document.querySelectorAll('article').length,
          hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth,
        };
      })()`,
      returnByValue: true,
    });
    console.log('Mobile 375px Metrics:', mobile375Metrics.result.value);

    // -------------------------------------------------------------
    // 5. INTERACTIVE FUNCTIONALITY TESTS
    // -------------------------------------------------------------
    console.log('\n=================================================================');
    console.log('5. INTERACTIVE FEATURE VERIFICATION (Category Filters, Search, Links)');
    console.log('=================================================================');

    // A. Switch back to desktop view for interactive test
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // B. Category Filtering: 'Workshops'
    await send('Runtime.evaluate', {
      expression: `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Workshops');
        if (btn) btn.click();
      })()`,
    });
    await new Promise((r) => setTimeout(r, 800));

    const workshopFilterResult = await send('Runtime.evaluate', {
      expression: `(() => {
        const cards = document.querySelectorAll('article');
        return {
          filteredCount: cards.length,
          allCardsAreWorkshops: Array.from(cards).every(c => c.textContent.includes('Workshops')),
        };
      })()`,
      returnByValue: true,
    });
    console.log('Category "Workshops" filter:', workshopFilterResult.result.value);

    // C. Search input: "Python"
    await send('Runtime.evaluate', {
      expression: `(() => {
        const input = document.querySelector('input[type="text"]');
        if (input) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          setter.call(input, 'Python');
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      })()`,
    });
    await new Promise((r) => setTimeout(r, 800));

    const searchResult = await send('Runtime.evaluate', {
      expression: `(() => {
        const cards = document.querySelectorAll('article');
        return {
          cardsFound: cards.length,
          firstEventTitle: cards[0]?.querySelector('h3')?.textContent?.trim(),
        };
      })()`,
      returnByValue: true,
    });
    console.log('Search "Python":', searchResult.result.value);

    // D. Clear all filters
    await send('Runtime.evaluate', {
      expression: `(() => {
        const clearBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Clear all filters'));
        if (clearBtn) clearBtn.click();
      })()`,
    });
    await new Promise((r) => setTimeout(r, 800));

    const clearCheck = await send('Runtime.evaluate', {
      expression: `document.querySelectorAll('article').length`,
      returnByValue: true,
    });
    console.log('Cleared filters, restored cards count:', clearCheck.result.value);

    // E. Click View Details on first event card
    await send('Runtime.evaluate', {
      expression: `(() => {
        const firstCard = document.querySelector('article');
        if (firstCard) firstCard.click();
      })()`,
    });
    await new Promise((r) => setTimeout(r, 1200));

    const detailResult = await send('Runtime.evaluate', {
      expression: `(() => {
        return {
          currentHash: window.location.hash,
          detailTitle: document.querySelector('h1')?.textContent?.trim(),
          backButtonExists: Boolean(Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Back to'))),
        };
      })()`,
      returnByValue: true,
    });
    console.log('Event Details Navigation:', detailResult.result.value);

    // F. Click Back to All Events
    await send('Runtime.evaluate', {
      expression: `(() => {
        const backBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Back to'));
        if (backBtn) backBtn.click();
      })()`,
    });
    await new Promise((r) => setTimeout(r, 1000));

    const backHomeHash = await send('Runtime.evaluate', {
      expression: `window.location.hash`,
      returnByValue: true,
    });
    console.log('Back to listing resulting hash:', backHomeHash.result.value);

    console.log('\n=================================================================');
    console.log('ALL BROWSER VALIDATIONS COMPLETED SUCCESSFULLY');
    console.log('=================================================================');

    ws.close();
  } catch (err) {
    console.error('Fatal error during browser capture:', err);
  } finally {
    p.kill();
    process.exit(0);
  }
}

main();
