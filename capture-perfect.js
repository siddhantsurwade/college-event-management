import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const cdpPort = 9224;
  const chromeProcess = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${cdpPort}`,
    '--hide-scrollbars',
    'about:blank',
  ]);

  await new Promise((r) => setTimeout(r, 1500));

  try {
    const listRes = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
    const pages = await listRes.json();
    const wsUrl = pages[0].webSocketDebuggerUrl;

    const ws = new globalThis.WebSocket(wsUrl);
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

    await send('Page.enable');
    await send('Network.enable');

    const appUrl = 'http://localhost:5173/#/';
    const artifactDir = 'C:\\Users\\Siddhant\\.gemini\\antigravity-ide\\brain\\d574eb76-2a56-4a9b-a0b5-f126554041f4';
    if (!fs.existsSync(artifactDir)) {
      fs.mkdirSync(artifactDir, { recursive: true });
    }

    // 1. Mobile Capture (iPhone 14 / modern standard 390x844)
    console.log('Configuring mobile emulation (390 x 844)...');
    await send('Network.setUserAgentOverride', {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
    });
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
      fitWindow: false,
    });

    await send('Page.navigate', { url: appUrl });
    // wait for Supabase live data to load and render
    await new Promise((r) => setTimeout(r, 3500));

    const mobileMetrics = await send('Runtime.evaluate', {
      expression: `JSON.stringify({
        innerWidth: window.innerWidth,
        scrollWidth: document.body.scrollWidth,
        docScrollWidth: document.documentElement.scrollWidth,
        cards: document.querySelectorAll('article').length,
        hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth
      })`,
      returnByValue: true,
    });
    console.log('Mobile Page Metrics (390px):', mobileMetrics.result.value);

    const mobileShot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
    });
    const mobileBuffer = Buffer.from(mobileShot.data, 'base64');
    fs.writeFileSync(path.join(artifactDir, 'homepage_mobile.png'), mobileBuffer);
    fs.writeFileSync('c:\\Users\\Siddhant\\college-events\\homepage_mobile.png', mobileBuffer);
    console.log('Saved homepage_mobile.png to artifact dir & project root');

    // 1b. Mobile Viewport 375px (iPhone SE / smaller mobile)
    console.log('Testing mobile 375px viewport...');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 667,
      deviceScaleFactor: 2,
      mobile: true,
      fitWindow: false,
    });
    await new Promise((r) => setTimeout(r, 1000));
    const mobile375Metrics = await send('Runtime.evaluate', {
      expression: `JSON.stringify({
        innerWidth: window.innerWidth,
        scrollWidth: document.body.scrollWidth,
        docScrollWidth: document.documentElement.scrollWidth,
        cards: document.querySelectorAll('article').length,
        hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth
      })`,
      returnByValue: true,
    });
    console.log('Mobile Page Metrics (375px):', mobile375Metrics.result.value);

    // 2. Desktop Capture (1280 x 800)
    console.log('Configuring desktop emulation (1280 x 800)...');
    await send('Network.setUserAgentOverride', {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    });
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
      fitWindow: false,
    });

    await send('Page.navigate', { url: appUrl });
    await new Promise((r) => setTimeout(r, 3500));

    const desktopMetrics = await send('Runtime.evaluate', {
      expression: `JSON.stringify({
        innerWidth: window.innerWidth,
        scrollWidth: document.body.scrollWidth,
        cards: document.querySelectorAll('article').length,
        hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth
      })`,
      returnByValue: true,
    });
    console.log('Desktop Page Metrics (1280px):', desktopMetrics.result.value);

    // 3. Test Interactive Search, Category Filters, and Event Details Link
    console.log('Verifying interactive features in live DOM...');

    // A. Filter by Category 'Workshops'
    const _filterWorkshops = await send('Runtime.evaluate', {
      expression: `(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const workshopBtn = buttons.find(b => b.textContent.trim() === 'Workshops');
        if (workshopBtn) {
          workshopBtn.click();
          return true;
        }
        return false;
      })()`,
      returnByValue: true,
    });
    await new Promise((r) => setTimeout(r, 800));

    const workshopCount = await send('Runtime.evaluate', {
      expression: `document.querySelectorAll('article').length`,
      returnByValue: true,
    });
    console.log('Category "Workshops" filter active. Cards count:', workshopCount.result.value);

    // B. Search keyword
    const _searchResult = await send('Runtime.evaluate', {
      expression: `(() => {
        const input = document.querySelector('input[type="text"]');
        if (input) {
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          nativeInputValueSetter.call(input, 'Python');
          input.dispatchEvent(new Event('input', { bubbles: true }));
          return true;
        }
        return false;
      })()`,
      returnByValue: true,
    });
    await new Promise((r) => setTimeout(r, 800));

    const pythonCount = await send('Runtime.evaluate', {
      expression: `(() => {
        const articles = document.querySelectorAll('article');
        return {
          count: articles.length,
          title: articles[0]?.querySelector('h3')?.textContent
        };
      })()`,
      returnByValue: true,
    });
    console.log('Search "Python" active:', pythonCount.result.value);

    // C. Reset filters
    await send('Runtime.evaluate', {
      expression: `(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const clearBtn = buttons.find(b => b.textContent.includes('Clear all filters') || b.textContent.trim() === 'All');
        if (clearBtn) clearBtn.click();
        const input = document.querySelector('input[type="text"]');
        if (input) {
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          nativeInputValueSetter.call(input, '');
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      })()`,
    });
    await new Promise((r) => setTimeout(r, 1000));

    const desktopShot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
    });
    const desktopBuffer = Buffer.from(desktopShot.data, 'base64');
    fs.writeFileSync(path.join(artifactDir, 'homepage_desktop.png'), desktopBuffer);
    fs.writeFileSync('c:\\Users\\Siddhant\\college-events\\homepage_desktop.png', desktopBuffer);
    console.log('Saved homepage_desktop.png to artifact dir & project root');

    // D. Test clicking View Details on the first card
    const _clickCard = await send('Runtime.evaluate', {
      expression: `(() => {
        const firstCard = document.querySelector('article');
        if (firstCard) {
          firstCard.click();
          return window.location.hash;
        }
        return null;
      })()`,
      returnByValue: true,
    });
    await new Promise((r) => setTimeout(r, 1000));
    const postClickHash = await send('Runtime.evaluate', {
      expression: `window.location.hash`,
      returnByValue: true,
    });
    console.log('Clicked first event card. Resulting route hash:', postClickHash.result.value);

    ws.close();
  } catch (e) {
    console.error('Error during capture:', e);
  } finally {
    chromeProcess.kill();
    process.exit(0);
  }
}

capture();
