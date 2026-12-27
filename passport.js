// Indore Darshan: a stamp for every landmark the player rides to. Stamps and
// the distance ridden stay in this browser; nothing is sent anywhere.
const KEY = "ride-stamps",
  // Name, Hindi for the stamp, x, z, radius and a line about the place.
  LIST = [
    ["Rajwada", "राजवाड़ा", 30, -46, 62, "Seven-storey palace of the Holkars"],
    ["Sarafa Bazaar", "सराफा", -250, 5, 95, "Jewellers by day, street food by night"],
    ["Krishnapura Chhatris", "छत्री", 270.7, -102.2, 34, "Memorials of the Holkar rulers by the river"],
    ["Kanch Mandir", "काँच मंदिर", -602, 187, 24, "Jain temple lined with glass and mirrors"],
    ["Gandhi Hall", "गांधी हॉल", 1220, -238, 46, "Town hall of 1904 with a clock tower"],
    ["Indore Junction", "जंक्शन", 1385, 110, 95, "Watch a train come in at platform 1"],
    ["Sarwate Bus Stand", "सरवटे", 1384, 466, 40, "Coaches leave for all of Malwa and beyond"],
    ["Regal Square", "रीगल", 1681, -237, 48, "Roundabout at the end of Shastri Flyover"],
    ["High Court Square", "ट्रैफिक", 2072, -331, 26, "Meet the dancing traffic officer"],
    ["Treasure Island", "टीआई", 2412, -425, 48, "Mall on Mahatma Gandhi Road"],
    ["Holkar Stadium", "होलकर", 2535, -700, 92, "Ride out to the pitch between the stands"],
    ["Chappan Dukan", "छप्पन", 3045, -690, 52, "Fifty-six shops for poha, jalebi and more"],
    ["Palasia Square", "पलासिया", 3257, -635, 47, "Where the tour ends"],
    ["Bada Ganpati", "गणपति", -1354, -288, 26, "One of the largest seated Ganesh idols"],
    ["Lal Bagh Palace", "लाल बाग", -810, 1970, 115, "Holkar palace in its park by the river"],
    ["Annapurna Temple", "अन्नपूर्णा", -1752, 3091, 48, "Four elephants guard the gate"],
    ["King Edward Medical School", "किंग एडवर्ड", 2722, 642, 38, "White Gothic school of 1878 with red spires"],
    ["M.G.M. Medical College", "मेडिकल कॉलेज", 2898, 403, 38, "Round window and red letters on Old A.B. Road"],
    ["Holkar Science College", "होलकर साइंस", 1700, 2482, 40, "Cream halls with green roofs, shaded by old trees"],
    ["Nehru Stadium", "नेहरू स्टेडियम", 2700, 965, 105, "Ride onto the field from the north or the south-east"],
    ["Central Museum", "संग्रहालय", 2482, 1408, 40, "Stone sculptures from across Malwa"],
    ["Sirpur Lake", "सिरपुर झील", -3785, 1580, 70, "Cormorants, egrets and ducks on a protected wetland"],
    ["Bijasan Tekri", "बिजासन माता", -5795, -1350, 60, "Hill temple with a round lake, close to the airport"],
    ["Ranjeet Hanuman Temple", "रणजीत हनुमान", -1968, 1982, 45, "Carved hall and a court full of trees"],
    ["Regional Park", "क्षेत्रीय उद्यान", 300, 4530, 90, "Boats, a hedge maze and a musical fountain"],
    ["Indore Zoo", "चिड़ियाघर", 2560, 1850, 230, "Lions, elephants and an aviary"],
    ["Atal Bridge", "अटल सेतु", 5262, 1360, 150, "Flyover on the Ring Road at Pipliyahana"],
    ["Bengali Square", "बंगाली", 5255, -205, 75, "Painted piers below the flyover"],
    ["Khajrana Ganesh Temple", "खजराना", 5475, -1430, 70, "Built in the time of Ahilyabai Holkar"],
    ["C21 Mall", "सी21", 4030, -2880, 85, "On A.B. Road at Vijay Nagar"],
    ["Vijay Nagar", "विजय नगर", 4130, -3676, 80, "Metro trains pass overhead"],
    ["Radisson Square", "रेडिसन", 4905, -3520, 95, "Hotel, metro station and the Ring Road"],
    ["Phoenix Citadel", "फीनिक्स", 8280, -3130, 130, "Mall with palm-patterned walls on the bypass"],
    ["ISKCON Temple", "इस्कॉन", 7866, -4268, 42, "Radha Govind Temple with a great gate at Nipania"],
    ["Indore Airport", "विमानतल", -5180, -1090, 170, "See a plane land over the city"],
  ];

