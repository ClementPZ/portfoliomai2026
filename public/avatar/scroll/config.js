/*
  Everything you may want to edit lives here. Assets are pure file replacement
  (see scripts/README.md). No em dashes in copy, use commas.
*/
window.AVATAR_CONFIG = {
  // "video": a <video> scrubbed by scroll. "frames": canvas drawing WebP stills.
  MODE: "video",
  // If the video fails to load, switch to "frames" by itself.
  autoFallback: true,

  NAME: "AVATAR",            // placeholder name, split in two around the head
  showConceptTag: true,      // the small "Concept mockup" tag, false removes it

  // Page background. "auto" samples the top corners of the turn media (video
  // first frame, or the first still in frames mode, else real.jpg), so page and
  // media match exactly after encoding. Or force a hex such as "#E9E6DF".
  bg: "auto",
  bgFallback: "#E9E6DF",

  // Width / height of the media frame. All three images and the video must share it.
  frameRatio: 2 / 3,

  // The ID photo is a crop of the full-body image, in % of the frame.
  // Aim for a crop close to 3:4 in pixels (width% * W) : (height% * H).
  idCrop: { x: 34, y: 2, w: 32, h: 27.5 },
  idWindowHeight: 0.46,      // ID photo height, as a fraction of the screen height

  // Scroll length of each scene, in screen heights x 100 (120 = 1.2 screens).
  scenes: { hero: 80, lift: 120, reveal: 140, turn: 420 },
  turnHold: 8,               // scroll held on the first and last turn frame
  smoothing: 9,              // scrub smoothing for the turn, higher = snappier
  grainMax: 0.4,            // film grain opacity reached at the end of "reveal"

  video: { src: "/avatar/scroll/assets/turn.mp4", poster: "/avatar/scroll/assets/poster.jpg" },

  // frames mode: assets/turn-frames/frame-000.webp ... frame-(count-1).webp
  frames: { dir: "/avatar/scroll/assets/turn-frames/", prefix: "frame-", digits: 3, ext: "webp", count: 36, preload: 8 },

  copy: {
    kicker: "Concept for a verified creator avatar",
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
  items: [
    { src: "/avatar/scroll/assets/items/sunglasses.webp", alt: "", x: 10, y: 15, w: 11, depth: 1.0 },
    { src: "/avatar/scroll/assets/items/top.webp",        alt: "", x: 77, y: 20, w: 12, depth: 0.7 },
    { src: "/avatar/scroll/assets/items/trousers.webp",   alt: "", x: 8,  y: 55, w: 11, depth: 0.5 },
    { src: "/avatar/scroll/assets/items/shoes.webp",      alt: "", x: 79, y: 64, w: 11, depth: 1.2 }
  ],

  // Hotspots. x, y in % of the media frame. at / until are turn progress, 0 to 1.
  // side is where the card sits relative to the dot.
  hotspots: [
    { title: "Image control",              text: "Concept: set how the avatar looks.",             x: 47, y: 9,  side: "l", at: 0.06, until: 0.36 },
    { title: "View control",               text: "Concept: choose the angle and the framing.",     x: 66, y: 40, side: "r", at: 0.24, until: 0.54 },
    { title: "Voice control",              text: "Concept: decide how the voice is used.",         x: 51, y: 13, side: "r", at: 0.42, until: 0.72 },
    { title: "Identity verified",          text: "Concept: one verified person, one avatar.",      x: 44, y: 27, side: "l", at: 0.60, until: 0.90 },
    { title: "AI label and C2PA signature", text: "Concept: exports labelled as AI and signed.",   x: 40, y: 55, side: "l", at: 0.78, until: 0.97 }
  ]
};
