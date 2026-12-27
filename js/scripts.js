// выбор категории в шапке
const categoryLinks = document.querySelectorAll(".navbar-links a");

categoryLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    categoryLinks.forEach((item) => {
      item.classList.toggle("active", item === link);
    });
  });
});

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