export const PLACES = LIST;

export function passport({ button, panel, toast, go, ride, tour, pause }) {
  let book = { stamps: {}, metres: 0 }, open = false, last = null, since = 0, saved = 0, timer;
  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old && typeof old.stamps === "object" && old.stamps) book = { stamps: old.stamps, metres: Number(old.metres) || 0 };
  } catch {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(book)); } catch {} },
    count = () => PLACES.filter(([name]) => book.stamps[name]).length,
    make = (tag, className, text) => {
      const e = document.createElement(tag);
      if (className) e.className = className;
      if (text !== undefined) e.textContent = text;
      return e;
    };
  const label = () => (button.textContent = `Stamps ${count()}/${PLACES.length}`);
  function draw() {
    const grid = make("div", "stamps");
    for (const [name, hindi, x, z, r, about] of PLACES) {
      const when = book.stamps[name], card = make("div", when ? "card got" : "card"), text = make("div"), both = make("div", "two"), way = make("button", "", "Ride"), visit = make("button", "jump", "Jump");
      const seal = make("span", "seal", hindi);
      seal.lang = "hi";
      text.append(make("strong", "", name), make("small", "", when ? `Stamped ${new Date(when).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : about));
      way.setAttribute("aria-label", "Ride to " + name);
      way.title = "Directions from where you are";
      way.onclick = () => (show(false), ride(name, x, z, Math.min(r * 0.8, 70)));
      visit.setAttribute("aria-label", "Go to " + name);
      visit.onclick = () => (show(false), go(name, x, z));
      both.append(way, visit);
      card.append(seal, text, both);
      grid.append(card);
    }
    const close = make("button", "close", "×"), head = make("header"), n = count();
    close.setAttribute("aria-label", "Close stamp book");
    close.onclick = () => show(false);
    // Somewhere new, or anywhere once every stamp is in.
    const lucky = make("button", "lucky", "Surprise me");
    lucky.onclick = () => {
      const fresh = PLACES.filter(([name]) => !book.stamps[name]), from = fresh.length ? fresh : PLACES, [name, , x, z] = from[Math.floor(Math.random() * from.length)];
      show(false);
      go(name, x, z);
    };
    const auto = make("button", "lucky", "Auto tour"), extras = make("div", "extras");
    auto.title = "The bicycle rides from landmark to landmark by itself";
    auto.onclick = () => (show(false), tour());
    extras.append(auto, lucky);
    head.append(make("h2", "", "Indore Darshan"), close);
    panel.replaceChildren(head, make("p", "", n === PLACES.length
      ? `All ${n} stamps collected, ${(book.metres / 1000).toFixed(1)} km ridden. You have seen Indore!`
      : `${n} of ${PLACES.length} stamps · ${(book.metres / 1000).toFixed(1)} km ridden. Ride there with directions, or jump and ride a little way, to collect a stamp.`), extras, grid);
  }
  function show(on = !open) {
    open = on;
    if (open) draw();
    panel.hidden = !open;
    pause(open);
    if (open) panel.querySelector(".close").focus({ preventScroll: true });
    else button.blur();
  }
  function stamp([name, hindi]) {
    book.stamps[name] = Date.now();
    keep();
    label();
    const seal = make("span", "seal", hindi), n = count();
    seal.lang = "hi";
    toast.replaceChildren(seal, make("span", "", n === PLACES.length ? `${name}: the last stamp. Indore Darshan complete!` : `${name} stamped · ${n} of ${PLACES.length}`));
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => (toast.hidden = true), 4200);
    navigator.vibrate?.([30, 60, 30]);
  }
  button.onclick = () => show();
  label();
  return {
    show,
    get open() { return open; },
    has: (name) => !!book.stamps[name],
    // Called every frame with the rider's place.
    visit(x, z) {
      if (last) {
        const step = Math.hypot(x - last[0], z - last[1]);
        // A jump on the map is not a ride.
        if (step < 12) (since += step), (book.metres += step);
        else since = 0;
      }
      last = [x, z];
      if (book.metres - saved > 100) (saved = book.metres), keep();
      if (since < 25) return;
      const here = PLACES.find(([name, , X, Z, r]) => !book.stamps[name] && Math.hypot(x - X, z - Z) < r);
      if (here) stamp(here);
    },
  };
}
