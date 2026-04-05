// PASSWORD (CHANGE THIS)
const PASSWORD = "ls-4827";

// elements
const loginScreen = document.getElementById("loginScreen");
const appContent = document.getElementById("appContent");
const wasUnlockedOnStartup = localStorage.getItem("unlocked") === "true";
let isHoldingTintLogoUntilLoad = wasUnlockedOnStartup && document.readyState !== "complete";

// check if already unlocked
if (wasUnlockedOnStartup) {
  loginScreen.style.display = "none";
  appContent.style.display = "flex";
  requestAnimationFrame(syncTintLogoPosition);
}

// password function
function checkPassword() {
  const input = document.getElementById("passwordInput").value;

  if (input === PASSWORD) {
    localStorage.setItem("unlocked", "true");

    loginScreen.style.display = "none";
    appContent.style.display = "flex";

    isHoldingTintLogoUntilLoad = document.readyState !== "complete";

    requestAnimationFrame(() => {
      syncTintLogoPosition();
    });
  } else {
    alert("Wrong password");
  }
}

const colors = [
  "#8F5940", "#A76D4C", "#FDCBA4", "#CCB6A2", "#E7DECC", "#935848",
  "#A75E52", "#C9836B", "#DCDAD2", "#F6BFBC", "#F7A9AA", "#F1979C",
  "#E76F70", "#EC484A", "#EF9384", "#FCF592", "#F8F4BC", "#F8F3DC",
  "#CFE7BE", "#84C39A", "#5AC2AF", "#9FD5B7", "#8FD2BF", "#ACDDD8",
  "#42BAC6", "#17B5D3", "#4BC1E8", "#9AD5EC", "#7F92CA", "#7B7FB6",
  "#687BB6", "#679ACB", "#2399D1", "#216294", "#C2A7CF", "#A275AD",
  "#A56DAE", "#BC7CAF", "#D49BBF", "#DDC4DE"
];

const grid = document.getElementById("grid");
const fullscreen = document.getElementById("fullscreen");
const closeBtn = document.getElementById("close");
const layoutToggle = document.getElementById("layoutToggle");
const layoutScreen = document.getElementById("layoutScreen");
const layoutStripes = document.getElementById("layoutStripes");
const layoutClose = document.getElementById("layoutClose");
const logoSpinButton = document.getElementById("logoSpinButton");
const homeTintAnchor = document.getElementById("homeTintAnchor");
const centerTintAnchor = document.getElementById("centerTintAnchor");
const sharedTintLogo = document.getElementById("sharedTintLogo");
const clientLogo = document.getElementById("clientLogo");
const themeColorMeta = document.getElementById("themeColorMeta");
const defaultThemeColor = "#000000";

let currentIndex = 0;
let isLayoutOpen = false;
let isFullscreenOpen = false;
let tintLogoAnimationTimeoutId = 0;

function animateTintLogoPositionUpdate(updateFn) {
  sharedTintLogo.classList.add("is-animated");
  updateFn();
  clearTimeout(tintLogoAnimationTimeoutId);
  tintLogoAnimationTimeoutId = window.setTimeout(() => {
    sharedTintLogo.classList.remove("is-animated");
  }, 650);
}

function setThemeColor(color) {
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", color);
  }
}

// create swatches
colors.forEach((color, index) => {
  const div = document.createElement("div");
  div.className = "swatch";
  div.style.background = color;

  div.onclick = () => openFullscreen(index);

  grid.appendChild(div);
});

colors.forEach((color) => {
  const stripe = document.createElement("div");
  stripe.className = "layout-stripe";
  stripe.style.background = color;
  layoutStripes.appendChild(stripe);
});

function applyTintLogoPosition(target) {
  const homeRect = homeTintAnchor.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const clientLogoRect = clientLogo.getBoundingClientRect();
  const tintHeight = sharedTintLogo.getBoundingClientRect().height;
  const x = target === centerTintAnchor
    ? targetRect.left
    : homeRect.left;
  const y = (clientLogoRect.top + (clientLogoRect.height / 2)) - (tintHeight / 2);

  sharedTintLogo.style.transform = `translate(${x}px, ${y}px)`;
  sharedTintLogo.style.opacity = isHoldingTintLogoUntilLoad ? "0" : "1";
}

function syncTintLogoPosition() {
  if (loginScreen.style.display !== "none") {
    sharedTintLogo.style.opacity = "0";
    return;
  }

  const target = (isLayoutOpen || isFullscreenOpen) ? centerTintAnchor : homeTintAnchor;
  layoutToggle.style.transform = "none";
  const buttonRect = layoutToggle.getBoundingClientRect();
  const clientLogoRect = clientLogo.getBoundingClientRect();
  const sideTop = clientLogoRect.top + (clientLogoRect.height / 2) - (buttonRect.height / 2);

  layoutToggle.style.transform = `translateY(${sideTop - buttonRect.top}px)`;
  applyTintLogoPosition(target);
}

function openFullscreen(index) {
  currentIndex = index;
  isFullscreenOpen = true;
  fullscreen.style.display = "block";
  fullscreen.style.background = colors[index];
  setThemeColor(colors[index]);

  requestAnimationFrame(() => {
    fullscreen.style.opacity = "1";
    animateTintLogoPositionUpdate(syncTintLogoPosition);
  });
}

closeBtn.onclick = () => {
  isFullscreenOpen = false;
  setThemeColor(defaultThemeColor);
  animateTintLogoPositionUpdate(syncTintLogoPosition);
  fullscreen.style.opacity = "0";

  setTimeout(() => {
    fullscreen.style.display = "none";
    syncTintLogoPosition();
  }, 250);
};

layoutToggle.onclick = () => {
  applyTintLogoPosition(homeTintAnchor);
  layoutScreen.classList.add("is-visible");
  isLayoutOpen = true;

  requestAnimationFrame(() => {
    layoutScreen.style.opacity = "1";
    animateTintLogoPositionUpdate(syncTintLogoPosition);
  });
};

layoutClose.onclick = () => {
  isLayoutOpen = false;
  animateTintLogoPositionUpdate(syncTintLogoPosition);
  layoutScreen.style.opacity = "0";

  setTimeout(() => {
    layoutScreen.classList.remove("is-visible");
    syncTintLogoPosition();
  }, 250);
};

logoSpinButton.onclick = () => {
  clientLogo.classList.remove("is-spinning");
  void clientLogo.offsetWidth;
  clientLogo.classList.add("is-spinning");
};

clientLogo.addEventListener("animationend", () => {
  clientLogo.classList.remove("is-spinning");
});

// swipe support
let startX = 0;

fullscreen.addEventListener("touchstart", (e) => {
  startX = e.touches[0].clientX;
});

fullscreen.addEventListener("touchend", (e) => {
  let endX = e.changedTouches[0].clientX;

  if (startX - endX > 50) nextColor();
  if (endX - startX > 50) prevColor();
});

function nextColor() {
  currentIndex = (currentIndex + 1) % colors.length;
  fullscreen.style.background = colors[currentIndex];
  setThemeColor(colors[currentIndex]);
}

function prevColor() {
  currentIndex = (currentIndex - 1 + colors.length) % colors.length;
  fullscreen.style.background = colors[currentIndex];
  setThemeColor(colors[currentIndex]);
}

window.addEventListener("resize", syncTintLogoPosition);
window.addEventListener("load", () => {
  isHoldingTintLogoUntilLoad = false;
  syncTintLogoPosition();
});
