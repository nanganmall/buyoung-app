/* 명함 연속 촬영 (2027-01-01 대표 지시)
   포털은 구글 보안 정책으로 화면 안에 카메라를 못 띄움 → 앱이 카메라를 띄우고, 찍은 사진은 바로 포털에만 넘김.
   사진은 이 앱이나 휴대폰 사진첩에 남기지 않음. 등록된 직원으로 확인된 포털 화면의 요청만 받음 */
(function () {
  var FROM = /^https:\/\/[\w-]+-script\.googleusercontent\.com$/, CAN = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  var to = null, org = '', box = null, vid, st = null, shots = [], n = 0, back = false, busy = false, pushed = false, lamp = false, rd = 0;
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
    '.cm-v{position:relative;flex:1;min-height:0;overflow:hidden;background:#111}.cm-v video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
    '.cm-g{position:absolute;left:50%;top:50%;width:min(90%,620px);aspect-ratio:9/5;max-height:84%;transform:translate(-50%,-50%);border:2px solid rgba(255,255,255,.95);border-radius:12px;box-shadow:0 0 0 2000px rgba(0,0,0,.34)}' +
    '.cm-h{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:14px;padding:0 16px;text-shadow:0 1px 3px #000}.cm-f{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.cm-f.on{animation:cmf .22s ease-out}@keyframes cmf{0%{opacity:.85}100%{opacity:0}}' +
    '.cm-s{display:flex;gap:8px;overflow-x:auto;padding:10px 12px;min-height:76px;align-items:center}.cm-s>div{position:relative;flex:none}.cm-s img{display:block;width:86px;height:54px;object-fit:cover;border-radius:6px;border:1px solid rgba(255,255,255,.4)}' +
    '.cm-s i{position:absolute;left:4px;bottom:4px;font:600 11px/16px inherit;font-style:normal;font-size:11px;background:#0068B7;padding:0 5px;border-radius:4px}.cm-s button{position:absolute;right:-6px;top:-8px;width:34px;height:34px;display:grid;place-items:center}.cm-s button span{width:20px;height:20px;border-radius:50%;background:#171C24;border:1px solid #fff;font-size:13px;line-height:17px;text-align:center}' +
    '.cm-b{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:6px 14px calc(18px + env(safe-area-inset-bottom))}.cm-b .sh{width:74px;height:74px;border-radius:50%;border:4px solid #fff;padding:5px}.cm-b .sh span{display:block;width:100%;height:100%;border-radius:50%;background:#fff;transition:transform .1s}.cm-b .sh:active span{transform:scale(.88)}.cm-b .sh:disabled{opacity:.5}' +
    '.cm-b .bk{justify-self:start;min-height:48px;padding:0 14px;border:1px solid rgba(255,255,255,.6);border-radius:10px;font-size:15px}.cm-b .bk[aria-pressed=true]{background:#fff;color:#171C24}.cm-b .bk:disabled{opacity:.35}.cm-b .ok{justify-self:end;min-height:48px;padding:0 16px;border-radius:10px;background:#0068B7;font-size:16px;font-weight:700}.cm-b .ok:disabled{opacity:.35}' +
    '.cm-e{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;background:#111}.cm-e button{min-height:48px;padding:0 20px;border-radius:10px;background:#0068B7;font-weight:600}' +
    '@media(orientation:landscape) and (max-height:520px){.cm-s{min-height:60px;padding:4px 12px}.cm-s img{width:64px;height:40px}.cm-b{padding-bottom:8px}.cm-b .sh{width:58px;height:58px}}@media(prefers-reduced-motion:reduce){.cm-f.on{animation:none}}';
  function open() {
    if (box) return;
    if (!document.getElementById('cmcss')) { var s = document.createElement('style'); s.id = 'cmcss'; s.textContent = CSS; document.head.appendChild(s); }
    shots = []; n = 0; back = false; busy = false; rd = 0;
    box = document.createElement('div'); box.className = 'cm'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '명함 연속 촬영');
    box.innerHTML = '<div class="cm-top"><button class="x">닫기</button><b aria-live="polite">명함을 찍어 주세요</b><button class="lp" hidden aria-pressed="false">조명</button></div>' +
      '<div class="cm-v"><video playsinline muted autoplay></video><div class="cm-g"></div><p class="cm-h"></p><div class="cm-f"></div></div>' +
      '<div class="cm-s"></div>' +
      '<div class="cm-b"><button class="bk" aria-pressed="false" disabled>뒷면</button><button class="sh" aria-label="찍기" disabled><span></span></button><button class="ok" disabled>다 찍음</button></div>';
    document.body.appendChild(box); vid = q('video');
    q('.x').onclick = function () { finish('close'); }; q('.ok').onclick = function () { finish('done'); }; q('.sh').onclick = shoot;
    q('.bk').onclick = function () { back = !back; paint(); }; q('.lp').onclick = function () { lamp = !lamp; light(); };
    try { history.pushState({ cam: 1 }, ''); pushed = true; } catch (e) { }
    paint(); start(); q('.sh').focus();
  }
  function paint() {
    var f = front(), last = shots[shots.length - 1];
    q('.cm-top b').textContent = f ? f + '장 찍음' + (rd ? ' · ' + Math.min(rd, f) + '장 읽음' : '') : '명함을 찍어 주세요';
    q('.bk').disabled = !last || last.back; if (q('.bk').disabled) back = false; q('.bk').setAttribute('aria-pressed', back);
    q('.ok').disabled = !f; q('.cm-h').textContent = back ? '방금 찍은 명함을 뒤집어 뒷면을 찍어 주세요' : f ? '다음 명함을 올리고 계속 찍으세요' : '명함 한 장을 테두리 안에 맞추고 찍으세요';
  }
  function start() {
    lamp = false; var b = box;
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } }).then(function (s) {
      if (box !== b) return s.getTracks().forEach(function (t) { t.stop(); });
      stop(); st = s; vid.srcObject = s; var t = s.getVideoTracks()[0], c = t.getCapabilities ? t.getCapabilities() : {};
      if (c.focusMode && c.focusMode.indexOf('continuous') >= 0) t.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(function () { });
      q('.lp').hidden = !c.torch; var e = q('.cm-e'); if (e) e.remove();
      return vid.play().catch(function () { }).then(function () { if (box === b) q('.sh').disabled = false; });
    }).catch(function (e) {
      if (box !== b) return; console.warn('cam', e);
      if (!shots.length) { finish('no'); return; }          // 포털이 휴대폰 기본 카메라로 찍는 화면을 대신 띄움
      if (!q('.cm-e')) { var d = document.createElement('div'); d.className = 'cm-e'; d.innerHTML = '<p>카메라를 다시 켜지 못했습니다. 찍은 명함은 그대로 있습니다.</p><button>다시 켜기</button>'; d.querySelector('button').onclick = start; q('.cm-v').appendChild(d); }
    });
  }
  function stop() { if (st) st.getTracks().forEach(function (t) { t.stop(); }); st = null; }
  function light() { var t = st && st.getVideoTracks()[0]; if (!t) return; t.applyConstraints({ advanced: [{ torch: lamp }] }).then(function () { q('.lp').textContent = lamp ? '조명 끔' : '조명'; q('.lp').setAttribute('aria-pressed', lamp); }).catch(function () { lamp = false; }); }
  // 화면에 보이는 부분만 원래 해상도로 떠냄
  function grab() {
    var W = vid.videoWidth, H = vid.videoHeight, r = vid.getBoundingClientRect(), z = Math.max(r.width / W, r.height / H), w = Math.min(W, r.width / z), h = Math.min(H, r.height / z), k = Math.min(1, 2600 / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(vid, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height); return c;
  }
  function blob(c, ql) { var s = atob(c.toDataURL('image/jpeg', ql).split(',')[1]), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); }
  function shoot() {
    if (busy || !st || !vid.videoWidth) return; busy = true; q('.sh').disabled = true;
    var b = box, f = q('.cm-f'), isB = back; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); if (navigator.vibrate) navigator.vibrate(20);
    var c = grab(), t = st.getVideoTracks()[0], P = Promise.resolve(null);
    // 영상 화질이 낮은 휴대폰은 사진 기능으로 더 또렷하게 (1.8초 안에 안 되면 영상에서 떠낸 것을 씀)
    if (Math.min(vid.videoWidth, vid.videoHeight) < 1400 && window.ImageCapture) P = Promise.race([new ImageCapture(t).takePhoto().catch(function () { return null; }), new Promise(function (r) { setTimeout(function () { r(null); }, 1800); })]);
    P.then(function (ph) {
      if (box !== b) return; var s = { n: ++n, back: isB }, m = document.createElement('canvas'); m.width = 172; m.height = 108;
      var gw = Math.min(c.width * .92, c.height * .92 * 1.6), gh = gw / 1.6; m.getContext('2d').drawImage(c, (c.width - gw) / 2, (c.height - gh) / 2, gw, gh, 0, 0, 172, 108);
      shots.push(s); send({ t: 'shot', n: s.n, back: isB, blob: ph && ph.size > 3e4 ? ph : blob(c, .9) });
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
  function finish(t) { if (!box) return; stop(); box.remove(); box = null; send({ t: t, n: front() }); if (pushed) { pushed = false; try { history.back(); } catch (e) { } } }
  addEventListener('popstate', function () { if (box) { pushed = false; finish('close'); } });      // 휴대폰 뒤로 가기 = 닫기 (찍은 것은 포털에 남음)
  document.addEventListener('visibilitychange', function () { if (!box) return; if (document.hidden) { stop(); q('.sh').disabled = true; } else start(); });
})();
