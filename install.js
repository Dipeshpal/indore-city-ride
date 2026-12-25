// Offers phones the ride as an installed app, which opens full screen and
// sideways (see manifest.webmanifest). Android browsers hand over a native
// prompt; iPhones only install from the Share menu, so explain that instead.
const $ = (id) => document.getElementById(id), KEY = "installAsked", WEEK = 7 * 864e5;
let prompt;
// Listen from the start: the browser may offer this before the city is built.
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  prompt = e;
});

export function install(fullscreen) {
  const phone = matchMedia("(any-pointer:coarse) and (hover:none)").matches,
    app = matchMedia("(display-mode:fullscreen),(display-mode:standalone)").matches || navigator.standalone,
    // iPads report themselves as Macs with a touch screen.
    apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  addEventListener("appinstalled", () => {
    show(false);
    $("installOpen").hidden = true;
  });
  function show(open) {
    $("install").hidden = !open;
    document.body.classList.toggle("installing", open);
  }
  function later() {
    show(false);
    // Private windows may refuse storage; then it simply asks again next time.
    try { localStorage.setItem(KEY, Date.now()); } catch {}
  }
  $("installNow").onclick = async () => {
    if (!prompt) {
      $("installText").textContent = apple
        ? "Tap the Share button in your browser, then Add to Home Screen. Open the ride from its new icon and hold the phone sideways."
        : "Open your browser menu (⋮) and tap Install app or Add to Home screen. Then open the ride from its new icon.";
      return;
    }
    const asked = prompt;
    prompt = undefined;
    asked.prompt();
    const { outcome } = await asked.userChoice;
    if (outcome === "accepted") show(false);
    else later();
  };
  $("installLater").onclick = later;
  $("installPlay").onclick = () => {
    later();
    fullscreen.click();
  };
  $("installOpen").onclick = () => show(true);
  $("installPlay").hidden = !document.fullscreenEnabled;
  if (app) fullscreen.hidden = true;
  if (!phone || app) return;
  $("installOpen").hidden = false;
  let asked = 0;
  try { asked = Number(localStorage.getItem(KEY)) || 0; } catch {}
  if (Date.now() - asked > WEEK) show(true);
}
