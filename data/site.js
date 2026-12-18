// Site-wide copy that is not a project.
window.SITE = {
  name: "Michael Malyshev",
  // Leave a field empty to hide it.
  contact: { email: "", linkedin: "", github: "https://github.com/Rasamaha24", resume: "" },

  home: {
    eyebrow: "Physics + mathematics · University of Chicago",
    title: "Building a future for <em>eudaimonia.</em>",
    body: "A wildfire-detection payload for a small satellite, the receiver for our CubeSat's laser downlink, and battlebots for fun and some extra chaos in my life.",
    building: "PULSE-A receiver",
    stats: [["$25k", "NASA grant for TORCH"], ["1st", "Make MIT 2026, Sustainability track"], ["$350k+", "raised for Khan Academy Ukraine"]],
  },

  about: [
    "I study physics and mathematics at the University of Chicago. I grew up in Austin and have been taking things apart and building them back up for as long as I can remember.",
    "Most of what I build has to survive contact with the physical world: satellite payloads, laser receivers, combat robots.",
  ],

  now: {
    when: "December 2026",
    items: [
      ["Study", "Honors algebra, analysis in Rⁿ, intermediate mechanics"],
      ["Build", "PULSE-A receiver board, melty brain carrier PCB"],
      ["Read", "Dummit & Foote, the Putnam archive"],
    ],
  },

  // Build log: newest last. The solar sail sits at the last entry that is not "next".
  log: [
    ["2025-09", "Arrived at UChicago. Joined the Space Program and Robotics."],
    ["2026-02", "Make MIT: an autonomous litter robot in 24 hours. Sustainability track winner."],
    ["2026-03", "Combat robotics: 1st place at UChicago."],
    ["2026-06", "TORCH presented at NASA HQ. $25k grant."],
    ["2026-12", "PULSE-A comparator board, rev 02."],
    ["next", "First light on the laser downlink."],
  ],

  frontier: [
    ["Glasses", "Open-hardware AR glasses: a monocular HUD first, then a microLED waveguide build"],
    ["Fab", "A garage semiconductor fab, after Sam Zeloof"],
    ["Melty", "Rev 2: ESP32 brain with live telemetry"],
    ["PULSE-A", "First light on the 1550 nm downlink"],
    ["Putnam", "Working through the Kedlaya archive"],
  ],
};

// Places = pages. Order is distance from home.
window.PLACES = [
  { id: "earth",   route: "",         n: "Earth",     pg: "Home",      ds: "0 km",       c: "#3f7aa8", acc: ["#a8c49a", "#b7a6e0"] },
  { id: "luna",    route: "about",    n: "Luna",      pg: "About",     ds: "384,400 km", c: "#bdbab0", acc: ["#ffcf7a", "#9fb4d8"] },
  { id: "mars",    route: "projects", n: "Mars",      pg: "Projects",  ds: "225M km",    c: "#c4643c", acc: ["#ff9a66", "#9fc4ff"] },
  { id: "sky",     route: "graph",    n: "Night sky", pg: "Graph",     ds: "look up",    c: "#9fd8ff", acc: ["#9fd8ff", "#ffd479"] },
  { id: "nebula",  route: "log",      n: "Nebula",    pg: "Build log", ds: "1,344 ly",   c: "#e05fbf", acc: ["#ff8ad8", "#7fffd4"] },
  { id: "proxima", route: "next",     n: "Proxima b", pg: "Frontier",  ds: "4.24 ly",    c: "#ff5a3c", acc: ["#ff7a5a", "#7fffd4"] },
  { id: "station", route: "contact",  n: "Ground station", pg: "Contact", ds: "back home", c: "#ff6f91", acc: ["#ff8fb0", "#9fd8ff"] },
];

// Project tags as Mars districts and night-sky constellations.
window.DISTRICTS = {
  space:    { district: "Orbit",    star: "Orbita",   structure: "Dome", blurb: "Launch pad and tracking station. Things built to leave the planet." },
  robotics: { district: "Machines", star: "Machina",  structure: "Rover", blurb: "The workshop and the arena. Robots, some of which fight." },
  hardware: { district: "Hardware", star: null,       structure: "Works", blurb: "Boards, enclosures and everything that needed a soldering iron." },
  startups: { district: "Ventures", star: "Mercator", structure: "Hab", blurb: "Hab towers and a landing pad. Companies and the people who fund them." },
  research: { district: "Research", star: "Studium",  structure: "Lab", blurb: "The observatory and the lab. Questions I chased for their own sake." },
  software: { district: "Software", star: "Codex",    structure: "Array", blurb: "Server halls and antennas. Code that runs the rest of the colony." },
  service:  { district: "Service",  star: "Caritas",  structure: "Depot", blurb: "Greenhouses and the supply depot. Work done for other people." },
};

