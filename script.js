// ---------------- PALETES ----------------
const PALETA_NORMAL = {
  cos: "#FFB703",
  accent: "#FB8500",
  detall: "#8ECAE6",
  aura: "#023047",
};

const PALETA_ALERTA = {
  cos: "#D00000",
  accent: "#DC2F02",
  detall: "#FAA307",
  aura: "#370617",
};

let paleta = { ...PALETA_NORMAL };

// ---------------- CRIATURA ----------------
let x, y, vx, vy;
let midaBase = 60;
let midaActual = 60;
let formaCriatura = 0; // 0 raia, 1 medusa, 2 peix

// true = ha tocat paret i està en versió clara/gran
let modeClar = false;

// Alerta quan xoca amb el tiburó
let alertaFins = 0;

// ---------------- TIBURÓ ----------------
let tibX, tibY;
let tibW = 200;
let tibH = 90;
let tibRadio = 85;

// ---------------- FONS ----------------
let bombolles = [];
let alguesX = [];
let sangBursts = [];
let sparkles = [];

// ---------------- CONTROLS HTML (creats des de JS) ----------------
let slider, sliderLabel, changeBtn;

// ==================================================
// SETUP
// ==================================================
function setup() {
  // ---------- CREACIÓ INTERFÍCIE AMB JS ----------
  createUI();

  // Canvas
  const canvas = createCanvas(750, 450);
  canvas.parent("canvas-wrapper");

  // posició / velocitat inicial
  x = width * 0.25;
  y = height * 0.5;
  vx = 3;
  vy = 2;

  // tiburó
  tibX = width * 0.75;
  tibY = height * 0.55;

  // bombolles
  for (let i = 0; i < 35; i++) {
    bombolles.push({
      x: random(width),
      y: random(height),
      r: random(5, 13),
      speed: random(0.4, 1.2),
      phase: random(TWO_PI),
    });
  }

  // algues
  for (let i = 0; i < 10; i++) {
    alguesX.push(random(width));
  }

  // slider frameRate
  slider.input(() => {
    frameRate(Number(slider.value()));
    sliderLabel.html(
      `Ritme de l'animació (frameRate): ${slider.value()} FPS`
    );
  });
  frameRate(Number(slider.value()));

  // botó canvi criatura
  changeBtn.mousePressed(() => {
    formaCriatura = (formaCriatura + 1) % 3;
    midaActual *= 1.05; // petit feedback
  });
}

// crear tota la UI i estils de la pàgina des de JS
function createUI() {
  // estil bàsic del body
  document.body.style.margin = "0";
  document.body.style.padding = "0";
  document.body.style.boxSizing = "border-box";
  document.body.style.fontFamily =
    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  document.body.style.background =
    "radial-gradient(circle at top, #02101f 0%, #01040a 55%, #000104 100%)";
  document.body.style.color = "#f5f5f5";
  document.body.style.minHeight = "100vh";
  document.body.style.display = "flex";
  document.body.style.justifyContent = "center";
  document.body.style.alignItems = "center";

  // contenidor principal
  const main = createDiv();
  main.id("main");
  main.style("width", "90%");
  main.style("max-width", "900px");
  main.style("text-align", "center");
  main.parent(document.body);

  const h1 = createElement("h1", "CRIATURA CINEMÀTICA MARINA");
  h1.parent(main);
  h1.style("font-size", "1.9rem");
  h1.style("margin-bottom", "1rem");
  h1.style("letter-spacing", "0.08em");
  h1.style("text-transform", "uppercase");

  // caixa controls
  const controls = createDiv();
  controls.id("controls");
  controls.parent(main);
  controls.style("margin-bottom", "1rem");
  controls.style("background", "rgba(2,10,25,0.9)");
  controls.style("border-radius", "12px");
  controls.style("padding", "0.75rem 1rem 1rem");
  controls.style("border", "1px solid rgba(255,255,255,0.08)");

  sliderLabel = createSpan("Ritme de l'animació (frameRate): 40 FPS");
  sliderLabel.parent(controls);
  sliderLabel.style("display", "block");
  sliderLabel.style("font-size", "0.9rem");
  sliderLabel.style("margin-bottom", "0.4rem");

  slider = createSlider(10, 60, 40, 1);
  slider.parent(controls);
  slider.style("width", "60%");
  slider.style("margin-right", "0.5rem");

  changeBtn = createButton("Canvia criatura marina");
  changeBtn.parent(controls);
  changeBtn.style("padding", "0.4rem 0.9rem");
  changeBtn.style("border-radius", "999px");
  changeBtn.style("border", "1px solid rgba(255,255,255,0.15)");
  changeBtn.style("background", "rgba(10,120,180,0.9)");
  changeBtn.style("color", "#f5f5f5");
  changeBtn.style("font-size", "0.85rem");
  changeBtn.style("cursor", "pointer");

  const hint = createP(
    "Slider: canvia la velocitat. Botó: Raia / Medusa / Peix.<br>Quadre delimitador: canvia a versió clara i gran / torna a estat original.<br>Tiburó: sang + paleta vermella i sacsejada durant 3s."
  );
  hint.parent(controls);
  hint.style("margin-top", "0.4rem");
  hint.style("font-size", "0.8rem");
  hint.style("opacity", "0.7");

  // wrapper perquè el canvas tingui ombra, etc.
  const wrapper = createDiv();
  wrapper.id("canvas-wrapper");
  wrapper.parent(main);
  wrapper.style("display", "flex");
  wrapper.style("justify-content", "center");
  wrapper.style("margin-top", "0.5rem");
}

