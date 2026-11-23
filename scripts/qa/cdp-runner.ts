import { spawn, ChildProcess } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

export interface ViewportConfig {
  width: number;
  height: number;
  deviceScaleFactor: number;
  mobile: boolean;
  name: string;
}

export const VIEWPORTS: Record<string, ViewportConfig> = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false, name: 'Desktop (1440x900)' },
  tablet: { width: 768, height: 1024, deviceScaleFactor: 2, mobile: true, name: 'Tablet iPad (768x1024)' },
  mobile: { width: 390, height: 844, deviceScaleFactor: 3, mobile: true, name: 'Mobile iPhone 14 (390x844)' },
  mobileSmall: { width: 360, height: 740, deviceScaleFactor: 2, mobile: true, name: 'Mobile Compact (360x740)' },
  mobileNarrow: { width: 320, height: 568, deviceScaleFactor: 2, mobile: true, name: 'Mobile Narrow SE (320x568)' }
};

export interface ConsoleMessage {
  type: string;
  text: string;
  timestamp: number;
}

export interface NetworkFailure {
  url: string;
  errorText: string;
  type: string;
}

export class HeadlessBrowser {
  private proc: ChildProcess | null = null;
  private cdpPort: number;
  private tmpDir: string;
  private ws: WebSocket | null = null;
  private reqId: number = 1;
  private callbacks = new Map<number, { resolve: (val: any) => void; reject: (err: any) => void }>();
  public consoleMessages: ConsoleMessage[] = [];
  public networkFailures: NetworkFailure[] = [];

  constructor(cdpPort: number = 9380 + Math.floor(Math.random() * 100)) {
    this.cdpPort = cdpPort;
    this.tmpDir = `/tmp/mte-qa-chrome-${cdpPort}-${Date.now()}`;
  }

  async launch(): Promise<void> {
    fs.mkdirSync(this.tmpDir, { recursive: true });
    const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

    this.proc = spawn(chromePath, [
      '--headless=new',
      `--remote-debugging-port=${this.cdpPort}`,
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--mute-audio',
      `--user-data-dir=${this.tmpDir}`
    ]);

    await new Promise<void>((resolve, reject) => {
      const startTime = Date.now();
      const checkCdp = () => {
        if (Date.now() - startTime > 15000) {
          return reject(new Error(`Timeout waiting for Chrome CDP on port ${this.cdpPort}`));
        }
        const req = http.get(`http://127.0.0.1:${this.cdpPort}/json/version`, (res) => {
          if (res.statusCode === 200) {
            resolve();
          } else {
            setTimeout(checkCdp, 200);
          }
        });
        req.on('error', () => {
          setTimeout(checkCdp, 200);
        });
        req.end();
      };
      setTimeout(checkCdp, 200);

      this.proc?.on('error', (err) => {
        reject(err);
      });
    });

    // Create target
    const target = await new Promise<any>((resolve, reject) => {
      const req = http.request(
        { host: '127.0.0.1', port: this.cdpPort, method: 'PUT', path: '/json/new?about:blank' },
        (res) => {
          let data = '';
          res.on('data', (c) => (data += c));
          res.on('end', () => resolve(JSON.parse(data)));
        }
      );
      req.on('error', reject);
      req.end();
    });

    this.ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => (this.ws!.onopen = r));

    this.ws.onmessage = (e) => {
      const msg = JSON.parse(e.data as string);
      if (msg.id && this.callbacks.has(msg.id)) {
        const cb = this.callbacks.get(msg.id)!;
        this.callbacks.delete(msg.id);
        if (msg.error) cb.reject(new Error(msg.error.message));
        else cb.resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled') {
        const text = (msg.params.args || []).map((a: any) => a.value ?? a.description ?? '').join(' ');
        this.consoleMessages.push({
          type: msg.params.type,
          text,
          timestamp: Date.now()
        });
      } else if (msg.method === 'Network.loadingFailed') {
        this.networkFailures.push({
          url: msg.params.requestId,
          errorText: msg.params.errorText,
          type: msg.params.type
        });
      }
    };

    await this.send('Page.enable');
    await this.send('DOM.enable');
    await this.send('Runtime.enable');
    await this.send('Network.enable');
    await this.send('Performance.enable');
  }

  send(method: string, params: Record<string, any> = {}): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.ws) return reject(new Error('WebSocket not connected'));
      const id = this.reqId++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async setViewport(vp: ViewportConfig): Promise<void> {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.deviceScaleFactor,
      mobile: vp.mobile
    });
    if (vp.mobile) {
      await this.send('Emulation.setTouchEmulationEnabled', {
        enabled: true,
        maxTouchPoints: 5
      });
    } else {
      await this.send('Emulation.setTouchEmulationEnabled', {
        enabled: false
      });
    }
  }

  async goto(url: string, waitMs: number = 1500): Promise<void> {
    await this.send('Page.navigate', { url });
    await new Promise((r) => setTimeout(r, waitMs));
  }

  async evaluate(expression: string): Promise<any> {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    return res?.result?.value;
  }

  async captureScreenshot(savePath: string, clip?: { x: number; y: number; width: number; height: number }): Promise<Buffer> {
    const params: any = { format: 'png' };
    if (clip) {
      params.clip = { ...clip, scale: 1 };
    }
    const res = await this.send('Page.captureScreenshot', params);
    const buf = Buffer.from(res.data, 'base64');
    const dir = path.dirname(savePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(savePath, buf);
    return buf;
  }

  async click(selector: string): Promise<boolean> {
    const coords = await this.evaluate(`
      (() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return null;
        el.scrollIntoView({ block: 'center', inline: 'center' });
        const rect = el.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      })()
    `);
    if (!coords) return false;

    await this.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: coords.x,
      y: coords.y,
      button: 'left',
      clickCount: 1
    });
    await new Promise((r) => setTimeout(r, 60));
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: coords.x,
      y: coords.y,
      button: 'left',
      clickCount: 1
    });
    return true;
  }

  async type(selector: string, text: string): Promise<boolean> {
    const success = await this.evaluate(`
      (() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return false;
        el.focus();
        return true;
      })()
    `);
    if (!success) return false;

    for (const char of text) {
      await this.send('Input.dispatchKeyEvent', {
        type: 'keyDown',
        text: char,
        unmodifiedText: char
      });
      await this.send('Input.dispatchKeyEvent', {
        type: 'keyUp',
        text: char,
        unmodifiedText: char
      });
      await new Promise((r) => setTimeout(r, 20));
    }
    return true;
  }

  async pressKey(key: string, code?: string): Promise<void> {
    await this.send('Input.dispatchKeyEvent', {
      type: 'rawKeyDown',
      key,
      code: code || key
    });
    await new Promise((r) => setTimeout(r, 50));
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key,
      code: code || key
    });
  }

  async close(): Promise<void> {
    try {
      if (this.ws) this.ws.close();
    } catch {}
    try {
      if (this.proc) this.proc.kill();
    } catch {}
    try {
      if (fs.existsSync(this.tmpDir)) {
        fs.rmSync(this.tmpDir, { recursive: true, force: true });
      }
    } catch {}
  }
}