// Christmas wish list at #/gifts (and malyshev.space/gifts). Hidden after `until` (Chicago date).
window.GIFTS = {
  until: "2027-01-05",
  items: [
    { n: "UGG slippers", p: "", why: "Warm feet for a Chicago winter.", url: "https://www.ugg.com/men-slippers/" },
    { n: "Leatherman Wave Plus (black)", p: "$129.95", why: "Full-size multitool: pliers, wire cutters, knife, saw, screwdrivers, all one-hand opening. The black finish, please.", url: "https://www.leatherman.com/collections/customshop/products/wave?variant=43009453162589" },
    { n: "Eleks NK4 Power Console", p: "$59", why: "Six metal toggles, each cutting power to one USB cable, an OLED showing volts and amps, and a 4-port USB 2.0 hub. Needs a 5 V 3 A adapter. Sold out at KeebMonkey on Dec 17, so check stock.", url: "https://www.keebmonkey.com/products/nk4" },
    { n: "Eleksmaker \"Hello\" 6-port USB switch hub", p: "$46.99", why: "In-stock fallback for the NK4 above (one or the other, not both): the same six toggles, power only, no screen or data hub.", url: "https://www.lazylifeshop.com/products/eleksmaker-hello-usb-hub-6-port-usb-switch-controller" },
    { n: "Ulanzi TC001 pixel clock", p: "$45.99", why: "8x32 RGB matrix on open AWTRIX firmware, so it can show anything I send it.", url: "https://www.ulanzi.com/products/ulanzi-pixel-smart-clock-2882" },
    { n: "DOIO KB16 macro pad", p: "about $79", why: "16 keys, 3 knobs and a small OLED in an aluminium case. Remaps in the browser with VIA, so it works on Linux with no vendor app.", url: "https://keeb-finder.com/keyboards/doio-kb16-triple-knob-macro-pad-keyboard" },
    { n: "iFixit Moray driver kit", p: "$19.95", why: "Small precision bit set for electronics and the laptop.", url: "https://www.ifixit.com/products/moray-driver-kit" },
    { n: "FNIRSI FNB58 USB power meter", p: "$53.99", why: "Volts, amps and USB-PD protocol on one screen.", url: "https://www.fnirsi.com/products/fnb58" },
    { n: "Athom WLED slim controller", p: "$15", why: "Drives an addressable LED strip over Wi-Fi.", url: "https://www.athom.tech/blank-1/wled-slim-led-strip-controller" },
    { n: "iFixit Magnetic Project Mat", p: "$19.95", why: "Keeps screws in place while I build my keyboard.", url: "https://www.ifixit.com/products/magnetic-project-mat" },
    { n: "Thermal Master P1 thermal camera (USB-C)", p: "about $130", why: "Plugs into the phone's USB-C and shows a thermal image on screen (160x120 sensor, 320x240 upscaled). Great for finding hot parts on boards. Get the USB-C version, not Lightning. Upgrade pick: Topdon TC002C Duo (256x192, about $230 to $299).", url: "https://thermalmaster.com/products/thermal-master-p1" },
    { n: "AirGradient ONE air quality monitor (kit)", p: "$138", why: "Real NDIR CO2 sensor plus PM2.5, VOC and NOx, open-source firmware and a local API. The kit is a quick build, which I'd enjoy; assembled is about $230.", url: "https://www.airgradient.com/indoor/" },
    { n: "Seeed reTerminal E1001 e-ink dashboard", p: "about $79", why: "7.5 in e-paper screen with an ESP32-S3 and a battery that lasts months. Shows calendar, weather or anything I send it; works with Home Assistant and TRMNL.", url: "https://www.seeedstudio.com/reTerminal-E1001-p-6534.html" },
    { n: "Cashmere or merino wool clothing", p: "$50 to $100", why: "A crewneck or quarter-zip for Chicago. Naadam's Original cashmere crewneck (about $98) or Quince's ($50) are the value picks. Ask me for my size.", url: "https://naadam.co/collections/mens" },
    { n: "Cologne", p: "", why: "Scent to be decided.", url: "" },
    { n: "Seeed reTerminal E1004 color e-ink photo frame", p: "about $280", why: "13.3 in full-colour E Ink (Spectra 6) photo frame with an ESP32-S3 inside, so I can program it. About 6 months per charge.", url: "https://www.seeedstudio.com/reTerminal-E1004-p-6692.html", big: true },
    { n: "Work Louder Creator Micro 2", p: "from $168", why: "The splurge: 4 keys and 2 knobs on my desk.", url: "https://www.worklouder.cc/shop", big: true },
  ],
};
