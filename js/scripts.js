const lenis = new Lenis({
  wrapper: document.querySelector(".container"),
  content: document.querySelector(".content"),
  smoothWheel: true,
  lerp: 0.1,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);
s;
