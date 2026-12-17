const fs = require('fs');
const path = require('path');
const PORT = process.env.CDP_PORT || 9333;
const VW = +(process.env.VW || 1440), VH = +(process.env.VH || 900), MOBILE = process.env.MOBILE === '1';
const STOPS = (process.env.STOPS || '0,1').split(',').map(Number);
const TAG = process.env.TAG || 'shot';
const URL = process.env.TARGET_URL || 'http://127.0.0.1:8123/index.html';
const OUT = path.join(process.cwd(), '.sfshots');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
(async () => {
    const list = await (await fetch('http://127.0.0.1:' + PORT + '/json')).json();
    const page = list.find(t => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    let id = 0; const pending = new Map(); const logs = [];
    ws.onmessage = ev => {
        const m = JSON.parse(ev.data);
        if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
        if (m.method === 'Runtime.consoleAPICalled') logs.push('[console.' + m.params.type + '] ' + m.params.args.map(a => a.value !== undefined ? a.value : (a.description || a.type)).join(' '));
        else if (m.method === 'Runtime.exceptionThrown') logs.push('[exception] ' + (m.params.exceptionDetails.exception ? m.params.exceptionDetails.exception.description : m.params.exceptionDetails.text));
        else if (m.method === 'Log.entryAdded') logs.push('[log.' + m.params.entry.level + '] ' + m.params.entry.text);
    };
    if (ws.readyState !== 1) await new Promise(r => { ws.onopen = r; });
    const send = (method, params) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
    const evaluate = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true }); if (r.result && r.result.exceptionDetails) return { error: r.result.exceptionDetails.text }; return r.result && r.result.result ? r.result.result.value : undefined; };
    const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 72 }); fs.writeFileSync(path.join(OUT, name), Buffer.from(r.result.data, 'base64')); };

    await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable'); await send('Network.enable');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 1, mobile: MOBILE });
    if (MOBILE) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (process.env.REDUCED === '1') await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await send('Page.navigate', { url: URL });
    for (let i = 0; i < 30; i++) {
        await sleep(600);
        const ok = await evaluate("!!document.getElementById('sfHeroPin') && ((!!(window.ScrollTrigger && ScrollTrigger.getAll().length)) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !!window.gsap))");
        if (ok === true) break;
    }
    await sleep(1600);
    await evaluate('window.gsap && gsap.ticker.lagSmoothing(0)');
    const info = await evaluate(`(() => {
        const hero = document.getElementById('hero');
        const st = window.ScrollTrigger ? ScrollTrigger.getAll().find(t => t.pin) : null;
        return { live: hero.classList.contains('is-live'), st: st ? { start: Math.round(st.start), end: Math.round(st.end), progress: st.progress } : null, docH: document.documentElement.scrollHeight };
    })()`);
    console.log('INFO', JSON.stringify(info));
    if (info && info.st) {
        for (const p of STOPS) {
            const y = info.st.start + (info.st.end - info.st.start) * p;
            await evaluate(`window.scrollTo({ top: ${Math.round(y)}, behavior: 'instant' })`);
            await sleep(2500);
            const nm = TAG + '_' + String(Math.round(p * 1000)).padStart(3, '0') + '.jpg';
            await shot(nm);
            const state = await evaluate(`(() => { const a = document.querySelector('.sf-rail__btn.is-active'); const hero = document.getElementById('hero'); return [ScrollTrigger.getAll().find(t => t.pin).progress.toFixed(3), hero.classList.contains('is-live')]; })()`);
            console.log('SHOT', nm, JSON.stringify(state));
        }
        await evaluate(`window.scrollTo({ top: ${Math.round(info.st.end + 500)}, behavior: 'instant' })`);
        await sleep(2600);
        await shot(TAG + '_after.jpg');
        console.log('AFTER', await evaluate(`JSON.stringify({ y: Math.round(scrollY), pinPos: getComputedStyle(document.getElementById('sfHeroPin')).position, rvIn: document.querySelectorAll('.rv.in').length, rv: document.querySelectorAll('.rv').length })`));
    } else {
        await shot(TAG + '_fallback.jpg');
        console.log('SHOT', TAG + '_fallback.jpg');
    }
    console.log('LOGS', logs.length ? '\n' + logs.join('\n') : '(none)');
    process.exit(0);
})();
