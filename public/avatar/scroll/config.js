/*
  Everything you may want to edit lives here. Assets are pure file replacement
  (see scripts/README.md). No em dashes in copy, use commas.
*/
window.AVATAR_CONFIG = {
  // "video": a <video> scrubbed by scroll. "frames": canvas drawing WebP stills.
  MODE: "video",
  // If the video fails to load, switch to "frames" by itself.
  autoFallback: true,

  NAME: "AVA.AI",            // split in two around the head: AVA | .AI
  showConceptTag: true,      // the small "Concept mockup" tag, false removes it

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
  scenes: { hero: 80, lift: 120, reveal: 140, turn: 420 },
  turnHold: 8,               // scroll held on the first and last turn frame
  smoothing: 14,             // scrub smoothing for the turn, higher = snappier (Lenis already smooths the scroll, this only softens the video seek)
  maxSpeed: 1.75,            // ceiling on the turn playback speed, in times real time: a fast scroll never plays the turn faster than this (1.75 = 7 s video in 4 s at least)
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

  // frames mode: assets/turn-frames/frame-000.webp ... frame-(count-1).webp
  frames: { dir: "/avatar/scroll/assets/turn-frames/", prefix: "frame-", digits: 3, ext: "webp", count: 36, preload: 8 },

  copy: {
    kicker: "",                // the hero headline replaces it
    heroTitle: "Your body, your image, your choices",
    heroSubG: "Absolute freedom to create, absolute control over your image, who sees it, who sells it, and what you signed.",
    heroSubA: "Absolute freedom to create, explicit included, absolute control over your image, who sees it, who sells it, and what you signed.",
    modeGeneral: "General",
    modeAdult: "Adult 18+",
    ageQuestion: "This mode talks openly about adult content. Are you 18 or older?",
    ageYes: "I'm 18 or older",
    ageNo: "Go back",
    cue: "Scroll",
    tag: "Concept mockup",
    labelReal: "Real",
    labelAvatar: "Avatar",
    captionLeft: "Concept: one identity, one avatar",
    captionRight: "Concept: every export labelled as AI",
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

  // Hotspots. x, y in % of the media frame. at / until are turn progress, 0 to 1.
  // side is where the card sits relative to the dot.
  hotspots: [
    { title: "Identity verified",          text: "Concept: one verified person, one avatar.",      x: 40, y: 26, side: "l", at: 0.02, until: 0.18 },
    { title: "Voice control",              text: "Concept: decide how the voice is used.",         x: 48, y: 17, side: "r", at: 0.14, until: 0.34 },
    { title: "Image control",              text: "Concept: set how the avatar looks.",             x: 50, y: 11, side: "l", at: 0.30, until: 0.50 },
    { title: "AI label and C2PA signature", text: "Concept: exports labelled as AI and signed.",   x: 45, y: 50, side: "l", at: 0.48, until: 0.74 },
    { title: "View control",               text: "Concept: choose the angle and the framing.",     x: 56, y: 28, side: "r", at: 0.72, until: 0.98 }
  ]
};