// ==================================================
// DRAW
// ==================================================
function draw() {
  // sacsejada global mentre dura l'alerta del tiburó
  let shakeX = 0;
  let shakeY = 0;
  if (millis() < alertaFins) {
    const intensity = 6;
    shakeX = random(-intensity, intensity);
    shakeY = random(-intensity, intensity);
  }

  push();
  translate(shakeX, shakeY);

  dibuixarFons();
  dibuixarMarc();
  dibuixarTiburo();

  mouCriatura();
  colisioBordes(); // quadre delimitador = canvas
  colisioTiburo();

  actualitzarEstat();

  dibuixarSang();
  dibuixarSparkles();
  dibuixarCriatura();

  pop();
}

// ==================================================
// FONS
// ==================================================
function dibuixarFons() {
  background(4, 16, 38); // neteja

  // sorra
  noStroke();
  fill(35, 24, 12, 235);
  rect(0, height - 70, width, 70);

  // algues
  for (let xAlg of alguesX) {
    dibuixarAlga(xAlg, height - 70);
  }

  // bombolles
  noStroke();
  fill(190, 230, 255, 120);
  for (let b of bombolles) {
    ellipse(b.x, b.y, b.r);
    b.y -= b.speed;
    b.x += sin(frameCount * 0.02 + b.phase) * 0.4;
    if (b.y + b.r < 0) {
      b.y = height + random(20, 80);
      b.x = random(width);
    }
  }
}

function dibuixarAlga(xBase, yBase) {
  push();
  translate(xBase, yBase);
  let alt = 90;
  noFill();
  stroke(30, 150, 100, 220);
  strokeWeight(4);
  beginShape();
  for (let yy = 0; yy < alt; yy += 8) {
    let off = sin(frameCount * 0.03 + yy * 0.12 + xBase * 0.05) * 5;
      vertex(off, -yy);
  }
  endShape();
  pop();
}

// Marc visible de la mida del canvas
function dibuixarMarc() {
  noFill();
  stroke(30, 80, 130, 120);
  strokeWeight(3);
  rect(6, 6, width - 12, height - 12, 18);
}

// ==================================================
// TIBURÓ (ulls que segueixen la criatura)
// ==================================================
function dibuixarTiburo() {
  push();
  translate(tibX, tibY);

  // cos
  noStroke();
  fill(18, 32, 55);
  beginShape();
  vertex(-tibW * 0.45, 0);
  bezierVertex(-tibW * 0.25, -tibH * 0.55, tibW * 0.3, -tibH * 0.45, tibW * 0.45, 0);
  bezierVertex(tibW * 0.3, tibH * 0.45, -tibW * 0.25, tibH * 0.55, -tibW * 0.45, 0);
  endShape(CLOSE);

  // cua
  fill(12, 22, 40);
  beginShape();
  vertex(tibW * 0.45, 0);
  vertex(tibW * 0.7, -tibH * 0.3);
  vertex(tibW * 0.7, tibH * 0.3);
  endShape(CLOSE);

  // aleta dorsal
  fill(12, 22, 40);
  beginShape();
  vertex(-tibW * 0.25, -tibH * 0.3);
  vertex(tibW * 0.1, -tibH * 0.7);
  vertex(tibW * 0.08, -tibH * 0.37);
  endShape(CLOSE);

  // ull fix
  let eyeCx = tibW * -0.2;
  let eyeCy = -tibH * 0.1;
  fill(255);
  ellipse(eyeCx, eyeCy, 12, 12);

  // pupil·la que mira cap a la criatura
  let dx = x - tibX;
  let dy = y - tibY;
  let angle = atan2(dy, dx);
  let offset = 4;
  let pupilX = eyeCx + cos(angle) * offset;
  let pupilY = eyeCy + sin(angle) * offset;

  fill(60, 5, 5);
  ellipse(pupilX, pupilY, 5, 5);

  pop();
}

