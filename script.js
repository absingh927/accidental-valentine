const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const maybeBtn = document.getElementById("maybeBtn");
const buttons = document.getElementById("buttons");
const result = document.getElementById("result");
const card = document.getElementById("card");

const slideImg = document.getElementById("slideImg");
const dotsEl = document.getElementById("dots");

// ---- CONFIG: your gifs/photos ----
const photos = [
  "./assets/dancing_office.gif",
  "./assets/thumbs_up.gif",
  "./assets/shaq.gif",
  "./assets/much_better.gif",
];

let slideIndex = 0;
let slideTimer = null;

/* ---------------------------
   ARM TRICKS ONLY AFTER FIRST CLICK
---------------------------- */
let armed = false;

function armTricksOnce() {
  if (armed) return;
  armed = true;

  // Start NO disable logic (4s OR first mouse movement)
  startNoDisableLogic();

  // Start MAYBE runaway logic
  startMaybeRunawayLogic();
}

window.addEventListener("click", armTricksOnce, { once: true });

/* ---------------------------
   NO BUTTON
   - Looks normal at first
   - After 4s OR first mouse move (after arming): disable + strikethrough
   - Never does anything if clicked
---------------------------- */
let noDisabled = false;

function disableNo() {
  if (noDisabled) return;
  noDisabled = true;
  noBtn.classList.add("is-disabled");
  noBtn.disabled = true;
}

// Never do anything when clicked (even before disabled)
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
});

function startNoDisableLogic() {
  // After 4 seconds
  setTimeout(disableNo, 4000);

  // Or on first mouse move AFTER arming
  function onFirstMove() {
    disableNo();
  }
  window.addEventListener("mousemove", onFirstMove, { once: true });
}

/* ---------------------------
   MAYBE BUTTON
   - Only runs away after first click (arming)
   - Can move anywhere on screen (CSS should be position: fixed)
   - Activates when cursor is near the button cluster
   - Stays right next to cursor with a small offset, then escapes if too close
---------------------------- */
maybeBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
});

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function isCursorNearButtonArea(mouseX, mouseY) {
  const area = buttons.getBoundingClientRect();
  const padding = 120; // more sensitive trigger

  return (
    mouseX >= area.left - padding &&
    mouseX <= area.right + padding &&
    mouseY >= area.top - padding &&
    mouseY <= area.bottom + padding
  );
}

function moveMaybeNearCursor(mouseX, mouseY) {
  const btnRect = maybeBtn.getBoundingClientRect();

  // Right next to cursor
  const offsetX = 10;
  const offsetY = 10;

  let targetLeft = mouseX + offsetX;
  let targetTop = mouseY + offsetY;

  // Escape if cursor gets too close
  const centerX = btnRect.left + btnRect.width / 2;
  const centerY = btnRect.top + btnRect.height / 2;
  const dx = centerX - mouseX;
  const dy = centerY - mouseY;
  const dist = Math.hypot(dx, dy);

  if (dist < 85) {
    const push = 140;
    const ux = dx / (dist || 1);
    const uy = dy / (dist || 1);
    targetLeft += ux * push;
    targetTop += uy * push;
  }

  // Clamp to viewport
  targetLeft = clamp(targetLeft, 8, window.innerWidth - btnRect.width - 8);
  targetTop = clamp(targetTop, 8, window.innerHeight - btnRect.height - 8);

  maybeBtn.style.left = `${targetLeft}px`;
  maybeBtn.style.top = `${targetTop}px`;
  maybeBtn.style.transform = "translate(0, 0)";
}

let maybeFloating = false;

function startMaybeRunawayLogic() {
  function onMouseMove(e) {

    if (!isCursorNearButtonArea(e.clientX, e.clientY)) return;

    // First time it activates → detach from layout
    if (!maybeFloating) {
      maybeFloating = true;
      maybeBtn.classList.add("floating");

      // Prevent jump
      maybeBtn.style.left = `${e.clientX + 10}px`;
      maybeBtn.style.top = `${e.clientY + 10}px`;
      maybeBtn.style.transform = "translate(0, 0)";
    }

    moveMaybeNearCursor(e.clientX, e.clientY);
  }

  window.addEventListener("mousemove", onMouseMove);
}


/* ---------------------------
   YES FLOW
---------------------------- */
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

  // start slideshow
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
