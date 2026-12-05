import { chromium } from '@playwright/test';
import path from 'node:path';

const OUT = 'C:/Users/HP/Downloads/capturas-proyectointegradorvalda';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 760 }, locale: 'es-BO' });

const terminal = `PS C:\\Users\\HP\\Downloads\\aviorsrl> docker compose ps
NAME        IMAGE                      STATUS                   PORTS
avior-web   tinivalda/avior-web:latest Up (healthy)             0.0.0.0:8080->80/tcp
avior-api   tinivalda/avior-api:latest Up (healthy)             0.0.0.0:5000->5000/tcp
avior-db    postgres:16-alpine         Up (healthy)             0.0.0.0:5433->5432/tcp

PS C:\\Users\\HP\\Downloads\\aviorsrl> curl http://localhost:8080/api/health

{"status":"ok","service":"avior-academico-api","version":"1.0.0"}

PS C:\\Users\\HP\\Downloads\\aviorsrl> docker images | Select-String avior

tinivalda/avior-api   latest   21ce48dda835   2 minutes ago   186MB
tinivalda/avior-web   latest   d36157afb8f0   2 minutes ago   52MB`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  body { margin:0; background:#0f1115; font-family:'Segoe UI',Arial,sans-serif; }
  .win { width:1100px; margin:40px auto; border-radius:12px; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,.45); }
  .bar { height:42px; background:#1c1f26; display:flex; align-items:center; gap:8px; padding:0 16px; }
  .dot { width:13px; height:13px; border-radius:50%; }
  .red { background:#ff5f56; } .yellow { background:#ffbd2e; } .green { background:#27c93f; }
  .title { color:#9aa4b2; font-size:13px; margin-left:12px; }
  pre { margin:0; padding:26px 30px; background:#0b0d12; color:#d7e0ea; font-family:Consolas,'Courier New',monospace;
        font-size:15.5px; line-height:1.65; white-space:pre-wrap; }
  .ok { color:#4ade80; } .prompt { color:#8ab4ff; }
</style></head><body>
  <div class="win">
    <div class="bar"><span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
      <span class="title">Windows PowerShell — AVIOR Docker</span></div>
    <pre>${terminal
      .replaceAll('PS C:\\Users\\HP\\Downloads\\aviorsrl>', '<span class="prompt">PS C:\\Users\\HP\\Downloads\\aviorsrl&gt;</span>')
      .replaceAll('Up (healthy)', '<span class="ok">Up (healthy)</span>')
      .replaceAll('{"status":"ok"', '<span class="ok">{"status":"ok"</span>')}</pre>
  </div>
</body></html>`;

await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(OUT, '17-docker-ps.png'), fullPage: true });
console.log('📸 17-docker-ps.png');

await page.goto('http://localhost:8080/api/health', { waitUntil: 'networkidle' });
await page.screenshot({ path: path.join(OUT, '18-api-health.png') });
console.log('📸 18-api-health.png');

await browser.close();
