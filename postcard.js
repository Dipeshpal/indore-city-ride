// A picture postcard of the view: the current frame in a cream border with the
// place, the date and a round postmark, to save or to share.
const W = 1600, H = 1130, EDGE = 44, FOOT = 170;

export function postcard({ button, panel, shot, place, pause }) {
  let open = false, blob = null, link = null, name = "";
  const canvas = document.createElement("canvas"), picture = document.createElement("img"), make = (label, work, className = "") => {
    const b = document.createElement("button");
    b.textContent = label;
    b.className = className;
    b.onclick = work;
    return b;
  };
  canvas.width = W;
  canvas.height = H;

  function paint() {
    const c = canvas.getContext("2d"), w = W - EDGE * 2, h = H - EDGE - FOOT;
    name = place();
    c.fillStyle = "#f6ead0";
    c.fillRect(0, 0, W, H);
    shot(w, h, (source) => c.drawImage(source, EDGE, EDGE, w, h));
    c.strokeStyle = "#8a2a1c";
    c.lineWidth = 3;
    c.strokeRect(EDGE - 8, EDGE - 8, w + 16, h + 16);
    // Greeting across the picture, over a soft shade.
    const shade = c.createLinearGradient(0, EDGE, 0, EDGE + 210);
    shade.addColorStop(0, "#0b1f1dbb");
    shade.addColorStop(1, "#0b1f1d00");
    c.fillStyle = shade;
    c.fillRect(EDGE, EDGE, w, 210);
    c.fillStyle = "#fff6df";
    c.textBaseline = "alphabetic";
    c.font = "italic 600 40px Georgia, serif";
    c.fillText("Greetings from", EDGE + 38, EDGE + 66);
    c.font = "800 92px Georgia, serif";
    c.fillText("Indore", EDGE + 34, EDGE + 152);
    const beside = EDGE + 34 + c.measureText("Indore").width + 26;
    c.fillStyle = "#f2a93b";
    c.font = "700 58px 'Nirmala UI', 'Noto Sans Devanagari', sans-serif";
    c.fillText("इन्दौर", beside, EDGE + 148);
    c.fillStyle = "#8a2a1c";
    let size = 54;
    do c.font = `700 ${size}px Georgia, serif`; while (c.measureText(name).width > 1060 && (size -= 3) > 26);
    c.fillText(name, EDGE, H - 84);
    c.fillStyle = "#5b4636";
    c.font = "500 27px system-ui, sans-serif";
    c.fillText("Madhya Pradesh, India  ·  indore-city-ride.vercel.app", EDGE, H - 42);
    c.font = "500 17px system-ui, sans-serif";
    c.fillText("Map data © OpenStreetMap contributors, Overture Maps", EDGE, H - 14);
    // Postmark.
    c.save();
    c.translate(W - 150, H - 152);
    c.rotate(-0.2);
    c.strokeStyle = c.fillStyle = "#b8322a";
    c.globalAlpha = 0.88;
    c.lineWidth = 5;
    for (const r of [94, 64]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
    c.textAlign = "center";
    c.font = "700 21px system-ui, sans-serif";
    [..."INDORE CITY RIDE ✶ "].forEach((letter, i, all) => {
      c.save();
      c.rotate((i / all.length) * Math.PI * 2 - Math.PI * 0.8);
      c.fillText(letter, 0, -72);
      c.restore();
    });
    const day = new Date();
    c.font = "800 34px system-ui, sans-serif";
    c.fillText(day.toLocaleDateString("en-IN", { day: "numeric", month: "short" }).toUpperCase(), 0, 4);
    c.font = "700 26px system-ui, sans-serif";
    c.fillText(day.getFullYear(), 0, 34);
    c.restore();
  }
  function drop() {
    if (link) URL.revokeObjectURL(link);
    link = blob = null;
  }
  function show(on = !open) {
    if (on === open) return;
    open = on;
    if (on) {
      paint();
      const buttons = document.createElement("div"), file = () => new File([blob], `indore-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "ride"}.jpg`, { type: "image/jpeg" }),
        save = make("Save", () => { const a = document.createElement("a"); a.href = link; a.download = file().name; a.click(); }),
        share = make("Share", () => navigator.share({ files: [file()], text: `Riding through ${name} in Indore City Ride: https://indore-city-ride.vercel.app/` }).catch(() => {})), close = make("Back to the ride", () => show(false), "close");
      save.disabled = true;
      share.hidden = true;
      buttons.append(share, save, close);
      picture.alt = "Postcard from " + name;
      picture.removeAttribute("src");
      panel.replaceChildren(picture, buttons);
      canvas.toBlob((made) => {
        if (!open || !made) return;
        drop();
        blob = made;
        picture.src = link = URL.createObjectURL(blob);
        save.disabled = false;
        share.hidden = !navigator.canShare?.({ files: [file()] });
      }, "image/jpeg", 0.92);
    } else drop();
    panel.hidden = !open;
    pause(open);
    if (open) panel.querySelector(".close").focus({ preventScroll: true });
    else button.blur();
  }
  button.onclick = () => show(true);
  return { show, get open() { return open; } };
}