// ==================================================
// MOVIMENT
// ==================================================
function mouCriatura() {
  x += vx;
  y += vy;
}

// ==================================================
// COL·LISIONS AMB EL QUADRE DELIMITADOR (canvas)
// rebot + toggle color clar/original + purpurina
// ==================================================
function colisioBordes() {
  let r = midaActual / 2;
  let haXocat = false;

  if (x - r < 0) {
    x = r;
    vx = abs(vx);
    haXocat = true;
  } else if (x + r > width) {
    x = width - r;
    vx = -abs(vx);
    haXocat = true;
  }

  if (y - r < 0) {
    y = r;
    vy = abs(vy);
    haXocat = true;
  } else if (y + r > height) {
    y = height - r;
    vy = -abs(vy);
    haXocat = true;
  }

  if (haXocat) {
    modeClar = !modeClar; // canvia fins que torni a tocar la paret
    crearSparkles(x, y);
  }
}

// ==================================================
// COL·LISIÓ AMB EL TIBURÓ
// ==================================================
function colisioTiburo() {
  if (millis() < alertaFins) return; // encara en mode vermell

  let d = dist(x, y, tibX, tibY);
  if (d < midaActual / 2 + tibRadio) {
    let dx = x - tibX;
    let dy = y - tibY;
    let angle = atan2(dy, dx);

    let nx = cos(angle);
    let ny = sin(angle);

    // evita sortida gairebé vertical
    if (abs(nx) < 0.3) {
      nx = 0.3 * (nx >= 0 ? 1 : -1);
      let len = sqrt(nx * nx + ny * ny);
      nx /= len;
      ny /= len;
    }

    let marge = 10;
    let distTotal = midaActual / 2 + tibRadio + marge;
    x = tibX + nx * distTotal;
    y = tibY + ny * distTotal;

    let speed = 4;
    vx = nx * speed;
    vy = ny * speed;

    alertaFins = millis() + 3000; // 3 segons en vermell
    sangBursts.push({ x: x, y: y, start: millis() });
  }
}

// ==================================================
// ESTAT: color i mida segons paret / tiburó
// ==================================================
function actualitzarEstat() {
  // 1) Prioritat: alerta vermella per xoc amb tiburó
  if (millis() < alertaFins) {
    paleta = { ...PALETA_ALERTA };
    midaActual = midaBase;
    return;
  }

  // 2) Sinó, color i mida segons si ha tocat la paret
  if (modeClar) {
    paleta = aclarirPaleta(PALETA_NORMAL, 0.4);
    midaActual = midaBase * 1.35;
  } else {
    paleta = { ...PALETA_NORMAL };
    midaActual = midaBase;
  }
}

// ==================================================
// SANG (tiburó)
// ==================================================
function dibuixarSang() {
  for (let i = sangBursts.length - 1; i >= 0; i--) {
    let s = sangBursts[i];
    let t = millis() - s.start;
    if (t > 800) {
      sangBursts.splice(i, 1);
      continue;
    }
    let p = t / 800;
    let r = 40 * p;
    noFill();
    stroke(200, 0, 0, 200 * (1 - p));
    strokeWeight(4 * (1 - p));
    ellipse(s.x, s.y, r * 2, r * 1.5);
  }
}

// ==================================================
// PURPURINA (parets)
// ==================================================
function crearSparkles(cx, cy) {
  const n = 20;
  for (let i = 0; i < n; i++) {
    let angle = random(TWO_PI);
    let speed = random(1, 3);
    sparkles.push({
      x: cx,
      y: cy,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      life: 1.0,
    });
  }
}

