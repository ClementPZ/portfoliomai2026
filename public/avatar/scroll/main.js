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
    items: $("items"), overlays: $("overlays"), track: $("track"),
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
    // a new frame is on screen: the scramble may redraw (see scrTick)
    v.addEventListener("seeked", function () { scrNewFrame = true; });
    if (v.requestVideoFrameCallback) {
      var onFrame = function () { scrNewFrame = true; v.requestVideoFrameCallback(onFrame); };
      v.requestVideoFrameCallback(onFrame);
    }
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

  /* ---------- autoplay, then scroll control ----------
     The scroll that reaches the start of the turn plays the video by itself at normal speed (native
     playback) and holds the page. Any scroll input after that hands the video to the scroll, forward
     and back, so a person who keeps scrolling is never held. When the video ends the page is released
     at the end of the turn. Video mode only. */
  var auto = false, autoAt = 0, prevY = 0, geom = null;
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
    var y = lenis.scroll, ok = turnMode === "video" && vidReady && tl && geom && !(adult && C.dark);
    if (ok && !auto) {
      var ys = yFor(0);
      // forward across the start of the turn, near it (an anchor jump far below does not play), video parked on its first frame
      if (prevY < ys && y >= ys && y - ys < innerHeight * 0.6 && cur < 0.02) startAuto(ys);
    }
    prevY = y;
  }
  // Any scroll input hands the video back, after a short grace so the input that started it does not stop it at once
  function onGesture() {
    if (auto && performance.now() - autoAt > 300) toScrub();
  }

  // One rAF loop (GSAP ticker). The only smoothing is Lenis: the video follows the scroll directly.
  function tick() {
    if (auto) {
      // autoplay: the screen position is the video's own clock, nothing is seeked
      if (vidReady) cur = clamp(vid.currentTime / vidDur, 0, 1);
    } else {
      cur = tp;
    }
    if (lenis && !reduce) maybeAutoplay();
    updateOverlays(cur);
    // before the next seek below: once a seek is issued, the frame that just landed is no longer readable
    scrTick();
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
     position on screen, so they stay in step with the frame during autoplay too. */
  var lastP = -1;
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
        scrInit(o); n.appendChild(o.cvs);
      } else if (o.type === "claim") {
        n.style.left = o.x + "%"; n.style.bottom = o.bottom + "%";
        o.wordNode = mk("span", "word", o.words[0].text);
        var p = mk("p", "claim");
        p.appendChild(document.createTextNode(o.before)); p.appendChild(o.wordNode); p.appendChild(document.createTextNode(o.after));
        n.appendChild(p);
      } else {
        o.dotted = !!o.scan;
        n.dataset.side = o.side === "l" ? "l" : "r";
        if (o.dotted) {
          o.lineNode = mk("span", "line"); o.dotNode = mk("span", "dot");
          n.appendChild(o.lineNode); n.appendChild(o.dotNode);
          var sc = mk("div", "scan"); sc.setAttribute("aria-hidden", "true");
          sc.style.left = o.x + "%"; sc.style.top = o.y + "%"; sc.style.width = o.scan.w + "%"; sc.style.height = o.scan.h + "%";
          ["tl", "tr", "bl", "br"].forEach(function (c) { sc.appendChild(mk("b", "corner " + c)); });
          sc.appendChild(mk("i", "sweep"));
          o.scanNode = sc; el.overlays.appendChild(sc);
        }
        var card = mk("div", "card"); o.cardNode = card;
        card.appendChild(mk("b", null, o.title));
        // a typed text keeps its line while empty, so the card does not change height as typing starts
        o.textNode = mk("span", o.typing ? "txt keep" : "txt", o.typing ? "" : o.text); card.appendChild(o.textNode);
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

  /* ---------- scramble: an old scrambled pay TV channel ----------
     The current video frame is drawn small into a canvas, cut into thin rows pushed sideways by
     different amounts (a few wider blocks pushed further), red and blue split apart, colours pushed
     and tinted orange, pink, blue or white, a dark scan line every third row. It is redrawn only
     when the video frame changes, so it moves with the scroll and freezes when the scroll stops.
     A new row pattern is drawn at most 3 times a second (WCAG 2.3.1, three flashes). */
  var SCR_H = 288, SCR_W = Math.round(SCR_H * C.frameRatio), SCR_GAP_MS = 340, SCR_SPLIT = 3;
  var SCR_TINTS = [[1.25, 0.8, 0.6], [1.2, 0.7, 1.05], [0.65, 0.9, 1.3], [1.1, 1.1, 1.1]];
  function scrInit(o) {
    o.cvs = document.createElement("canvas"); o.cvs.width = SCR_W; o.cvs.height = SCR_H;
    o.ctx = o.cvs.getContext("2d", { willReadFrequently: true });
    o.seed = 7; o.seedAt = -1e9; o.off = new Int16Array(SCR_H); o.tint = new Uint8Array(SCR_H); o.src = -1;
  }
  function scrPattern(o) {
    var s = o.seed, rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (var y = 0; y < SCR_H;) {
      var wide = rnd() < 0.12, h = wide ? 8 + Math.floor(rnd() * 14) : 1 + Math.floor(rnd() * 5);
      var dx = Math.round((rnd() - 0.5) * (wide ? 150 : 70)), tn = Math.floor(rnd() * 4);
      for (var i = 0; i < h && y < SCR_H; i++, y++) { o.off[y] = dx; o.tint[y] = tn; }
    }
  }
  // src: the video or the frames canvas. now: a time in ms, or null to keep the current pattern.
  function scrDraw(o, src, now) {
    if (now != null && now - o.seedAt >= SCR_GAP_MS) { o.seed = (o.seed * 48271) % 2147483647 || 1; o.seedAt = now; scrPattern(o); }
    var x = o.ctx, d;
    try { x.drawImage(src, 0, 0, SCR_W, SCR_H); d = x.getImageData(0, 0, SCR_W, SCR_H).data; } catch (e) { return; }
    var img = o.img || (o.img = x.createImageData(SCR_W, SCR_H)), out = img.data, W = SCR_W, S = SCR_SPLIT;
    for (var y = 0; y < SCR_H; y++) {
      var dx = o.off[y] + W * 4, t = SCR_TINTS[o.tint[y]], scan = y % 3 === 0 ? 0.3 : 1, row = y * W;
      for (var px = 0; px < W; px++) {
        var r = d[(row + (px + dx + S) % W) * 4], g = d[(row + (px + dx) % W) * 4 + 1], b = d[(row + (px + dx - S) % W) * 4 + 2];
        var m = (r + g + b) / 3, q = (row + px) * 4;
        out[q] = (m + (r - m) * 1.8) * t[0] * scan; out[q + 1] = (m + (g - m) * 1.8) * t[1] * scan;
        out[q + 2] = (m + (b - m) * 1.8) * t[2] * scan; out[q + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
  }
  // Called every frame: redraws only while the scramble shows and a new video frame is on screen.
  // scrNewFrame is raised by the video itself (requestVideoFrameCallback, or seeked), because a scrub
  // keeps the video seeking most of the time and a frame is only readable once a seek has landed.
  var scrNewFrame = false;
  function scrTick() {
    C.overlays.forEach(function (o) {
      if (o.type !== "scramble" || !(o.k > 0)) return;
      if (turnMode === "video") {
        if (!vidReady || vid.readyState < 2 || (!scrNewFrame && o.src !== -1 && vid.paused)) return;
        if (!vid.paused && vid.currentTime === o.src) return;
        scrNewFrame = false; o.src = vid.currentTime; scrDraw(o, vid, performance.now());
      } else if (cvs && cur !== o.src) {
        o.src = cur; scrDraw(o, cvs, performance.now());
      }
    });
  }

  /* ---------- card layout ----------
     Cards sit beside the video, never on it (Clement, 7 Nov): a column left or right of the frame when
     the side space allows, otherwise (phones) a compact card at the screen edge, alternating sides.
     A card with a dot keeps the dot on the body, a line runs from it to the card. Positions are in
     frame pixels (the frame's left edge is 0, the screen's left edge is -fl). Run on every build. */
  function layoutCards() {
    var sw = el.stage.clientWidth, sh = el.stage.clientHeight, fw = el.frame.offsetWidth, fh = el.frame.offsetHeight;
    var fl = (sw - fw) / 2, compact = fl < 200;
    el.stage.classList.toggle("cards-compact", compact);
    var gap = compact ? 0 : 32, margin = compact ? 10 : 24, top = compact ? 64 : 24, bottom = 24;
    var cw = compact ? Math.min(160, Math.round((sw - 2 * margin) * 0.44)) : Math.min(260, Math.round(fl - gap - margin));
    C.overlays.forEach(function (o) {
      if (o.type !== "card") return;
      var right = o.side !== "l", c = o.cardNode;
      c.style.width = cw + "px";
      var ch = c.offsetHeight;
      var cx = right ? Math.min(fw + gap, sw - fl - margin - cw) : Math.max(-gap - cw, -fl + margin);
      var cy = clamp(o.y / 100 * fh, top + ch / 2, sh - bottom - ch / 2);
      c.style.left = cx + "px"; c.style.top = cy + "px";
      if (o.dotted) {
        var dx = o.x / 100 * fw, dy = o.y / 100 * fh, a = right ? dx + 7 : cx + cw, b = right ? cx : dx - 7;
        o.dotNode.style.left = dx + "px"; o.dotNode.style.top = dy + "px";
        o.lineNode.style.left = a + "px"; o.lineNode.style.top = dy + "px"; o.lineNode.style.width = Math.max(0, b - a) + "px";
      }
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
    C.overlays.forEach(function (o) {
      var live = !adult && p >= o.at && (p < o.until || o.until >= 1);
      if (o.type === "scramble") {
        var k = live ? Math.round(ramp(o.ramp, p) * 100) / 100 : 0;
        if (k !== o.k) { if (!(o.k > 0) && k > 0) o.src = -1; o.k = k; o.node.style.opacity = String(k); o.node.hidden = k <= 0; }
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
        if (o.typing) {
          var cnt = on ? Math.floor(clamp((p - from) / o.typing, 0, 1) * o.text.length) : 0;
          if (cnt !== o.typed) { o.typed = cnt; o.textNode.textContent = o.text.slice(0, cnt); }
        }
        if (o.ul) {
          var la = o.linesAt != null ? o.linesAt : from, lOn = on && p >= la;
          setOn(o.ul, "on", lOn);
          o.items.forEach(function (li, i) {
            if (o.ticks) setOn(li, "done", lOn && p >= la + (i + 1) / o.items.length * (o.ticksUntil - la));
          });
        }
      }
    });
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
    layoutCards();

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
    // The scramble as one still (no motion): the video frame at the middle of its full strength
    C.overlays.forEach(function (o) {
      if (o.type !== "scramble" || !C.video || !C.video.src) return;
      var full = o.ramp.filter(function (r) { return r[1] >= 1; }), mid = full.length ? (full[0][0] + full[full.length - 1][0]) / 2 : (o.at + o.until) / 2;
      scrInit(o); scrPattern(o);
      o.cvs.setAttribute("role", "img"); o.cvs.setAttribute("aria-label", "The avatar's refusal, scrambled like an old pay TV channel");
      var fig = document.createElement("figure"); fig.className = "sv-scramble"; fig.appendChild(o.cvs);
      $("svTurn").parentNode.parentNode.appendChild(fig);
      var v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto";
      v.addEventListener("loadedmetadata", function () {
        var pr = v.play(); if (pr && pr.then) pr.then(function () { v.pause(); }).catch(function () {});
        v.currentTime = mid * v.duration;
      }, { once: true });
      v.addEventListener("seeked", function () { scrDraw(o, v, null); }, { once: true });
      v.addEventListener("error", function () { fig.remove(); });
      v.src = C.video.src;
    });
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
  // card heights depend on the web fonts: place the cards again once they are in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutCards);

  // Gestures that hand the video back to the scroll during autoplay (see "autoplay, then scroll control")
  window.addEventListener("wheel", onGesture, { passive: true });
  window.addEventListener("touchstart", onGesture, { passive: true });
  window.addEventListener("touchmove", onGesture, { passive: true });
  window.addEventListener("keydown", function (e) {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].indexOf(e.key) >= 0) onGesture();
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
