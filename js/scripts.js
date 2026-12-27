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

// скролл ленты из любой точки страницы
const content = document.querySelector(".content");

window.addEventListener(
  "wheel",
  (event) => {
    // над самой лентой работает обычный скролл, ctrl + колесо — это зум
    if (event.ctrlKey || content.contains(event.target)) return;

    event.preventDefault();
    // некоторые браузеры отдают прокрутку в строках, а не в пикселях
    const step = event.deltaMode === 1 ? 16 : 1;
    content.scrollTop += event.deltaY * step;
  },
  { passive: false },
);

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
