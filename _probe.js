const PORT = 9333;
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
(async () => {
    const list = await (await fetch('http://127.0.0.1:' + PORT + '/json')).json();
    const page = list.find(t => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    let id = 0; const pending = new Map();
    ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
    if (ws.readyState !== 1) await new Promise(r => { ws.onopen = r; });
    const send = (method, params) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
    const ev = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true }); if (r.result && r.result.exceptionDetails) return { error: r.result.exceptionDetails.text }; return r.result && r.result.result ? r.result.result.value : undefined; };
    await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    for (let round = 0; round < 3; round++) {
        await send('Page.navigate', { url: 'http://127.0.0.1:8123/index.html' });
        for (let i = 0; i < 30; i++) { await sleep(600); if (await ev("!!(window.ScrollTrigger && ScrollTrigger.getAll().length && document.getElementById('hero').classList.contains('is-live'))")) break; }
        await sleep(1200);
        await ev('window.gsap && gsap.ticker.lagSmoothing(0)');
        await ev("window.scrollTo({ top: 1600, behavior: 'instant' })"); await sleep(1500);
        await ev("ScrollTrigger.refresh()"); await sleep(1000);
        console.log('round', round, await ev("JSON.stringify({y:Math.round(scrollY),start:Math.round(ScrollTrigger.getAll()[0].start),end:Math.round(ScrollTrigger.getAll()[0].end)})"));
        // second refresh in a row at same scroll
        await ev("ScrollTrigger.refresh()"); await sleep(1000);
        console.log('round', round, 'again', await ev("JSON.stringify({y:Math.round(scrollY),start:Math.round(ScrollTrigger.getAll()[0].start),end:Math.round(ScrollTrigger.getAll()[0].end)})"));
    }
    process.exit(0);
})();
