/* Scroll logic. Vanilla JS, GSAP + ScrollTrigger + Lenis from vendor/. Edit config.js, not this file. */
(function () {
  "use strict";

  var C = window.AVATAR_CONFIG;
  // Test override: index.html?mode=frames or ?mode=video
  var qMode = new URLSearchParams(window.location.search).get("mode");
  if (qMode === "frames" || qMode === "video") C.MODE = qMode;
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  var el = {
    stage: $("stage"), frame: $("frame"), frameUi: $("frameUi"), media: $("media"),
    real: $("imgReal"), avatar: $("imgAvatar"), turn: $("turn"), grain: $("grain"),
    wmA: $("wmA"), wmB: $("wmB"), kicker: $("kicker"), cue: $("cue"),
    labReal: $("labReal"), labAvatar: $("labAvatar"), capL: $("capL"), capR: $("capR"),
    items: $("items"), overlays: $("overlays"), hsMobile: $("hsMobile"), track: $("track"),
    idPhoto: $("idPhoto"), heroCopy: $("heroCopy")
  };

  /* ---------- copy, from config (textContent only) ---------- */
  function applyCopy() {
    var k = C.copy;
    root.style.setProperty("--ratio", String(C.frameRatio));
    $("tag").textContent = k.tag; $("tag").hidden = !C.showConceptTag;
    var n = C.NAME, mid = Math.ceil(n.length / 2);
    el.wmA.textContent = n.slice(0, mid); el.wmB.textContent = n.slice(mid);
    $("wmText").textContent = n.charAt(0) + n.slice(1).toLowerCase() + ", " + k.tag.toLowerCase();
    el.kicker.textContent = k.kicker; $("cueText").textContent = k.cue;
    $("heroTitle").textContent = k.heroTitle;
    el.labReal.textContent = k.labelReal; el.labAvatar.textContent = k.labelAvatar;
    el.capL.textContent = k.captionLeft; el.capR.textContent = k.captionRight;
    // An empty label or caption is hidden, not drawn as an empty pill
    el.labReal.hidden = !k.labelReal; el.labAvatar.hidden = !k.labelAvatar;
    el.capL.hidden = !k.captionLeft; el.capR.hidden = !k.captionRight;
    $("closingTitle").textContent = k.closingTitle; $("closingBody").textContent = k.closingBody;
    $("cta").textContent = k.button; $("footer").textContent = k.footer;
    $("cta").addEventListener("click", function () { $("ctaStatus").textContent = k.buttonDone; });

    if (C.portrait && C.portrait.src) {
      var pi = new Image();
      pi.alt = "Close-up portrait of the person, front view, plain background"; pi.decoding = "async"; pi.draggable = false;
      pi.onload = function () { el.idPhoto.hidden = false; };
      pi.onerror = function () { el.idPhoto.remove(); el.idPhoto = null; };
      pi.src = C.portrait.src; el.idPhoto.appendChild(pi);
    } else { el.idPhoto.remove(); el.idPhoto = null; }

    C.items.forEach(function (it) {
      var im = new Image();
      im.alt = it.alt || ""; im.decoding = "async"; im.loading = "lazy";
      im.style.setProperty("--w", it.w); im.style.left = it.x + "%"; im.style.top = it.y + "%";
      im.onerror = function () { im.remove(); };
      im.src = it.src; it.node = im; el.items.appendChild(im);
    });

    buildOverlays();
  }

  /* ---------- general / adult mode ----------
     Adult keeps the light page and the same visual, only the copy changes for now.
     The age prompt is self declared, shown on the first switch to adult, not a real check. */
  var adult = false, ageOk = false, lightBg = null, darkBg = null, firstMode = true;
  var lightSrc = el.real.getAttribute("src"), lightAlt = el.real.alt;
  function setMode(a) {
    adult = a; lastP = -1; root.classList.toggle("adult", a);
    var sub = a ? C.copy.heroSubA : C.copy.heroSubG;
    $("heroSub").textContent = sub; $("svSub").textContent = sub;
    $("modeG").setAttribute("aria-pressed", String(!a)); $("modeA").setAttribute("aria-pressed", String(a));
    if (firstMode) { firstMode = false; return; }
    applyVisual();
  }
  /* Adult is the dark version: another still, another page color, a shorter scroll (intro, zoom out,
     hold) because there is no dark turn video yet. Switching rebuilds the timeline and returns to the top. */
  function applyVisual() {
    var D = C.dark; if (!D || !gctx) return;
    clearEdges();
    var done = function () { rebuild(); if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); };
    if (!adult) {
      el.real.src = lightSrc; el.real.alt = lightAlt;
      if (lightBg) setBg(lightBg);
      done(); return;
    }
    var im = new Image();
    im.onload = function () {
      if (!adult) return;
      el.real.src = D.src; el.real.alt = D.alt;
      darkBg = sampleCorners(im, im.naturalWidth, im.naturalHeight, 0.45) || D.bgFallback;
      setBg(darkBg); done();
    };
    im.onerror = function () { setMode(false); };
    im.src = D.src;
  }
  function rebuild() { toScrub(); gctx.revert(); lastP = -1; build(); sizeCanvas(); ScrollTrigger.refresh(); }
  function initMode() {
    var k = C.copy, dlg = $("age");
    $("modeG").textContent = k.modeGeneral; $("modeA").textContent = k.modeAdult;
    $("ageQ").textContent = k.ageQuestion; $("ageYes").textContent = k.ageYes; $("ageNo").textContent = k.ageNo;
    $("modeG").addEventListener("click", function () { setMode(false); });
    $("modeA").addEventListener("click", function () {
      if (adult) return;
      if (ageOk) { setMode(true); return; }
      if (dlg.showModal) { dlg.showModal(); if (lenis) lenis.stop(); }
      else if (window.confirm(k.ageQuestion)) { ageOk = true; setMode(true); }
    });
    $("ageYes").addEventListener("click", function () { ageOk = true; dlg.close(); setMode(true); });
    $("ageNo").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () { if (lenis) lenis.start(); });
    setMode(false);
  }

  /* ---------- frames helpers ---------- */
  function frameUrl(i) {
    var f = C.frames, s = String(i);
    while (s.length < f.digits) s = "0" + s;
    return f.dir + f.prefix + s + "." + f.ext;
  }

  /* ---------- film grain tile, drawn once, no asset file ---------- */
  function makeGrain() {
    try {
      var c = document.createElement("canvas"); c.width = c.height = 128;
      var x = c.getContext("2d"), d = x.createImageData(128, 128), i, v;
      for (i = 0; i < d.data.length; i += 4) { v = 128 + (Math.random() - 0.5) * 200; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); el.grain.style.backgroundImage = "url(" + c.toDataURL("image/png") + ")";
    } catch (e) { /* grain is cosmetic */ }
  }

  /* ---------- page background = media background ---------- */
  function setBg(hex) {
    root.style.setProperty("--stage-bg", hex);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", hex);
  }
  function hex2(n) { n = Math.round(n); return (n < 16 ? "0" : "") + n.toString(16); }
  // yf = 0 samples the top corners, 0.45 samples the left and right edges at mid height (vignetted photos)
  function sampleCorners(src, w, h, yf) {
    try {
      var c = document.createElement("canvas"); c.width = 1; c.height = 1;
      var x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high";
      var y = Math.round((yf || 0) * (h - 24));
      var r = 0, g = 0, b = 0, spots = [[0, y], [w - 24, y]];
      spots.forEach(function (p) {
        x.clearRect(0, 0, 1, 1); x.drawImage(src, p[0], p[1], 24, 24, 0, 0, 1, 1);
        var d = x.getImageData(0, 0, 1, 1).data; r += d[0]; g += d[1]; b += d[2];
      });
      return "#" + hex2(r / 2) + hex2(g / 2) + hex2(b / 2);
    } catch (e) { return null; }
  }
  function sampleBgFrom(node, w, h) {
    if (C.bg !== "auto") return;
    var hex = sampleCorners(node, w, h);
    if (hex) { lightBg = hex; if (!adult) setBg(hex); }
  }
  function initBg() {
    lightBg = C.bg === "auto" ? C.bgFallback : C.bg;
    setBg(lightBg);
    if (C.bg !== "auto") return;
    var r = el.real;
    var go = function () { sampleBgFrom(r, r.naturalWidth, r.naturalHeight); };
    if (r.complete && r.naturalWidth) go(); else r.addEventListener("load", go, { once: true });
  }

  /* ---------- page color follows the video edges ----------
     The backdrop is darker in the corners than at the sides and changes from one shot to the next, so a
     single page color left a pale band along the frame. Every 100 ms the left and right edges of the
     current video frame are sampled at the top, middle and bottom, and the left and right halves of the
     stage take those colors as two vertical gradients. A sample that is not a light, almost neutral grey is the subject (an arm at the edge) or
     the watermark, it is skipped and the last good color stays. Video mode, light version only. */
  var edgeCvs = null, edgeCtx = null, lastEdge = 0, edgeCol = [[null, null], [null, null], [null, null]];
  var EDGE_VARS = ["--bgl-top", "--bgl-mid", "--bgl-bot", "--bgr-top", "--bgr-mid", "--bgr-bot"];
  function rgb(c) { return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")"; }
  function clearEdges() { EDGE_VARS.forEach(function (n) { root.style.removeProperty(n); }); edgeCol = [[null, null], [null, null], [null, null]]; }
  function sampleEdges() {
    var now = performance.now();
    if (turnMode !== "video" || !vidReady || (adult && C.dark) || now - lastEdge < 100) return;
    lastEdge = now;
    try {
      if (!edgeCvs) { edgeCvs = document.createElement("canvas"); edgeCvs.width = 16; edgeCvs.height = 21; edgeCtx = edgeCvs.getContext("2d", { willReadFrequently: true }); }
      edgeCtx.drawImage(vid, 0, 0, 16, 21);
      var d = edgeCtx.getImageData(0, 0, 16, 21).data;
      [1, 10, 19].forEach(function (row, i) {
        [0, 15].forEach(function (col, side) {
          var o = (row * 16 + col) * 4, r = d[o], g = d[o + 1], b = d[o + 2];
          if (Math.max(r, g, b) - Math.min(r, g, b) < 22 && (r + g + b) / 3 > 170) edgeCol[i][side] = [r, g, b];
        });
      });
      var ok = edgeCol.every(function (r) { return r[0] && r[1]; });
      if (!ok) return;
      ["top", "mid", "bot"].forEach(function (k, i) {
        root.style.setProperty("--bgl-" + k, rgb(edgeCol[i][0]));
        root.style.setProperty("--bgr-" + k, rgb(edgeCol[i][1]));
      });
      var m = edgeCol[1]; // the page UI (tags, switcher) takes the average of the two middle samples
      root.style.setProperty("--stage-bg", rgb([(m[0][0] + m[1][0]) / 2, (m[0][1] + m[1][1]) / 2, (m[0][2] + m[1][2]) / 2]));
    } catch (e) { /* cosmetic, the fixed page color stays */ }
  }

  /* ---------- turn media ---------- */
  var tp = 0, cur = 0, turnMode = null, vid = null, vidDur = 0, vidReady = false;
  var cvs = null, ctx2d = null, imgs = [], loaded = [], lastPos = -1, dirty = true, dpr = 1;

  function setupVideo() {
    turnMode = "video";
    var v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    v.setAttribute("aria-label", "Video of the avatar turning around"); v.tabIndex = -1;
    v.disablePictureInPicture = true; v.poster = C.video.poster; v.src = C.video.src;
    // Readiness is polled in tick() from readyState, no event can be missed.
    v.addEventListener("loadedmetadata", function () {
      // Wake up decoding on iOS Safari, then park on the first frame.
      var p = v.play(); if (p && p.then) p.then(function () { v.pause(); }).catch(function () {});
    });
    v.addEventListener("error", function () {
      if (C.autoFallback) { console.warn("[avatar] video failed, switching to frames mode"); v.remove(); vid = null; setupFrames(); }
    });
    vid = v; el.turn.appendChild(v);
  }

  function setupFrames() {
    turnMode = "frames";
    cvs = document.createElement("canvas");
    cvs.setAttribute("role", "img"); cvs.setAttribute("aria-label", "Sequence of the avatar turning around");
    el.turn.appendChild(cvs); ctx2d = cvs.getContext("2d");
    sizeCanvas();
    var n = C.frames.count;
    imgs = new Array(n); loaded = new Array(n);
    var load = function (i) {
      return new Promise(function (res) {
        var im = new Image(); im.decoding = "async";
        im.onload = function () {
          imgs[i] = im; loaded[i] = true; dirty = true;
          if (i === 0) sampleBgFrom(im, im.naturalWidth, im.naturalHeight);
          res();
        };
        im.onerror = function () { res(); };
        im.src = frameUrl(i);
      });
    };
    var first = Math.min(C.frames.preload, n), i;
    for (i = 0; i < first; i++) load(i);
    var next = first, active = 0;
    var pump = function () {
      while (active < 2 && next < n) {
        active++; load(next++).then(function () { active--; schedule(); });
      }
    };
    var schedule = function () {
      if (next >= n) return;
      if (window.requestIdleCallback) window.requestIdleCallback(pump, { timeout: 600 }); else setTimeout(pump, 60);
    };
    schedule();
  }

  function sizeCanvas() {
    if (!cvs) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = Math.round(el.frame.offsetWidth * dpr); cvs.height = Math.round(el.frame.offsetHeight * dpr);
    dirty = true;
  }
  function drawCover(im, alpha) {
    var cw = cvs.width, ch = cvs.height, iw = im.naturalWidth, ih = im.naturalHeight;
    var s = Math.max(cw / iw, ch / ih), w = iw * s, h = ih * s;
    ctx2d.globalAlpha = alpha; ctx2d.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  function nearest(i) { while (i > 0 && !loaded[i]) i--; return loaded[i] ? imgs[i] : null; }
  function drawFrames() {
    var n = C.frames.count, pos = cur * (n - 1);
    if (!dirty && Math.abs(pos - lastPos) < 0.002) return;
    lastPos = pos; dirty = false;
    var i = Math.floor(pos), f = pos - i, a = nearest(i), b = i + 1 < n ? nearest(i + 1) : null;
    if (!a) return;
    ctx2d.clearRect(0, 0, cvs.width, cvs.height);
    drawCover(a, 1);
    if (b && b !== a && f > 0.001) drawCover(b, f);
    ctx2d.globalAlpha = 1;
  }

  /* ---------- end of turn lock ----------
     The speed ceiling makes the video lag behind a fast scroll. Reaching the bottom of the pinned
     track before the video is done holds the page there until the turn has played to its end. */
  var anchored = false;
  function anchor() {
    if (!lenis || !tl) return;
    // Dark version: one still, no turn video, so nothing to wait for
    if (adult && C.dark) { if (anchored) { anchored = false; lenis.start(); } return; }
    var st = tl.scrollTrigger;
    if (!anchored) {
      if (tp >= 0.9999 && cur < 0.999 && lenis.scroll >= st.end - 1) {
        anchored = true; lenis.scrollTo(st.end, { immediate: true, force: true }); lenis.stop();
      }
    } else if (cur >= 0.999 || tp < 0.9999) {
      anchored = false; lenis.start();
    }
  }

  /* ---------- autoplay, then scroll control ----------
     Scrubbing seeks the video once per frame, which stutters. So the first scroll that reaches the
     start of the turn plays the video by itself at normal speed (native playback, smooth) and holds
     the page. A second, separate scroll gesture pauses it and hands the video to the scroll, forward
     and back. When the video ends the page is released at the end of the turn. Video mode only. */
  var auto = false, autoAt = 0, lastIn = 0, prevY = 0, geom = null;
  function yFor(p) {
    var st = tl.scrollTrigger, g = geom;
    return st.start + (g.Cc + g.hold + p * (g.T - 2 * g.hold)) / g.total * (st.end - st.start);
  }
  function startAuto(ys) {
    auto = true; autoAt = performance.now();
    lenis.scrollTo(ys, { immediate: true, force: true }); lenis.stop();
    var pr = vid.play();
    if (pr && pr.catch) pr.catch(function (e) { console.warn("[avatar] autoplay refused, scroll control only", e); toScrub(cur); });
  }
  // Hand the video to the scroll at progress p (default: where the video is now)
  function toScrub(p) {
    if (!auto) return;
    auto = false;
    if (p == null) p = vidReady ? vid.currentTime / vidDur : 0;
    p = clamp(p, 0, 1); cur = p;
    vid.pause();
    if (tl && geom) lenis.scrollTo(yFor(p), { immediate: true, force: true });
    lenis.start();
  }
  function maybeAutoplay() {
    var y = lenis.scroll, ok = turnMode === "video" && vidReady && tl && geom && !(adult && C.dark) && !anchored;
    if (ok && !auto) {
      var ys = yFor(0);
      // forward across the start of the turn, near it (an anchor jump far below does not play), video parked on its first frame
      if (prevY < ys && y >= ys && y - ys < innerHeight * 0.6 && cur < 0.02) startAuto(ys);
    }
    prevY = y;
  }
  // A second gesture is one that starts after a quiet gap: the momentum of the first one never counts
  function onGesture(newGesture) {
    var now = performance.now(), fresh = newGesture || now - lastIn > 220;
    lastIn = now;
    if (auto && fresh && now - autoAt > 400) toScrub();
  }

  // One rAF loop (GSAP ticker). Lerp toward the scroll target, never seek while seeking.
  function tick(time, dtMs) {
    var dt = dtMs / 1000, k = 1 - Math.exp(-dt * C.smoothing);
    if (auto) {
      // autoplay: the screen position is the video's own clock, nothing is seeked
      if (vidReady) cur = clamp(vid.currentTime / vidDur, 0, 1);
    } else {
      // Speed ceiling: progress per second = maxSpeed / clip duration (7 s until the video reports its own)
      var maxStep = C.maxSpeed / (vidDur || 7) * dt;
      cur += clamp((tp - cur) * k, -maxStep, maxStep);
      if (Math.abs(tp - cur) < 0.0003) cur = tp;
      anchor();
    }
    if (lenis && !reduce) maybeAutoplay();
    updateOverlays(cur);
    sampleEdges();
    if (turnMode === "video") {
      if (!vidReady && vid.readyState >= 2 && isFinite(vid.duration)) {
        vidReady = true; vidDur = vid.duration;
        sampleBgFrom(vid, vid.videoWidth, vid.videoHeight);
      }
      if (vidReady && !vid.seeking && !auto) {
        var t = clamp(cur, 0, 1) * (vidDur - 0.04);
        if (Math.abs(vid.currentTime - t) > 0.004) vid.currentTime = t;
      }
    } else if (turnMode === "frames") {
      drawFrames();
    }
  }

  /* ---------- overlays ----------
     The elements drawn over the video, listed in config.overlays. They follow `cur`, the video
     position on screen, so they stay in step with the frame even when the speed ceiling holds it back. */
  var lastP = -1, lastStrip = null;
  function mk(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt) n.textContent = txt;
    return n;
  }
  function setOn(node, cls, on) { if (node.classList.contains(cls) !== on) node.classList.toggle(cls, on); }

  function buildOverlays() {
    C.overlays.forEach(function (o) {
      var n = mk("div", "ov ov-" + o.type);
      o.node = n; o.k = -1; o.typed = -1; o.idx = -2;
      if (o.type === "scramble") {
        n.hidden = true; n.setAttribute("aria-hidden", "true");
        for (var t = 0; t < 5; t++) n.appendChild(mk("i", "tear"));
      } else if (o.type === "claim") {
        n.style.left = o.x + "%"; n.style.bottom = o.bottom + "%";
        o.wordNode = mk("span", "word", o.words[0].text);
        var p = mk("p", "claim");
        p.appendChild(document.createTextNode(o.before)); p.appendChild(o.wordNode); p.appendChild(document.createTextNode(o.after));
        n.appendChild(p);
      } else {
        var dotted = !!o.scan;
        n.dataset.side = dotted ? (o.side || "r") : "c";
        n.style.left = o.x + "%"; n.style.top = o.y + "%";
        if (dotted) {
          n.appendChild(mk("span", "line")); n.appendChild(mk("span", "dot"));
          var sc = mk("div", "scan"); sc.setAttribute("aria-hidden", "true");
          sc.style.left = o.x + "%"; sc.style.top = o.y + "%"; sc.style.width = o.scan.w + "%"; sc.style.height = o.scan.h + "%";
          ["tl", "tr", "bl", "br"].forEach(function (c) { sc.appendChild(mk("b", "corner " + c)); });
          sc.appendChild(mk("i", "sweep"));
          o.scanNode = sc; el.overlays.appendChild(sc);
        }
        var card = mk("div", "card");
        card.appendChild(mk("b", null, o.title));
        o.textNode = mk("span", "txt", o.typing ? "" : o.text); card.appendChild(o.textNode);
        if (o.lines) {
          var ul = mk("ul", "ticks" + (o.ticks ? "" : " plain"));
          o.items = o.lines.map(function (txt) {
            var li = mk("li"); li.appendChild(mk("i", "box")); li.appendChild(mk("span", null, txt)); ul.appendChild(li); return li;
          });
          o.ul = ul; card.appendChild(ul);
        }
        n.appendChild(card);
      }
      el.overlays.appendChild(n);
    });
  }

  // linear interpolation along [[progress, value], ...]
  function ramp(pts, p) {
    if (p <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      if (p <= pts[i][0]) { var a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); }
    }
    return pts[pts.length - 1][1];
  }

  function updateOverlays(p) {
    if (p === lastP) return;
    lastP = p;
    var strip = null, sum = "";
    C.overlays.forEach(function (o) {
      var live = !adult && p >= o.at && (p < o.until || o.until >= 1);
      if (o.type === "scramble") {
        var k = live ? Math.round(ramp(o.ramp, p) * 100) / 100 : 0;
        if (k !== o.k) { o.k = k; o.node.style.opacity = String(k); o.node.hidden = k <= 0; }
      } else if (o.type === "claim") {
        setOn(o.node, "on", live);
        if (!live) return;
        var idx = 0; o.words.forEach(function (w, i) { if (p >= w.from) idx = i; });
        if (idx !== o.idx) {
          o.idx = idx; o.wordNode.textContent = o.words[idx].text;
          o.wordNode.classList.remove("swap"); void o.wordNode.offsetWidth; o.wordNode.classList.add("swap");
        }
        o.node.querySelector(".claim").style.setProperty("--rise", ((1 - clamp((p - o.at) / (o.reveal - o.at), 0, 1)) * 110).toFixed(1) + "%");
      } else {
        var from = o.cardAt != null ? o.cardAt : o.at, on = live && p >= from;
        setOn(o.node, "on", on);
        if (o.scanNode) {
          var sOn = live && p < o.scan.until + 0.012;
          setOn(o.scanNode, "on", sOn);
          if (sOn) {
            var s = clamp((p - o.at) / (o.scan.until - o.at), 0, 1), tri = s * 4 % 2;
            o.scanNode.style.setProperty("--sy", ((tri > 1 ? 2 - tri : tri) * 100).toFixed(1) + "%");
          }
        }
        var txt = o.text;
        if (o.typing) {
          var cnt = on ? Math.floor(clamp((p - from) / o.typing, 0, 1) * o.text.length) : 0;
          if (cnt !== o.typed) { o.typed = cnt; o.textNode.textContent = o.text.slice(0, cnt); }
          txt = o.text.slice(0, cnt);
        }
        var shown = [];
        if (o.ul) {
          var la = o.linesAt != null ? o.linesAt : from, lOn = on && p >= la;
          setOn(o.ul, "on", lOn);
          o.items.forEach(function (li, i) {
            var done = lOn && (!o.ticks || p >= la + (i + 1) / o.items.length * (o.ticksUntil - la));
            if (o.ticks) setOn(li, "done", done);
            if (lOn && (!o.ticks || done)) shown.push(o.lines[i]);
          });
        }
        if (on) { strip = o; sum = [txt].concat(shown).filter(Boolean).join(" · "); }
      }
    });
    // phones: the live card goes to a strip at the bottom
    var key = strip ? strip.title + "|" + sum : "";
    if (key !== lastStrip) {
      lastStrip = key;
      var m = el.hsMobile;
      if (!strip) { m.classList.remove("on"); return; }
      m.textContent = "";
      var b = document.createElement("b"); b.textContent = strip.title;
      var sp = document.createElement("span"); sp.textContent = sum;
      m.appendChild(b); m.appendChild(sp); m.classList.add("on");
    }
  }

  /* ---------- timeline ---------- */
  var tl = null, gctx = null, lenis = null, layoutV = false;

  function build() {
    var dark = adult && !!C.dark;
    var S = dark ? C.dark.scenes : C.scenes, total = S.hero + S.lift + S.reveal + S.turn;
    var A = S.hero, B = A + S.lift, Cc = B + S.reveal;
    layoutV = window.innerWidth / window.innerHeight < 1.05;
    el.stage.dataset.layout = layoutV ? "v" : "h";
    root.style.setProperty("--track-vh", String(total + 100));

    var stageW = el.stage.clientWidth, stageH = el.stage.clientHeight;
    var fw = el.frame.offsetWidth, fh = el.frame.offsetHeight;
    var cr = C.idCrop;
    var wh = layoutV && C.idWindowHeightV ? C.idWindowHeightV : C.idWindowHeight;
    var s0 = (wh * stageH) / (cr.h / 100 * fh);
    var idw = cr.w / 100 * fw * s0, idh = cr.h / 100 * fh * s0;
    root.style.setProperty("--id-w", idw + "px"); root.style.setProperty("--id-h", idh + "px");
    var ox = cr.x + cr.w / 2, oy = cr.y + cr.h / 2;
    var tx = fw / 2 - ox / 100 * fw, ty = fh / 2 - oy / 100 * fh;
    var inset0 = "inset(" + cr.y + "% " + (100 - cr.x - cr.w) + "% " + (100 - cr.y - cr.h) + "% " + cr.x + "%)";
    var T = S.turn, hold = C.turnHold;
    geom = { total: total, Cc: Cc, hold: hold, T: T };

    gctx = gsap.context(function () {
      gsap.set(el.media, { transformOrigin: ox + "% " + oy + "%", clipPath: inset0, scale: s0, x: tx, y: ty });
      gsap.set([el.wmA, el.wmB], { xPercent: layoutV ? -50 : 0, yPercent: layoutV ? 0 : -50, x: 0, y: 0, opacity: 1 });
      gsap.set([el.labReal, el.labAvatar, el.capL, el.capR, el.turn, el.avatar, el.grain], { opacity: 0 });
      gsap.set(C.items.map(function (i) { return i.node; }).filter(Boolean), { opacity: 0 });

      tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el.track, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
        onUpdate: onProgress
      });
      tl.to({}, { duration: 0.001 }, total - 0.001);

      // 2. Lift: ID framing zooms out to the full body, wordmark moves away
      // clipPath starts from an explicit 4 value string: the browser shortens equal left and right to 3 values, which made GSAP jump the left edge to 0
      tl.fromTo(el.media, { clipPath: inset0 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, x: 0, y: 0, ease: "power2.inOut", duration: S.lift }, A);
      if (layoutV) {
        tl.to(el.wmA, { y: -stageH * 0.5, opacity: 0, ease: "power1.in", duration: S.lift * 0.9 }, A);
        tl.to(el.wmB, { y: stageH * 0.5, opacity: 0, ease: "power1.in", duration: S.lift * 0.9 }, A);
      } else {
        tl.to(el.wmA, { x: -stageW * 0.7, opacity: 0, ease: "power1.in", duration: S.lift * 0.9 }, A);
        tl.to(el.wmB, { x: stageW * 0.7, opacity: 0, ease: "power1.in", duration: S.lift * 0.9 }, A);
      }
      tl.to([el.kicker, el.cue, el.heroCopy], { opacity: 0, duration: S.lift * 0.3 }, A);
      // The sharp close-up fades into the full-body crop as the zoom out starts
      if (el.idPhoto) {
        gsap.set(el.idPhoto, { opacity: 1, scale: 1 });
        tl.to(el.idPhoto, { opacity: 0, scale: 0.9, ease: "power1.in", duration: S.lift * C.portrait.fade }, A);
      }

      // Dark version: one still, nothing after the zoom out but a hold
      if (dark) return;

      // 3. Real to avatar, grain rises. Skipped when reveal is 0: the video starts on the real still.
      if (S.reveal > 0) {
        tl.to(el.labReal, { opacity: 1, duration: 20 }, B - 30);
        tl.to(el.labReal, { opacity: 0, duration: 15 }, B + S.reveal * 0.4);
        tl.to(el.avatar, { opacity: 1, ease: "sine.inOut", duration: S.reveal * 0.6 }, B + S.reveal * 0.25);
        tl.to(el.labAvatar, { opacity: 1, duration: 15 }, B + S.reveal * 0.7);
        tl.to(el.grain, { opacity: C.grainMax, duration: S.reveal }, B);
      }

      // 4. Turn: the media swaps to the turn, items drift in, captions appear
      // The fade must end inside the hold: autoplay parks the page at the end of the hold, and a
      // video still at 80% lets the real still under it show through as a ghost.
      tl.to(el.turn, { opacity: 1, duration: Math.min(10, hold) }, Cc);
      tl.set(el.avatar, { opacity: 0 }, Cc + 10);
      tl.to(el.labAvatar, { opacity: 0, duration: 12 }, Cc);
      C.items.forEach(function (it) {
        if (!it.node) return;
        tl.fromTo(it.node, { y: 70 * it.depth }, { y: -70 * it.depth, duration: T }, Cc);
        tl.to(it.node, { opacity: 1, duration: 20 }, Cc + 4);
        tl.to(it.node, { opacity: 0, duration: 16 }, Cc + T - 16);
      });
      tl.to([el.capL, el.capR], { opacity: 1, duration: 20 }, Cc + 18);
      tl.to([el.capL, el.capR], { opacity: 0, duration: 16 }, Cc + T - 16);
    }, el.stage);

    // for the Playwright script and debugging
    var st = tl.scrollTrigger;
    window.__avatar = {
      mode: function () { return turnMode; }, tp: function () { return tp; }, layout: layoutV ? "v" : "h",
      debug: function () { return { vidReady: vidReady, vidDur: vidDur, cur: cur, tp: tp, t: vid ? vid.currentTime : null, seeking: vid ? vid.seeking : null }; },
      scenes: function () {
        return [
          { name: "hero", t: 0 }, { name: "lift", t: A + S.lift * 0.5 }, { name: "lift-end", t: B },
          { name: "reveal-mid", t: B + S.reveal * 0.5 }, { name: "reveal-end", t: Cc },
          { name: "turn-15", t: Cc + hold + (T - 2 * hold) * 0.15 }, { name: "turn-35", t: Cc + hold + (T - 2 * hold) * 0.35 },
          { name: "turn-50", t: Cc + hold + (T - 2 * hold) * 0.5 }, { name: "turn-70", t: Cc + hold + (T - 2 * hold) * 0.7 },
          { name: "turn-85", t: Cc + hold + (T - 2 * hold) * 0.85 }, { name: "turn-end", t: Cc + T }
        ].map(function (s) { return { name: s.name, y: Math.round(st.start + (s.t / total) * (st.end - st.start)) }; });
      },
      closingY: function () { return Math.round($("access").getBoundingClientRect().top + window.scrollY); },
      lenis: function () { return lenis; }
    };

    function onProgress() {
      var t = tl.time();
      tp = clamp((t - Cc - hold) / (T - 2 * hold), 0, 1);
    }
    onProgress();
  }

  /* ---------- static fallback (reduced motion) ---------- */
  function showStatic() {
    root.classList.add("static");
    var k = C.copy;
    $("svTitle").textContent = C.NAME;
    $("svCapReal").textContent = k.labelReal; $("svCapAvatar").textContent = k.labelAvatar; $("svCapTurn").textContent = "Turn, one frame";
    var t = $("svTurn"), idx = Math.floor(C.frames.count / 4);
    t.alt = "One frame of the avatar turning around, seen from the side";
    t.onerror = function () { t.onerror = null; t.src = C.video.poster; };
    t.src = frameUrl(idx);
    var ul = $("svList");
    C.overlays.forEach(function (o) {
      if (o.type !== "card" && o.type !== "claim") return;
      var li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span");
      if (o.type === "claim") {
        b.textContent = (o.before + o.words.map(function (w) { return w.text; }).join(" / ") + o.after).trim();
      } else {
        b.textContent = o.title + " ";
        s.textContent = [o.text].concat(o.lines || []).filter(Boolean).join(", ");
      }
      li.appendChild(b); li.appendChild(s); ul.appendChild(li);
    });
    $("staticView").hidden = false;
  }

  /* ---------- start ---------- */
  applyCopy();
  initMode();
  makeGrain();
  initBg();

  if (reduce || !window.gsap || !window.ScrollTrigger) { showStatic(); return; }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  if (C.MODE === "frames") setupFrames(); else setupVideo();
  build();
  gsap.ticker.add(tick);

  // Gestures that hand the video back to the scroll during autoplay (see "autoplay, then scroll control")
  window.addEventListener("wheel", function () { onGesture(false); }, { passive: true });
  window.addEventListener("touchstart", function () { onGesture(true); }, { passive: true });
  window.addEventListener("keydown", function (e) {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].indexOf(e.key) >= 0) onGesture(true);
  });
  if (vid) {
    vid.addEventListener("ended", function () { toScrub(1); });
    // the browser stopped the video by itself (tab hidden, system pause): give control back
    vid.addEventListener("pause", function () { if (auto && !vid.ended) toScrub(); });
  }

  var lastW = window.innerWidth, lastLayout = layoutV, rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      var v = window.innerWidth / window.innerHeight < 1.05;
      if (window.innerWidth === lastW && v === lastLayout) { sizeCanvas(); return; }
      lastW = window.innerWidth; lastLayout = v;
      toScrub(); gctx.revert(); build(); sizeCanvas(); ScrollTrigger.refresh();
    }, 150);
  });
})();
