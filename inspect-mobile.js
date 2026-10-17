import { spawn } from 'child_process';

async function main() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9223;
  const chromeProcess = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--window-size=380,844',
    'about:blank',
  ]);

  // wait 1 sec for chrome to start
  await new Promise(r => setTimeout(r, 1200));

  try {
    // get list of pages
    const listRes = await fetch(`http://127.0.0.1:${port}/json/list`);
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
    await send('Emulation.setDeviceMetricsOverride', {
      width: 380,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });

    await send('Page.navigate', { url: 'http://localhost:5174/#/' });
    // wait for Supabase fetch to complete
    await new Promise(r => setTimeout(r, 3500));

    const evalRes = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const results = [];
          document.querySelectorAll('*').forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.right > 385 || rect.width > 385) {
              results.push({
                tag: el.tagName,
                id: el.id,
                className: el.className?.toString?.()?.slice(0, 80),
                width: Math.round(rect.width),
                right: Math.round(rect.right)
              });
            }
          });
          return {
            windowWidth: window.innerWidth,
            bodyScrollWidth: document.body.scrollWidth,
            docScrollWidth: document.documentElement.scrollWidth,
            overflowingCount: results.length,
            overflowingSample: results.slice(0, 10)
          };
        })()
      `,
      returnByValue: true,
    });

    console.log(JSON.stringify(evalRes.result.value, null, 2));

    // Also take a screenshot with mobile emulation enabled!
    const ss = await send('Page.captureScreenshot', { format: 'png' });
    const fs = await import('fs');
    fs.writeFileSync('C:\\Users\\Siddhant\\.gemini\\antigravity-ide\\brain\\562d186d-8024-45f6-845a-1caf4574c2bc\\homepage_mobile.png', Buffer.from(ss.data, 'base64'));
    console.log('Saved proper mobile screenshot with device metrics override!');

    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chromeProcess.kill();
  }
}

main();
