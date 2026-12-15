(function () {
  function init(img) {
    var MAX = +img.dataset.max || 20,
      STEPS = +img.dataset.steps || 5,
      MS = +img.dataset.ms || 45;

    var wrap = document.createElement("span");
    var cs = getComputedStyle(img);
    wrap.style.cssText =
      "position:relative;display:inline-block;overflow:hidden;line-height:0;cursor:pointer;" +
      "width:" +
      img.offsetWidth +
      "px;height:" +
      img.offsetHeight +
      "px;border-radius:" +
      cs.borderRadius;

    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);

    var c = document.createElement("canvas"),
      x = c.getContext("2d");
    var t = document.createElement("canvas"),
      tx = t.getContext("2d");

    c.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;opacity:0";
    wrap.appendChild(c);

    var sizes = [1];
    for (var i = 1; i <= STEPS; i++) {
      sizes.push(Math.max(2, Math.round(MAX * Math.pow(i / STEPS, 1.6))));
    }

    var level = 0,
      target = 0,
      timer;

    function fit() {
      var d = window.devicePixelRatio || 1;
      c.width = wrap.offsetWidth * d;
      c.height = wrap.offsetHeight * d;
      draw();
    }

    function draw() {
      c.style.opacity = level ? 1 : 0;
      if (!level) return;

      var px = sizes[level] * (window.devicePixelRatio || 1),
        w = c.width,
        h = c.height;

      t.width = Math.ceil(w / px);
      t.height = Math.ceil(h / px);

      tx.drawImage(img, 0, 0, t.width, t.height);
      x.imageSmoothingEnabled = false;
      x.clearRect(0, 0, w, h);
      x.drawImage(
        t,
        0,
        0,
        t.width,
        t.height,
        0,
        0,
        t.width * px,
        t.height * px,
      );
    }

    function go(to) {
      target = to;
      clearInterval(timer);

      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        level = to;
        return draw();
      }

      timer = setInterval(function () {
        if (level === target) return clearInterval(timer);
        level += level < target ? 1 : -1;
        draw();
      }, MS);
    }

    wrap.addEventListener("mouseenter", function () {
      go(STEPS);
    });

    wrap.addEventListener("mouseleave", function () {
      go(0);
    });

    wrap.addEventListener(
      "touchstart",
      function () {
        go(level ? 0 : STEPS);
      },
      { passive: true },
    );

    fit();
    window.addEventListener("resize", fit);
  }

  function start() {
    document.querySelectorAll("img[data-pixel]").forEach(function (img) {
      if (img.complete && img.naturalWidth) init(img);
      else
        img.addEventListener(
          "load",
          function () {
            init(img);
          },
          { once: true },
        );
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