function dibuixarSparkles() {
  for (let i = sparkles.length - 1; i >= 0; i--) {
    let s = sparkles[i];
    s.x += s.vx;
    s.y += s.vy;
    s.life -= 0.03;

    if (s.life <= 0) {
      sparkles.splice(i, 1);
      continue;
    }

    let alpha = 255 * s.life;
    noStroke();
    fill(
      red(PALETA_NORMAL.detall),
      green(PALETA_NORMAL.detall),
      blue(PALETA_NORMAL.detall),
      alpha
    );
    ellipse(s.x, s.y, 4, 4);
  }
}

// ==================================================
// CRIATURA (3 FORMES)
// ==================================================
function dibuixarCriatura() {
  push();
  translate(x, y);
  let s = midaActual / 60;

  if (formaCriatura === 0) {
    // RAIA
    noStroke();
    fill(colorAmbAlpha(paleta.aura, 70));
    ellipse(0, 0, 120 * s, 80 * s);

    fill(colorAmbAlpha(paleta.cos, 255));
    ellipse(0, 0, 90 * s, 55 * s);

    fill(paleta.accent);
    ellipse(30 * s, -5 * s, 45 * s, 35 * s);

    fill(paleta.aura);
    ellipse(35 * s, -7 * s, 16 * s, 16 * s);
    fill(255);
    ellipse(37 * s, -8 * s, 7 * s, 7 * s);

    fill(paleta.detall);
    beginShape();
    vertex(-15 * s, -5 * s);
    vertex(-45 * s, -20 * s);
    vertex(-15 * s, 10 * s);
    endShape(CLOSE);

    fill(255, 255, 255, 90);
    triangle(-35 * s, 5 * s, -55 * s, 0, -35 * s, -5 * s);
  } else if (formaCriatura === 1) {
    // MEDUSA
    noStroke();
    fill(colorAmbAlpha(paleta.cos, 240));
    arc(0, 0, 95 * s, 70 * s, PI, TWO_PI, CHORD);

    fill(colorAmbAlpha(paleta.detall, 120));
    ellipse(0, -5 * s, 110 * s, 50 * s);

    stroke(paleta.detall);
    strokeWeight(3 * s);
    noFill();
    let n = 6;
    for (let i = 0; i < n; i++) {
      let offX = map(i, 0, n - 1, -35 * s, 35 * s);
      beginShape();
      for (let yy = 0; yy <= 55 * s; yy += 8 * s) {
        let wave = sin(frameCount * 0.05 + yy * 0.12 + i) * 6 * s;
        vertex(offX + wave, yy + 10 * s);
      }
      endShape();
    }

    noStroke();
    fill(paleta.aura);
    ellipse(-10 * s, -10 * s, 12 * s, 12 * s);
    ellipse(10 * s, -10 * s, 12 * s, 12 * s);
    fill(250);
    ellipse(-8 * s, -11 * s, 5 * s, 5 * s);
    ellipse(12 * s, -11 * s, 5 * s, 5 * s);
  } else if (formaCriatura === 2) {
    // PEIX
    noStroke();
    fill(colorAmbAlpha(paleta.cos, 255));
    ellipse(0, 0, 95 * s, 50 * s);

    fill(paleta.accent);
    triangle(-45 * s, 0, -70 * s, 20 * s, -70 * s, -20 * s);

    fill(paleta.detall);
    beginShape();
    vertex(-10 * s, -25 * s);
    vertex(10 * s, -40 * s);
    vertex(30 * s, -25 * s);
    endShape(CLOSE);

    beginShape();
    vertex(-10 * s, 25 * s);
    vertex(10 * s, 40 * s);
    vertex(30 * s, 25 * s);
    endShape(CLOSE);

    fill(paleta.aura);
    ellipse(25 * s, -5 * s, 14 * s, 14 * s);
    fill(240);
    ellipse(27 * s, -6 * s, 5 * s, 5 * s);
  }

  pop();
}

// ==================================================
// HELPERS COLOR
// ==================================================
function colorAmbAlpha(colInput, a) {
  let c = color(colInput);
  return color(red(c), green(c), blue(c), a);
}

function aclarirColor(colInput, factor) {
  let c = color(colInput);
  let r = lerp(red(c), 255, factor);
  let g = lerp(green(c), 255, factor);
  let b = lerp(blue(c), 255, factor);
  return color(r, g, b);
}

function aclarirPaleta(base, factor) {
  return {
    cos: aclarirColor(base.cos, factor),
    accent: aclarirColor(base.accent, factor),
    detall: aclarirColor(base.detall, factor),
    aura: aclarirColor(base.aura, factor),
  };
}
