const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const maybeBtn = document.getElementById("maybeBtn");
const buttons = document.getElementById("buttons");
const result = document.getElementById("result");
const card = document.getElementById("card");

const slideImg = document.getElementById("slideImg");
const dotsEl = document.getElementById("dots");
const meImg = document.getElementById("gif");

// Your slideshow gifs/images
const photos = [
  "./assets/dancing_office.gif",
  "./assets/thumbs_up.gif",
  "./assets/shaq.gif",
  "./assets/much_better.gif",
];

// What to show if she clicks "No"
const noImage = "./assets/f_u.png"; // <- change filename to whatever you have

let slideIndex = 0;
let slideTimer = null;

/* ---------------------------
   ARM TRICKS ONLY AFTER FIRST CLICK
   IMPORTANT: use capture so it runs even if button click stops propagation
---------------------------- */
let armed = false;

function armTricksOnce() {
  if (armed) return;
  armed = true;
  startMaybeRunawayLogic();
}

// Capture phase ensures this fires BEFORE any stopPropagation in button handlers
window.addEventListener("click", armTricksOnce, { once: true, capture: true });

/* ---------------------------
   MAYBE BUTTON
   - Starts inline (normal layout)
   - After arming + mouse gets near button cluster: becomes fixed + follows cursor
---------------------------- */
maybeBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation(); // keep it non-clickable if you want
});

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function isCursorNearButtonArea(mouseX, mouseY) {
  const area = buttons.getBoundingClientRect();
  const padding = 120;

  return (
    mouseX >= area.left - padding &&
    mouseX <= area.right + padding &&
    mouseY >= area.top - padding &&
    mouseY <= area.bottom + padding
  );
}

let maybeFloating = false;

// current (animated) position
let mx = 0, my = 0;

// target position
let tx = 0, ty = 0;

let rafId = null;

function startMaybeRunawayLogic() {
  window.addEventListener(
    "mousemove",
    (e) => {
      if (!isCursorNearButtonArea(e.clientX, e.clientY)) return;

      if (!maybeFloating) {
        maybeFloating = true;
        maybeBtn.classList.add("floating");

        tx = e.clientX + 12;
        ty = e.clientY + 12;
        mx = tx;
        my = ty;

        maybeBtn.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

        if (!rafId) rafId = requestAnimationFrame(tick);
        return;
      }

      setTargetNearCursor(e.clientX, e.clientY);
    },
    { passive: true }
  );
}

function setTargetNearCursor(mouseX, mouseY) {
  const offsetX = 12;
  const offsetY = 12;

  const dx = mx - mouseX;
  const dy = my - mouseY;
  const dist = Math.hypot(dx, dy);

  let px = mouseX + offsetX;
  let py = mouseY + offsetY;

  if (dist < 90) {
    const push = 140;
    const ux = dx / (dist || 1);
    const uy = dy / (dist || 1);
    px += ux * push;
    py += uy * push;
  }

  const rect = maybeBtn.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;

  tx = clamp(px, 8, window.innerWidth - w - 8);
  ty = clamp(py, 8, window.innerHeight - h - 8);
}

function tick() {
  const ease = 0.18; // increase for snappier, decrease for smoother

  mx += (tx - mx) * ease;
  my += (ty - my) * ease;

  maybeBtn.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

  rafId = requestAnimationFrame(tick);
}

/* ---------------------------
   HELPERS to show result area
---------------------------- */
function showResultWithSingleImage(src, titleText, subtitleText) {
  buttons.classList.add("hidden");
  result.classList.remove("hidden");
  meImg.classList.add("hidden");

  if (slideTimer) clearInterval(slideTimer);
  dotsEl.innerHTML = "";
  slideImg.src = src;

  const h2 = result.querySelector("h2");
  const sub = result.querySelector(".sub");
  if (h2 && titleText) h2.textContent = titleText;
  if (sub && subtitleText) sub.textContent = subtitleText;

  card.animate(
    [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }],
    { duration: 420, easing: "ease-out" }
  );
}

function showResultWithSlideshow() {
  buttons.classList.add("hidden");
  result.classList.remove("hidden");

  dotsEl.innerHTML = "";
  photos.forEach((_, i) => {
    const d = document.createElement("div");
    d.className = "dot" + (i === 0 ? " active" : "");
    dotsEl.appendChild(d);
  });

  slideIndex = 0;
  slideImg.src = photos[slideIndex];

  if (slideTimer) clearInterval(slideTimer);
  slideTimer = setInterval(() => {
    slideIndex = (slideIndex + 1) % photos.length;
    slideImg.src = photos[slideIndex];

    [...dotsEl.children].forEach((d, i) => {
      d.classList.toggle("active", i === slideIndex);
    });
  }, 2000);

  card.animate(
    [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }],
    { duration: 420, easing: "ease-out" }
  );
}

/* ---------------------------
   YES / NO CLICKS
---------------------------- */
yesBtn.addEventListener("click", (e) => {
  // allow arming even if you later add stopPropagation anywhere
  armTricksOnce();
  showResultWithSlideshow();
});

noBtn.addEventListener("click", (e) => {
  // IMPORTANT: do NOT stop propagation (but even if you did, capture arming covers it)
  e.preventDefault();

  armTricksOnce();

  showResultWithSingleImage(
    noImage,
    "Ouch 😭",
    "Okay cool...Right back at ya. I’ll pretend I didn’t see that😤😤"
  );
});
