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
