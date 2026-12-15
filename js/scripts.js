(function () {
  // Map canvas coordinates to image pixels using object-fit / object-position
  function frame(img, w, h) {
    var cs = getComputedStyle(img);
    var fit = cs.objectFit;
    var iw = img.naturalWidth;
    var ih = img.naturalHeight;

    var pos = cs.objectPosition.split(" ").map(function (v) {
      return v.indexOf("%") > -1 ? parseFloat(v) / 100 : 0.5;
    });

    if (fit === "fill") {
      return {
        sx: iw / w,
        sy: ih / h,
        dx: 0,
        dy: 0,
        iw: iw,
        ih: ih,
      };
    }

    var s =
      fit === "contain" ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih);

    return {
      sx: 1 / s,
      sy: 1 / s,
      dx: (w - iw * s) * (pos[0] !== undefined ? pos[0] : 0.5),
      dy: (h - ih * s) * (pos[1] !== undefined ? pos[1] : 0.5),
      iw: iw,
      ih: ih,
    };
  }

  function init(img) {
    var CELLS = Math.max(1, +img.dataset.cells || 7);
    var MS = Math.max(1, +img.dataset.ms || 50);
    var MIX = Math.max(0, +img.dataset.mix || 2);

    if (getComputedStyle(img).objectFit === "fill") {
      img.style.objectFit = "cover";
    }

    var wrap = document.createElement("span");
    var cs = getComputedStyle(img);

    wrap.style.cssText =
      "position:relative;display:inline-block;overflow:hidden;" +
      "line-height:0;cursor:pointer;vertical-align:top;" +
      "width:" +
      img.offsetWidth +
      "px;" +
      "height:" +
      img.offsetHeight +
      "px;" +
      "border-radius:" +
      cs.borderRadius;

    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);

    var c = document.createElement("canvas");
    var x = c.getContext("2d");

    c.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;" +
      "opacity:0;pointer-events:none";

    wrap.appendChild(c);

    // Animation sequences
    var IN = [
      { n: CELLS * 3, mix: 0 },
      { n: CELLS * 2, mix: 1 },
      { n: CELLS, mix: MIX },
      { n: CELLS, mix: MIX },
      { n: CELLS, mix: MIX },
      { n: CELLS, mix: MIX },
    ];

    var OUT = [
      { n: CELLS * 2, mix: 1 },
      { n: CELLS * 3, mix: 0 },
    ];

    var timer;
    var last = null;

    function fit() {
      var d = window.devicePixelRatio || 1;

      c.width = Math.round(wrap.offsetWidth * d);
      c.height = Math.round(wrap.offsetHeight * d);

      if (last) paint(last);
    }

    // Draw shuffled pixel mosaic
    function paint(f) {
      last = f;

      var w = c.width;
      var h = c.height;
      var n = f.n;
      var cw = w / n;
      var ch = h / n;
      var m = frame(img, w, h);

      x.imageSmoothingEnabled = false;
      x.clearRect(0, 0, w, h);

      for (var j = 0; j < n; j++) {
        for (var i = 0; i < n; i++) {
          var si = i + Math.round((Math.random() * 2 - 1) * f.mix);
          var sj = j + Math.round((Math.random() * 2 - 1) * f.mix);

          si = Math.max(0, Math.min(n - 1, si));
          sj = Math.max(0, Math.min(n - 1, sj));

          var px = (si + 0.2 + Math.random() * 0.6) * cw;
          var py = (sj + 0.2 + Math.random() * 0.6) * ch;

          var ix = Math.max(0, Math.min(m.iw - 1, (px - m.dx) * m.sx));
          var iy = Math.max(0, Math.min(m.ih - 1, (py - m.dy) * m.sy));

          x.drawImage(
            img,
            Math.floor(ix),
            Math.floor(iy),
            1,
            1,
            Math.floor(i * cw),
            Math.floor(j * ch),
            Math.ceil(cw) + 1,
            Math.ceil(ch) + 1,
          );
        }
      }

      c.style.opacity = 1;
    }

    function play(seq, done) {
      clearInterval(timer);

      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        seq = seq.slice(-1);
      }

      var k = 0;

      paint(seq[k++]);

      timer = setInterval(function () {
        if (k >= seq.length) {
          clearInterval(timer);
          if (done) done();
          return;
        }

        paint(seq[k++]);
      }, MS);
    }

    function show() {
      play(IN);
    }

    function hide() {
      play(OUT, function () {
        c.style.opacity = 0;
        last = null;
      });
    }

    var hover = img.closest("[data-pixel-trigger]") || wrap;

    hover.addEventListener("mouseenter", show);
    hover.addEventListener("mouseleave", hide);

    wrap.addEventListener(
      "touchstart",
      function () {
        last ? hide() : show();
      },
      { passive: true },
    );

    fit();

    window.addEventListener("resize", fit);
  }

  function start() {
    document.querySelectorAll("img[data-pixel]").forEach(function (img) {
      if (img.dataset.pixelInitialized) return;

      if (img.complete && img.naturalWidth) {
        img.dataset.pixelInitialized = "true";
        init(img);
      } else {
        img.addEventListener(
          "load",
          function () {
            if (img.dataset.pixelInitialized) return;

            img.dataset.pixelInitialized = "true";
            init(img);
          },
          { once: true },
        );
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();

// Lenis smooth scroll
const lenis = new Lenis({
  autoRaf: true,
  lerp: 0.08,
  smoothWheel: true,
  anchors: true,
});
