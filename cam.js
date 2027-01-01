/* 명함 연속 촬영 (2027-01-01 대표 지시)
   포털은 구글 보안 정책으로 화면 안에 카메라를 못 띄움 → 앱이 카메라를 띄우고, 찍은 사진은 바로 포털에만 넘김.
   사진은 이 앱이나 휴대폰 사진첩에 남기지 않음. 등록된 직원으로 확인된 포털 화면의 요청만 받음 */
(function () {
  var FROM = /^https:\/\/[\w-]+-script\.googleusercontent\.com$/, CAN = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  var to = null, org = '', box = null, vid, st = null, shots = [], n = 0, back = false, busy = false, pushed = false, lamp = false, rd = 0, caps = {}, zm = 2, dz = 1, foc = 0, zv = 0, wide = true, full = false, soft = 0;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function send(m) { m.by = 'cam'; try { to.postMessage(m, org); } catch (e) { } }
  function q(s) { return box.querySelector(s); }
  addEventListener('message', function (e) {
    var d = e.data; if (!d || d.by !== 'need' || !FROM.test(e.origin) || !window.OK) return;
    if (d.what === 'cam?') { try { e.source.postMessage({ by: 'cam', t: CAN ? 'can' : 'no' }, e.origin); } catch (x) { } }
    else if (d.what === 'cam' && CAN) { to = e.source; org = e.origin; open(); }
    else if (d.what === 'camst' && box && e.source === to) { rd = +d.n || 0; paint(); }
  });
  function front() { return shots.filter(function (s) { return !s.back; }).length; }
  var CSS = '.cm{position:fixed;inset:0;z-index:20;background:#000;color:#fff;display:flex;flex-direction:column;user-select:none;-webkit-user-select:none;touch-action:manipulation}' +
    '.cm button{font:inherit;color:#fff;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.cm button:focus-visible{outline:3px solid #7FB6E3;outline-offset:2px}' +
    '.cm-top{display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top)) 8px 6px;min-height:56px}.cm-top b{flex:1;font-size:17px;text-align:center}.cm-top button{min-width:64px;min-height:44px;font-size:15px}.cm-top .lp[hidden]{display:block!important;visibility:hidden}' +
    '.cm-v{position:relative;flex:1;min-height:0;overflow:hidden;background:#111}.cm-v video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:center}.cm-z{position:absolute;right:12px;top:12px;display:flex;background:rgba(0,0,0,.55);border-radius:22px;padding:2px}.cm-z button{min-width:44px;height:40px;border-radius:20px;font-size:14px}.cm-z button[aria-pressed=true]{background:#fff;color:#171C24;font-weight:700}.cm-o{position:absolute;left:12px;top:12px;min-height:44px;padding:0 14px!important;border-radius:22px;background:rgba(0,0,0,.55)!important;font-size:14px!important}.cm-p{position:absolute;width:72px;height:72px;margin:-36px 0 0 -36px;border:2px solid #FFD54A;border-radius:10px;pointer-events:none;animation:cmp 1.1s ease-out forwards}@keyframes cmp{0%{transform:scale(1.4);opacity:0}25%{transform:none;opacity:1}75%{opacity:1}100%{opacity:0}}.cm-i{font-size:12px;color:rgba(255,255,255,.65);padding:0 4px}' +
    '.cm-g{position:absolute;left:50%;top:50%;width:min(90%,620px);aspect-ratio:9/5;max-height:84%;transform:translate(-50%,-50%);pointer-events:none;border:2px solid rgba(255,255,255,.95);border-radius:12px;box-shadow:0 0 0 2000px rgba(0,0,0,.34)}' +
    '.cm-h{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:14px;padding:0 16px;text-shadow:0 1px 3px #000}.cm-f{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.cm-f.on{animation:cmf .22s ease-out}@keyframes cmf{0%{opacity:.85}100%{opacity:0}}' +
    '.cm-s{display:flex;gap:8px;overflow-x:auto;padding:10px 12px;min-height:76px;align-items:center}.cm-s>div{position:relative;flex:none}.cm-s img{display:block;width:86px;height:54px;object-fit:cover;border-radius:6px;border:1px solid rgba(255,255,255,.4)}' +
    '.cm-s i{position:absolute;left:4px;bottom:4px;font:600 11px/16px inherit;font-style:normal;font-size:11px;background:#0068B7;padding:0 5px;border-radius:4px}.cm-s button{position:absolute;right:-6px;top:-8px;width:34px;height:34px;display:grid;place-items:center}.cm-s button span{width:20px;height:20px;border-radius:50%;background:#171C24;border:1px solid #fff;font-size:13px;line-height:17px;text-align:center}' +
    '.cm-b{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:6px 14px calc(18px + env(safe-area-inset-bottom))}.cm-b .sh{width:74px;height:74px;border-radius:50%;border:4px solid #fff;padding:5px}.cm-b .sh span{display:block;width:100%;height:100%;border-radius:50%;background:#fff;transition:transform .1s}.cm-b .sh:active span{transform:scale(.88)}.cm-b .sh:disabled{opacity:.5}' +
    '.cm-b .bk{justify-self:start;min-height:48px;padding:0 14px;border:1px solid rgba(255,255,255,.6);border-radius:10px;font-size:15px}.cm-b .bk[aria-pressed=true]{background:#fff;color:#171C24}.cm-b .bk:disabled{opacity:.35}.cm-b .ok{justify-self:end;min-height:48px;padding:0 16px;border-radius:10px;background:#0068B7;font-size:16px;font-weight:700}.cm-b .ok:disabled{opacity:.35}' +
    '.cm-e{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;background:#111}.cm-e button{min-height:48px;padding:0 20px;border-radius:10px;background:#0068B7;font-weight:600}' +
    '@media(orientation:landscape) and (max-height:600px){.cm{display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr) 168px}.cm-v{grid-column:1;grid-row:1/4}.cm-g{width:auto;height:82%;max-width:94%}.cm-top{grid-column:2;grid-row:1;flex-wrap:wrap;padding:6px;gap:0}.cm-top b{order:-1;flex:1 0 100%;font-size:15px}.cm-top button{flex:1;min-width:0}.cm-s{grid-column:2;grid-row:2;flex-wrap:wrap;align-content:flex-start;justify-content:center;overflow:hidden auto;padding:10px 8px;min-height:0}.cm-s img{width:66px;height:42px}.cm-b{grid-column:2;grid-row:3;grid-template-columns:1fr 1fr;padding:6px 8px calc(10px + env(safe-area-inset-bottom))}.cm-b .sh{grid-column:1/-1;grid-row:1;justify-self:center;width:66px;height:66px}.cm-b .bk,.cm-b .ok{justify-self:stretch;padding:0 4px;font-size:15px}}@media(prefers-reduced-motion:reduce){.cm-f.on{animation:none}}';
  function open() {
    if (box) return;
    if (!document.getElementById('cmcss')) { var s = document.createElement('style'); s.id = 'cmcss'; s.textContent = CSS; document.head.appendChild(s); }
    shots = []; n = 0; back = false; busy = false; rd = 0; soft = 0;
    box = document.createElement('div'); box.className = 'cm'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '명함 연속 촬영');
    box.innerHTML = '<div class="cm-top"><button class="x">닫기</button><b aria-live="polite">명함을 찍어 주세요</b><button class="lp" hidden aria-pressed="false">조명</button></div>' +
      '<div class="cm-v"><video playsinline muted autoplay></video><div class="cm-g"></div><div class="cm-z" role="group" aria-label="확대"><button data-z="1">1배</button><button data-z="2">2배</button><button data-z="3">3배</button></div><button class="cm-o"></button><p class="cm-h"></p><div class="cm-f"></div></div>' +
      '<div class="cm-s"><span class="cm-i"></span></div>' +
      '<div class="cm-b"><button class="bk" aria-pressed="false" disabled>뒷면</button><button class="sh" aria-label="찍기" disabled><span></span></button><button class="ok" disabled>다 찍음</button></div>';
    document.body.appendChild(box); vid = q('video');
    q('.x').onclick = function () { finish('close'); }; q('.ok').onclick = function () { finish('done'); }; q('.sh').onclick = shoot;
    q('.bk').onclick = function () { back = !back; paint(); }; q('.lp').onclick = function () { lamp = !lamp; light(); };
    wide = ls('by.cam.wide') !== '0'; q('.cm-o').onclick = function () { wide = !wide; ls('by.cam.wide', wide ? '1' : '0'); turn(); }; turn();
    zm = +ls('by.cam.zoom') || 2; q('.cm-z').onclick = function (e) { var z = e.target.dataset.z; if (z) { zm = +z; ls('by.cam.zoom', z); zoom(); } }; vid.onresize = info; vid.onclick = function (e) { focus(e.clientX, e.clientY); };
    try { history.pushState({ cam: 1 }, ''); pushed = true; } catch (e) { }
    paint(); start(); q('.sh').focus();
  }
  function paint() {
    var f = front(), last = shots[shots.length - 1];
    q('.cm-top b').textContent = f ? f + '장 찍음' + (rd ? ' · ' + Math.min(rd, f) + '장 읽음' : '') : '명함을 찍어 주세요';
    q('.bk').disabled = !last || last.back; if (q('.bk').disabled) back = false; q('.bk').setAttribute('aria-pressed', back);
    q('.ok').disabled = !f; q('.cm-h').textContent = back ? '방금 찍은 명함을 뒤집어 뒷면을 찍어 주세요' : f ? soft ? '방금 사진이 흐릴 수 있습니다. 조금 떨어져서 다시 찍어 보세요' : '다음 명함을 올리고 계속 찍으세요' : '한 뼘쯤 떨어져 테두리에 맞추세요. 흐리면 명함을 톡 누르세요';
  }
  function start() {
    lamp = false; var b = box;
    pick().then(function (s) {
      if (box !== b) return s.getTracks().forEach(function (t) { t.stop(); });
      stop(); st = s; vid.srcObject = s; caps = capsOf(s); zv = 0;
      q('.lp').hidden = !caps.torch; var e = q('.cm-e'); if (e) e.remove();
      return vid.play().catch(function () { }).then(function () { if (box !== b) return; zoom(); auto(); q('.sh').disabled = false; });
    }).catch(function (e) {
      if (box !== b) return; console.warn('cam', e);
      if (!shots.length) { finish('no'); return; }          // 포털이 휴대폰 기본 카메라로 찍는 화면을 대신 띄움
      if (!q('.cm-e')) { var d = document.createElement('div'); d.className = 'cm-e'; d.innerHTML = '<p>카메라를 다시 켜지 못했습니다. 찍은 명함은 그대로 있습니다.</p><button>다시 켜기</button>'; d.querySelector('button').onclick = start; q('.cm-v').appendChild(d); }
    });
  }
  function track() { return st && st.getVideoTracks()[0]; }
  function capsOf(s) { var t = s.getVideoTracks()[0]; try { return t.getCapabilities ? t.getCapabilities() : {}; } catch (e) { return {}; } }
  function ask(id) { var v = { width: { ideal: 3840 }, height: { ideal: 2160 } }; if (id) v.deviceId = { exact: id }; else v.facingMode = { ideal: 'environment' }; return navigator.mediaDevices.getUserMedia({ audio: false, video: v }); }
  function good(c) { return (c.focusMode || []).indexOf('continuous') >= 0; }
  // 뒤 카메라가 여러 개인 휴대폰: 자동초점이 되는 카메라를 골라 기억함 (초광각은 초점이 고정이라 명함이 흐림)
  function pick() {
    var sv = ls('by.cam.id');
    return (sv ? ask(sv).catch(function () { ls('by.cam.id', ''); return ask(); }) : ask()).then(function (s) {
      var c = capsOf(s); if (sv || good(c) || !navigator.mediaDevices.enumerateDevices) return s;
      return navigator.mediaDevices.enumerateDevices().then(function (L) {
        var now = c.deviceId, M = L.filter(function (d) { return d.kind === 'videoinput' && d.deviceId && d.deviceId !== now && /back|rear|environment|후면/i.test(d.label); }).slice(0, 4);
        if (!M.length) return s; s.getTracks().forEach(function (t) { t.stop(); });
        return M.reduce(function (P, d) { return P.then(function (f) { return f || ask(d.deviceId).then(function (x) { if (good(capsOf(x))) { ls('by.cam.id', d.deviceId); return x; } x.getTracks().forEach(function (t) { t.stop(); }); return null; }).catch(function () { return null; }); }); }, Promise.resolve(null)).then(function (f) { return f || ask(); });
      });
    });
  }
  // 확대: 카메라 줌이 되면 카메라로, 안 되면 화면을 잘라서
  function zoom() {
    if (!box) return; [].forEach.call(q('.cm-z').children, function (x) { x.setAttribute('aria-pressed', +x.dataset.z === zm); });
    var t = track(), z = caps.zoom; if (!t) return; dz = zm;
    var fin = function () { vid.style.transform = dz > 1.01 ? 'scale(' + dz + ')' : ''; info(); };
    if (!z || !(z.max > z.min)) return fin();
    var one = z.min >= 10 ? z.min : Math.max(z.min, Math.min(1, z.max)), v = Math.min(z.max, one * zm);
    zv = v; return put().then(function () { dz = Math.max(1, zm / (v / one)); fin(); }, function () { zv = 0; fin(); });
  }
  // 줌·초점·조명은 늘 한 묶음으로 보냄 (따로 보내면 앞에 준 설정이 풀리는 휴대폰이 있음)
  function put(x) { var t = track(), a = {}; if (!t) return Promise.reject(); if (zv) a.zoom = zv; if (good(caps)) a.focusMode = 'continuous'; if (caps.torch) a.torch = lamp; for (var k in x) a[k] = x[k]; return t.applyConstraints({ advanced: [a] }); }
  function auto() { var t = track(); if (t && good(caps)) put().catch(function () { }); }
  // 누른 곳에 초점: 그 지점을 알려 주고 한 번 맞춘 뒤 다시 자동으로
  function focus(x, y) {
    var t = track(), r = q('.cm-v').getBoundingClientRect(), b = box; if (!t) return; var p = document.createElement('div'); p.className = 'cm-p'; p.style.left = (x - r.left) + 'px'; p.style.top = (y - r.top) + 'px'; q('.cm-v').appendChild(p); setTimeout(function () { p.remove(); }, 1200);
    var W = vid.videoWidth, H = vid.videoHeight, k = Math.max(r.width / W, r.height / H) * dz, a = {}, m = caps.focusMode || [];
    if (caps.pointsOfInterest || 'pointsOfInterest' in (navigator.mediaDevices.getSupportedConstraints() || {})) a.pointsOfInterest = [{ x: Math.min(1, Math.max(0, .5 + (x - r.left - r.width / 2) / k / W)), y: Math.min(1, Math.max(0, .5 + (y - r.top - r.height / 2) / k / H)) }];
    if (m.indexOf('single-shot') >= 0) a.focusMode = 'single-shot'; else if (m.indexOf('continuous') >= 0) a.focusMode = 'continuous';
    clearTimeout(foc); put(a).catch(function () { }); foc = setTimeout(function () { if (box === b) auto(); }, 4000);
  }
  function info() { var t = track(), e = q('.cm-i'); if (!t || !e) return; e.textContent = vid.videoWidth + '×' + vid.videoHeight + ' · ' + zm + '배' + (dz > 1.01 ? '(화면)' : '') + ' · ' + (good(caps) ? '자동초점' : '초점 고정'); }
  // 또렷한 정도: 가운데 명함 자리에서 밝기가 얼마나 급하게 바뀌는지 (글자 테두리)
  function sharp() {
    var c = document.createElement('canvas'), W = vid.videoWidth, H = vid.videoHeight, r = vid.parentNode.getBoundingClientRect(), k = Math.max(r.width / W, r.height / H) * dz, w = Math.min(r.width * .8, 560) / k, h = w * .5; c.width = 720; c.height = 360;
    var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(vid, (W - w) / 2, (H - h) / 2, w, h, 0, 0, 720, 360); var d = g.getImageData(0, 0, 720, 360).data, hist = new Uint32Array(256), lum = new Uint32Array(256), n = 0;
    for (var y = 0; y < 360; y += 2) for (var x = 1; x < 720; x++) { var i = (y * 720 + x) * 4, a = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, b = d[i - 4] * .3 + d[i - 3] * .59 + d[i - 2] * .11; hist[Math.abs(a - b) | 0]++; lum[a | 0]++; n++; }
    var top = function (A, f) { var t = 0; for (var v = 255; v >= 0; v--) { t += A[v]; if (t >= n * f) return v; } return 0; }; return top(hist, .004) / Math.max(40, top(lum, .05) - top(lum, .995));
  }
  // 가로로 찍기(기본, 2027-01-01 대표 지시): 자동 회전이 꺼져 있어도 화면을 눕힘. 바로 안 되는 휴대폰은 전체 화면으로 바꾼 뒤 눕힘
  function turn() {
    var o = screen.orientation, b = box, m = wide ? 'landscape' : 'portrait'; q('.cm-o').textContent = wide ? '세로로 찍기' : '가로로 찍기';
    var lock = function () { return o && o.lock ? o.lock(m) : Promise.reject(new Error('lock')); };
    lock().catch(function () {
      var d = document.documentElement; if (!d.requestFullscreen) throw new Error('full');
      return (document.fullscreenElement ? Promise.resolve() : d.requestFullscreen({ navigationUI: 'hide' })).then(function () { if (box !== b) { document.exitFullscreen().catch(function () { }); return; } full = true; return lock(); });
    }).catch(function (e) { console.warn('turn', e); if (box === b && wide && innerHeight > innerWidth) { var h = q('.cm-h'); h.textContent = '휴대폰의 자동 회전을 켜고 눕히면 가로로 찍을 수 있습니다'; } });
  }
  function unturn() { try { screen.orientation.unlock(); } catch (e) { } if (full) { full = false; if (document.fullscreenElement) document.exitFullscreen().catch(function () { }); } }
  document.addEventListener('fullscreenchange', function () { if (box && full && !document.fullscreenElement && !document.hidden) { full = false; finish('close'); } });   // 전체 화면에서 뒤로 가기 = 닫기
  function stop() { if (st) st.getTracks().forEach(function (t) { t.stop(); }); st = null; }
  function light() { var t = st && st.getVideoTracks()[0]; if (!t) return; put().then(function () { q('.lp').textContent = lamp ? '조명 끔' : '조명'; q('.lp').setAttribute('aria-pressed', lamp); }).catch(function () { lamp = false; }); }
  // 화면에 보이는 부분만 원래 해상도로 떠냄
  function grab() {
    var W = vid.videoWidth, H = vid.videoHeight, r = vid.parentNode.getBoundingClientRect(), z = Math.max(r.width / W, r.height / H) * dz, w = Math.min(W, r.width / z), h = Math.min(H, r.height / z), k = Math.min(1, 2600 / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(vid, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height); return c;
  }
  function blob(c, ql) { var s = atob(c.toDataURL('image/jpeg', ql).split(',')[1]), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); }
  function shoot() {
    if (busy || !st || !vid.videoWidth) return; busy = true; q('.sh').disabled = true;
    var b = box, f = q('.cm-f'), isB = back; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); if (navigator.vibrate) navigator.vibrate(20);
    var c = null, t = track(), P, best = -1, left = 4;
    // 짧은 사이 네 번 떠서 가장 또렷한 것을 씀 (손떨림·초점 맞추는 중 대비)
    P = new Promise(function (ok) { (function one() { if (box !== b) return; var v = sharp(); if (v > best) { best = v; c = grab(); } if (--left) setTimeout(one, 90); else ok(null); })(); });
    // 영상 화질이 낮은 휴대폰은 사진 기능으로 더 또렷하게 (1.8초 안에 안 되면 영상에서 떠낸 것을 씀)
    if (Math.min(vid.videoWidth, vid.videoHeight) < 1400 && dz < 1.01 && window.ImageCapture) P = P.then(function () { return Promise.race([new ImageCapture(t).takePhoto().catch(function () { return null; }), new Promise(function (r) { setTimeout(function () { r(null); }, 1800); })]); });
    P.then(function (ph) {
      if (box !== b) return; var s = { n: ++n, back: isB }, m = document.createElement('canvas'); m.width = 172; m.height = 108;
      var gw = Math.min(c.width * .92, c.height * .92 * 1.6), gh = gw / 1.6; m.getContext('2d').drawImage(c, (c.width - gw) / 2, (c.height - gh) / 2, gw, gh, 0, 0, 172, 108);
      soft = best < .2; shots.push(s); send({ t: 'shot', n: s.n, back: isB, blob: ph && ph.size > 3e4 ? ph : blob(c, .9) });
      var d = document.createElement('div'); s.el = d; d.innerHTML = '<img alt=""><i></i><button aria-label="이 사진 빼기"><span>×</span></button>'; d.querySelector('img').src = m.toDataURL('image/jpeg', .7); d.querySelector('i').textContent = isB ? '뒷면' : front();
      d.querySelector('button').onclick = function () { del(s); };
      q('.cm-s').insertBefore(d, q('.cm-s').firstChild); q('.cm-s').scrollLeft = 0; back = false; busy = false; q('.sh').disabled = false; paint();
    }).catch(function (e) { console.warn('shot', e); if (box === b) { busy = false; q('.sh').disabled = false; q('.cm-h').textContent = '찍지 못했습니다. 다시 눌러 주세요'; } });
  }
  function del(s) {
    var i = shots.indexOf(s); if (i < 0) return; var g = [s]; if (!s.back && shots[i + 1] && shots[i + 1].back) g.push(shots[i + 1]);   // 앞면을 빼면 뒷면도 함께
    g.forEach(function (x) { shots.splice(shots.indexOf(x), 1); x.el.remove(); send({ t: 'del', n: x.n }); });
    var k = 0; shots.forEach(function (x) { if (!x.back) x.el.querySelector('i').textContent = ++k; }); paint();
  }
  function finish(t) { if (!box) return; stop(); box.remove(); box = null; unturn(); send({ t: t, n: front() }); if (pushed) { pushed = false; try { history.back(); } catch (e) { } } }
  addEventListener('popstate', function () { if (box) { pushed = false; finish('close'); } });      // 휴대폰 뒤로 가기 = 닫기 (찍은 것은 포털에 남음)
  document.addEventListener('visibilitychange', function () { if (!box) return; if (document.hidden) { stop(); q('.sh').disabled = true; } else start(); });
})();
