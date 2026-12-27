// бесконечная зеркальная волна по слову PHOENIX
(() => {
  // ===== настройки =====
  const BACKGROUND = "#F200A2";
  const COLOR = "#FFFFFF";
  const POWER = 1.9;     // сила: больше 1 — появляется зеркало
  const LENGTH = 0.7;    // расстояние между волнами, доля ширины слова
  const DURATION = 2.4;  // через сколько секунд приходит следующая волна

  const W = 800, H = 500, Q = 2; // Q — запас чёткости для экранов Retina
  const canvas = document.querySelector(".phoenix-wave");
  canvas.width = W * Q;
  canvas.height = H * Q;
  const gl = canvas.getContext("webgl");

  // контуры слова PHOENIX, набранного phoenix-a (сам шрифт на сайт не выкладываем)
  const LEFT = 64.58;
  const WORD_WIDTH = 670.84;
  const WORD =
    "M64.58 304.17H76.98V260.77H139.75C146.57 260.77 152.15 255.19 152.15 248.37V208.07H139.75V195.67H64.58ZM76.98 208.07H139.75V248.37H76.98ZM254.61 304.17H267.01V195.67H254.61V239.07H170.75V195.67H158.35V304.17H170.75V251.47H254.61ZM375.67 208.07V195.67H285.61C278.79 195.67 273.21 201.25 273.21 208.07V291.77H285.61V304.17H375.67V291.77H285.61V208.07ZM375.67 291.77H388.06V208.07H375.67ZM474.24 208.07V195.67H406.66C399.84 195.67 394.26 201.25 394.26 208.07V304.17H474.24V291.77H406.66V251.47H474.24V239.07H406.66V208.07ZM579.64 304.17H592.04V195.67H579.64V260.77H536.25V208.07C536.25 201.25 530.66 195.67 523.85 195.67H492.84V208.07H523.85V260.77C523.85 267.59 529.42 273.17 536.25 273.17H579.64ZM480.44 304.17H492.84V208.07H480.44ZM627.69 304.33V195.67H615.29V304.33ZM663.19 260.77H686.91V271H663.19C656.37 271 650.79 276.58 650.79 283.4V304.17H663.19V283.4H723.02V304.17H735.42V283.4C735.42 276.58 729.84 271 723.02 271H699.31V260.77H723.02C729.84 260.77 735.42 255.19 735.42 248.37V195.67H723.02V248.37H663.19V195.67H650.79V248.37C650.79 255.19 656.37 260.77 663.19 260.77Z";

  // обычное слово, нарисованное один раз
  function drawText() {
    const src = document.createElement("canvas");
    src.width = W * Q * 2;
    src.height = H * Q;
    const t = src.getContext("2d");
    t.scale(Q * 2, Q);
    t.fillStyle = BACKGROUND;
    t.fillRect(0, 0, W, H);
    t.fillStyle = COLOR;
    t.fill(new Path2D(WORD));
    return src;
  }

  const VERT = `
  attribute vec2 p; varying vec2 uv;
  void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

  // для каждой точки экрана решаем, какую точку текста показать
  const FRAG = `
  precision highp float;
  varying vec2 uv; uniform sampler2D img; uniform float phase, left, width;
  void main() {
    vec4 sum = vec4(0.);
    for (int i = 0; i < 8; i++) {
      float x = uv.x * ${W}. + (float(i) - 3.5) / 8. / ${Q}.;
      float k = 6.2831853 / (width * ${LENGTH.toFixed(3)});
      // к краям слова волна затихает, поэтому первая и последняя буквы держат границы
      float edge = smoothstep(0., .3, (x - left) / width) * smoothstep(0., .3, (left + width - x) / width);
      float shift = ${POWER.toFixed(3)} / k * edge * sin(k * (x - left) - phase);
      sum += texture2D(img, vec2((x - shift) / ${W}., uv.y));
    }
    gl_FragColor = sum / 8.;
  }`;

  function shader(type, code) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  let uPhase;
  function setup() {
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawText());
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    uPhase = gl.getUniformLocation(prog, "phase");
    gl.uniform1f(gl.getUniformLocation(prog, "left"), LEFT);
    gl.uniform1f(gl.getUniformLocation(prog, "width"), WORD_WIDTH);
  }

  // p от 0 до 1 — один период. Волна бесконечная, поэтому начала и конца у неё нет.
  function draw(p) {
    gl.uniform1f(uPhase, p * Math.PI * 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  if (gl) {
    setup();
    requestAnimationFrame(function frame(ms) {
      draw((ms / 1000 / DURATION) % 1);
      requestAnimationFrame(frame);
    });
  }
})();
