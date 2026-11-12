/*
  Everything you may want to edit lives here. Assets are pure file replacement
  (see scripts/README.md). No em dashes in copy, use commas.
*/
window.AVATAR_CONFIG = {
  // "video": a <video> scrubbed by scroll. "frames": canvas drawing WebP stills.
  MODE: "video",
  // If the video fails to load, switch to "frames" by itself.
  autoFallback: true,

  NAME: "Selves",            // one line above the ID photo (Clement, 10 Nov, was AVA | .AI around the head)
  showConceptTag: false,     // the small "Concept mockup" tag, false removes it

  // Page background. "auto" samples the top corners of the turn media (video
  // first frame, or the first still in frames mode, else real.jpg), so page and
  // media match exactly after encoding. Or force a hex such as "#E9E6DF".
  bg: "auto",
  bgFallback: "#E9E6DF",

  // Width / height of the media frame. All three images and the video must share it.
  frameRatio: 3 / 4,

  // The ID photo is a crop of the full-body image, in % of the frame.
  // Aim for a crop close to 3:4 in pixels (width% * W) : (height% * H).
  idCrop: { x: 31.5, y: 1.5, w: 37, h: 36.7 },
  idWindowHeight: 0.46,      // ID photo height, as a fraction of the screen height
  idWindowHeightV: 0.40,     // same, vertical layout (phones), leaves room for the hero copy

  // Optional sharp close-up shown in the ID window at the start, then faded
  // into the full-body crop as the zoom out begins. A missing file falls back
  // to the crop alone. fade: share of the "lift" scene used by the fade.
  // null = no close-up, the intro is the crop of real.jpg zooming out (current choice, 6 Nov).
  portrait: null, // was { src: "/avatar/scroll/assets/portrait.jpg", fade: 0.3 }

  // Scroll length of each scene, in screen heights x 100 (120 = 1.2 screens).
  // reveal 0 = no real to avatar crossfade, the video starts on the real still (8 s clip of 6 Nov).
  // turn 100 = 1 screen. The scroll does not drive the 8 s clip (Clement, 10 Nov): reaching the turn
  // locks the page, the identity check runs on the first frame, the video plays at normal speed, the
  // page is released at its end. Scroll control was too fast at 250 and too slow at 600.
  scenes: { hero: 80, lift: 120, reveal: 0, turn: 100 },
  turnHold: 8,               // scroll held on the first and last turn frame
  // Seconds the video holds its first frame while the identity check runs, before it plays.
  // Overlays with clock: "hold" are timed on this hold, 0 to 1.
  idHold: 4,
  // Seconds of the automatic rewind when the reader scrolls back up after the video (page locked meanwhile).
  rewindSeconds: 1.5,
  grainMax: 0,              // film grain opacity reached at the end of "reveal", 0 = no noise (Clement, 6 Nov)

  // Dark version, shown in adult mode. One still for now (no dark turn video yet), so its scroll is
  // the intro, the zoom out and a hold. Same ratio and head position as real.jpg, idCrop is shared.
  dark: {
    src: "/avatar/scroll/assets/dark.jpg",
    alt: "Full-body photo of the AI-generated person, front view, black dress, dark studio background",
    bgFallback: "#3a3436",
    scenes: { hero: 80, lift: 120, reveal: 0, turn: 120 }
  },

  video: { src: "/avatar/scroll/assets/turn.mp4", poster: "/avatar/scroll/assets/poster.jpg" },

  // App screen shown in a phone in the closing section, 402 x 874 pt (Clement's Figma frame, 10 Nov).
  // A missing file hides the phone.
  phone: { src: "/avatar/scroll/assets/phone-screen.png", alt: "Phone screen of the Selves app, a close-up of the avatar's face under the Selves title" },

  // frames mode: assets/turn-frames/frame-000.webp ... frame-(count-1).webp
  frames: { dir: "/avatar/scroll/assets/turn-frames/", prefix: "frame-", digits: 3, ext: "webp", count: 36, preload: 8, seconds: 8 }, // seconds: play length in frames mode

  copy: {
    kicker: "",                // the hero headline replaces it
    heroTitle: "Me, my selves, AI",
    heroSubG: "Verify your identity, generate your avatar, and create with absolute control",
    heroSubA: "Verify your identity, generate your avatar, and create with absolute freedom and control",
    modeGeneral: "General",
    modeAdult: "Adult 18+",
    ageQuestion: "This mode talks openly about adult content. Are you 18 or older?",
    ageYes: "I'm 18 or older",
    ageNo: "Go back",
    cue: "Scroll",
    tag: "Concept mockup",
    labelReal: "",             // empty = hidden (removed, Clement 6 Nov)
    labelAvatar: "",
    captionLeft: "",
    captionRight: "",
    closingTitle: "Your image, under your control.",
    closingBody: "A concept for an avatar owned by the person it looks like. This page generates nothing.",
    button: "Request access",
    buttonDone: "This is a mockup, nothing was sent.",
    footer: "Visual mockup. The product does not generate anything yet. Images and video on this page are placeholders until replaced."
  },

  // Floating items, optional. x, y in % of the screen, w in % of screen width,
  // depth sets the parallax drift. A missing image is simply skipped.
  // Empty on purpose (Clement, 6 Nov): the floating icons are removed, the icons come back as the
  // steps of the stepper (identity, image, voice, view, AI label), not as decoration.
  items: [],

  // Overlays, the elements drawn over and beside the video (scenario of 6 Nov, section 4). at / until
  // are the progress of the video, 0 to 1 (t / 8 s for the current clip), and follow the frame on
  // screen. clock: "hold" times an overlay on the identity hold instead (0 to 1 of idHold), it ends
  // when the video starts. x, y are in % of the media frame. POSITIONS ARE PROVISIONAL. One card at a time.
  // size: scale of the text, padding and width (1.5 = 1.5x, Clement 10 Nov), width capped by free space.
  //  card: title, text, optional lines (ticks: true checks them one by one from linesAt to ticksUntil).
  //        The card sits beside the video on its side ("l" or "r"), or over its centre ("c"), at height y: a column
  //        outside the frame on wide screens, a compact card at the screen edge on phones. With a scan
  //        the card also has a dot on the body at x, y and a line to it. typing: share of the video used
  //        to type the text, 0 = shown whole. scan: a sweep around the dot from at to scan.until (w, h
  //        in % of the frame), the dot, line and card then appear at cardAt.
  //  scramble: old scrambled TV channel over the frame, opacity follows ramp, [progress, strength].
  //  claim: "before" + the current word + "after", the word swaps at each words[].from.
  // Not shown in the adult (dark) version.
  overlays: [
    // Timed on the 8 s clip of 6 Nov (p = t / 8 s): mask to 1.2 s, face 2 s, copies 2.3 to 3.4 s,
    // thinker 3.7 to 4.4 s, doubt 4.7 s, black top 4.92 to 6.06 s (arms crossed about 5.3 to 5.9 s),
    // dressed 6.08 s, drone 6.3 to 8 s (frame by frame, 7 Nov).
    // On the 4 s hold (clock "hold"): scan 0.1 to 0.6 s, card 0.6 s, ticks 1 to 3.4 s, all checked 0.6 s,
    // then the video starts with the mask throw (Clement, 10 Nov).
    { id: "identity", type: "card", clock: "hold", size: 1.5, at: 0.02, until: 1, x: 50, y: 16, side: "r",
      scan: { until: 0.15, w: 26, h: 13 }, cardAt: 0.15, typing: 0.08,
      title: "Identity check", text: "Verifying...",
      lines: ["ID card", "Proof of life", "Face recognition"], ticks: true, linesAt: 0.25, ticksUntil: 0.85 },
    { id: "available", type: "card", size: 1.5, at: 0.30, until: 0.55, y: 15, side: "l",
      title: "Be more available", text: "",
      lines: ["Schedule posts", "Join a trend"], ticks: false },
    { id: "using", type: "card", size: 2, at: 0.58, until: 0.77, y: 50, side: "c",
      title: "Who is using your image right now? \u{1F631}", text: "" },
    // Full strength 4.87 to 6.07 s (p x 8 s), the black top is on screen 4.92 to 6.06 s (frame by frame, 7 Nov)
    { id: "scramble", type: "scramble", at: 0.575, until: 0.775,
      ramp: [[0.575, 0], [0.609, 1], [0.759, 1], [0.775, 0]] },
    { id: "consent", type: "card", size: 1.5, at: 0.77, until: 0.83, y: 17, side: "l",
      title: "With your consent.", text: "Or not at all." },
    // bottom: % of the frame height from the bottom edge. The line is unveiled from below between
    // at and reveal, as the drone pulls back, then the word swaps at each words[].from. The first
    // swap waits for the line to be fully up, so "body" is read whole (7 Nov).
    { id: "claim", type: "claim", size: 1.5, at: 0.83, until: 1, x: 50, bottom: 6, reveal: 0.86,
      before: "Your ", after: ", your choice.",
      words: [{ text: "body", from: 0.83 }, { text: "face", from: 0.89 }, { text: "voice", from: 0.93 }, { text: "content", from: 0.97 }] }
  ]
};
