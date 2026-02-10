const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const maybeBtn = document.getElementById("maybeBtn");
const buttons = document.getElementById("buttons");
const result = document.getElementById("result");
const card = document.getElementById("card");

const slideImg = document.getElementById("slideImg");
const dotsEl = document.getElementById("dots");

// ---- CONFIG: put your photos in /assets and rename here ----
const photos = [
  "./assets/dancing_office.gif",
  "./assets/thumbs_up.gif",
  "./assets/shaq.gif",
  "./assets/much_better.gif",
];

let slideIndex = 0;
let slideTimer = null;

// No button: disabled (also blocks click in JS just in case)
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
});

// Maybe button: never clickable
maybeBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
});

// Make "Maybe" run away when mouse gets near it
function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function moveMaybeAway(mouseX, mouseY) {
  const area = buttons.getBoundingClientRect();
  const btn = maybeBtn.getBoundingClientRect();

  // Mouse coords relative to buttons container
  const x = mouseX - area.left;
  const y = mouseY - area.top;

  // Button center relative to container
  const bx = (btn.left - area.left) + btn.width / 2;
  const by = (btn.top - area.top) + btn.height / 2;

  // Distance from mouse to button center
  const dx = bx - x;
  const dy = by - y;
  const dist = Math.hypot(dx, dy);

  // Only run when mouse is close
  const trigger = 120;
  if (dist > trigger) return;

  // Push direction (away from mouse)
  const push = 70;
  const ux = dx / (dist || 1);
  const uy = dy / (dist || 1);

  let newLeft = (btn.left - area.left) + ux * push;
  let newTop  = (btn.top  - area.top)  + uy * push;

  // Keep inside container bounds (with padding)
  const pad = 8;
  newLeft = clamp(newLeft, pad, area.width - btn.width - pad);
  newTop  = clamp(newTop,  pad, area.height - btn.height - pad);

  maybeBtn.style.left = `${newLeft}px`;
  maybeBtn.style.top = `${newTop}px`;
  maybeBtn.style.transform = `translate(0, 0)`;
}

buttons.addEventListener("mousemove", (e) => {
  moveMaybeAway(e.clientX, e.clientY);
});

// YES flow
yesBtn.addEventListener("click", () => {
  // hide buttons and show result section
  buttons.classList.add("hidden");
  result.classList.remove("hidden");

  // build dots
  dotsEl.innerHTML = "";
  photos.forEach((_, i) => {
    const d = document.createElement("div");
    d.className = "dot" + (i === 0 ? " active" : "");
    dotsEl.appendChild(d);
  });

  slideIndex = 0;
  slideImg.src = photos[slideIndex];

  // start slideshow after a beat
  if (slideTimer) clearInterval(slideTimer);
  slideTimer = setInterval(() => {
    slideIndex = (slideIndex + 1) % photos.length;
    slideImg.src = photos[slideIndex];

    [...dotsEl.children].forEach((d, i) => {
      d.classList.toggle("active", i === slideIndex);
    });
  }, 2000);

  // cute little card bounce
  card.animate(
    [
      { transform: "translateY(0)" },
      { transform: "translateY(-6px)" },
      { transform: "translateY(0)" },
    ],
    { duration: 420, easing: "ease-out" }
  );
});
