// Everything you are likely to change lives in this file:
// contact details, projects, photos and copy.

const unsplash = (id, w = 2000) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const company = {
  name: "Padma Constructions and Developers",
  tagline: "Building dreams together",
  email: "services@padmaconstructions.co.in",
  phones: ["+91 80956 41480", "+91 98448 38982"],
  whatsapp: "918095641480",
  address:
    "B 402, Advaitha, 4th floor, Sri Vaari Sannidhi, 3rd Main Road, Maithri Layout, Whitefield, Bengaluru, Karnataka 560066",
};

// The site's address on the web, used for share cards and search engines.
export const site = "https://padmaconstructions.co.in";

// Longitude and latitude. Each project has its own `at`, which marks its area.
export const office = { at: [77.7557, 12.9837], directions: "https://www.google.com/maps/dir/?api=1&destination=12.9837382,77.7557274" };

export const telHref = (phone) => `tel:${phone.replace(/\s+/g, "")}`;

// Home page carousel. Stock photography: replace `image` with your own.
export const day = [
  {
    time: "6:40 am",
    line: "The garden is awake before anyone else.",
    image: unsplash("1600607688969-a5bfcd646154"),
    alt: "A two-storey villa under a large tree in morning light",
  },
  {
    time: "1:15 pm",
    line: "Lunch turns into the whole afternoon.",
    image: unsplash("1600573472550-8090b5e0745e"),
    alt: "A dining space opening onto a deck and pool",
  },
  {
    // Junnar, Maharashtra, by Zoshua Colah. Free Unsplash licence.
    // `rect` picks the part of the photo to show: left, top, width, height.
    time: "3:30 pm",
    line: "Every plot marked, so you know where yours ends.",
    image: `${unsplash("1774697443203-0f54409d1613", 2400)}&rect=300,720,4425,2950`,
    alt: "Aerial view of marked plots on green land beside a town in India",
  },
  {
    // India, by Ravisankar S. Free Unsplash licence.
    time: "Tomorrow",
    line: "The roads are in. The house is up to you.",
    image: `${unsplash("1773299567657-a4bf83503ce5", 1900)}&rect=1840,0,1900,1267`,
    alt: "Drone view of a plotted layout in India with new tar roads on red soil",
  },
];

// "Walk through" gallery. Stock photography.
export const rooms = [
  {
    name: "Living room",
    ratio: 1.472,
    note: "Wide enough for the whole family at Ugadi, calm enough for one person and a book.",
    image: unsplash("1600607687939-ce8a6c25118c", 1600),
    shape: "wide",
  },
  {
    name: "Staircase",
    ratio: 1.5,
    note: "Open treads, so daylight reaches the middle of the house.",
    image: unsplash("1600566753086-00f18fb6b3ea", 1400),
    shape: "square",
  },
  {
    name: "Dining",
    ratio: 1.5,
    note: "Near the kitchen, next to the garden. This is where the day gets talked about.",
    image: unsplash("1600607687920-4e2a09cf159d", 1600),
    shape: "wide",
  },
  {
    name: "Bath",
    ratio: 0.667,
    note: "A high window for morning light without giving up privacy.",
    image: unsplash("1600566752355-35792bedcfea", 1200),
    shape: "tall",
  },
  {
    name: "Family lounge",
    ratio: 1.333,
    note: "A second room to gather in, for the evenings nobody wants to dress up for.",
    image: unsplash("1600210492486-724fe5c67fb0", 1600),
    shape: "wide",
  },
];

// Shown in this order everywhere: the tabs, the lists and the footer.
export const statuses = [
  { id: "ongoing", label: "Ongoing" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

const layoutFeatures = [
  "Immediate registration",
  "DC conversion",
  "Compound wall",
  "Black top roads",
  "Underground drainage",
  "LED street lights on all roads",
  "Avenue trees and footpaths",
  "Ready for house construction",
];

// To add a project, copy one block, give it a new `slug` and a `status`
// of "completed", "ongoing" or "upcoming". It appears everywhere by itself,
// sorted by status.
// `rera` and `developer` are shown on the project page once filled in.
const allProjects = [
  {
    slug: "nanasu-village",
    at: [77.785, 13.02],
    name: "Nanasu Village",
    status: "completed",
    year: "2024",
    place: "Chikkabanahalli, Whitefield",
    type: "Villa plots",
    rera: "",
    developer: "",
    cover: "/img/nanasu-village.jpg",
    ratio: 1.924, // width of the cover divided by its height
    representative: false,
    short: "A planned layout off Whitefield Road, with open space left around every plot.",
    intro:
      "Nanasu Village sits near Whitefield, close enough to the city to commute and far enough to hear the trees. The layout is complete, with roads, drainage and lighting in place, so owners can start building.",
    highlights: [
      ["Location", "On the Whitefield to Hosakote side, near Seegehalli Junction, with IT hubs, schools and hospitals within reach."],
      ["Setting", "Green on all sides and planned to stay that way, with generous open space between plots."],
      ["Sustainability", "Rainwater harvesting and landscaping are part of the layout."],
    ],
    features: layoutFeatures,
    gallery: [
      { src: "/img/nanasu-village.jpg", ratio: 1.924, alt: "Internal road and clubhouse at Nanasu Village" },
      { src: "/img/i-1.jpg", ratio: 0.708, alt: "Nanasu Village brochure cover", tall: true },
    ],
  },
  {
    slug: "nvn-green-park",
    at: [77.747, 12.94],
    name: "NVN Green Park",
    status: "completed",
    year: "2024",
    place: "Varthur, Bengaluru",
    type: "Villa plots",
    size: "About 106 plots",
    rera: "",
    developer: "",
    cover: "/img/p-3.jpg",
    ratio: 1.757, // width of the cover divided by its height
    representative: false,
    short: "About 106 villa plots in Varthur, clearly marked out across a green layout.",
    intro:
      "NVN Green Park brings about 106 villa plots to Varthur, one of the busier growth corridors of east Bengaluru. Inside the gate the pace changes: landscaped gardens, walking tracks and wide, quiet roads.",
    highlights: [
      ["Location", "In Varthur, near IT parks, schools, hospitals and shopping."],
      ["Outdoors", "Landscaped gardens with walking and jogging tracks."],
      ["Security", "A gated community planned around safety and privacy."],
    ],
    features: layoutFeatures,
    gallery: [
      { src: "/img/p-3.jpg", ratio: 1.757, alt: "Paved road and flower beds at NVN Green Park" },
      { src: "/img/i-3.jpg", ratio: 0.708, alt: "NVN Green Park brochure cover", tall: true },
    ],
  },
  {
    slug: "maa-elite",
    at: [77.717, 12.966],
    name: "MAA Elite",
    status: "completed",
    year: "2024",
    place: "Green Domain Layout, Brookefield",
    type: "Residential building",
    rera: "",
    developer: "",
    cover: "/img/p-4.jpg",
    ratio: 1.757, // width of the cover divided by its height
    representative: false,
    short: "A finished residential address in Brookefield, minutes from Whitefield.",
    intro:
      "MAA Elite is in Brookefield, one of the most established neighbourhoods in east Bengaluru. Homes are planned to use every square foot well, with landscaping and shared space around the building.",
    highlights: [
      ["Location", "In Brookefield, close to IT parks, schools, shopping and healthcare."],
      ["Planning", "Efficient layouts that put space where families use it."],
      ["Connections", "Easy access to Whitefield and the main arterial roads."],
    ],
    features: [],
    gallery: [{ src: "/img/p-4.jpg", ratio: 1.757, alt: "Exterior of MAA Elite behind trees" }],
  },
  {
    slug: "nanasu-bhoomi",
    at: [77.938, 13.003],
    label: "left", // side of the pin its name sits on
    name: "Nanasu Bhoomi",
    status: "ongoing",
    year: "2025",
    place: "Malur, east of Bengaluru",
    type: "Villa plots",
    rera: "",
    developer: "",
    cover: "/img/nanasu-bhoomi.jpg",
    ratio: 2.355, // width of the cover divided by its height
    representative: false,
    short: "Villa plots in Malur, for families who want land they can hand down.",
    intro:
      "A piece of land is more than an asset. It is a foundation, and something to pass on. Nanasu Bhoomi is under way in Malur, east of the city, with peaceful surroundings and direct routes back to Bengaluru.",
    highlights: [
      ["Location", "In Malur, connected to the main hubs and away from the traffic."],
      ["Amenities", "Landscaped gardens, children's play areas, a clubhouse and gated security."],
      ["Sustainability", "Rainwater harvesting, energy-efficient lighting and planned green space."],
    ],
    features: layoutFeatures,
    gallery: [
      { src: "/img/nanasu-bhoomi.jpg", ratio: 2.355, alt: "Entrance avenue at Nanasu Bhoomi" },
      { src: "/img/i-2.jpg", ratio: 0.708, alt: "Nanasu Bhoomi brochure cover", tall: true },
    ],
  },
  {
    // The new villas between the forest and a KIADB hub. Still to come from the
    // client: the project's name, exact place, distances and RERA number.
    // While `world` is present this project gets its own page design.
    slug: "villa-project",
    at: [77.82, 13.13],
    name: "New villa project",
    status: "upcoming",
    year: "To be announced",
    place: "Near Kambalipura, Hoskote",
    type: "Villas",
    rera: "",
    developer: "",
    cover: "/img/world-night.webp",
    ratio: 1.778, // width of the cover divided by its height
    representative: true,
    short: "Our first villas, with a forest on one side and the new Kambalipura industrial area on the other.",
    intro:
      "Most people choose between living near trees and living near work. This land sits between the two. We are planning villas that open to the forest in the morning and keep the working day close by.",
    world: {
      caption: "Where nature meets innovation",
      day: "/img/world-day",
      night: "/img/world-night",
      alt: "Illustration: a stone, timber and glass villa beside a lily pond, with forest on the left and an industrial hub on the horizon to the right",
      facts: [
        ["Status", "Being planned"],
        ["Type", "Villas"],
        ["Setting", "Forest edge"],
        ["Work nearby", "Kambalipura Industrial Area, being developed by KIADB"],
        ["RERA number", "To be published after registration"],
      ],
      // `from` is where each picture opens, as a fraction of the screen.
      moments: [
        { time: "6:10 am", line: "The trees are awake first. Walk out before the heat does.", image: "/img/world-forest", focus: "35% 50%", from: [0.3, 0.6], alt: "Illustration: the villa's stone wall in early light, seen from the grass between boulders" },
        { time: "1:15 pm", line: "Lunch at home on a working day, with the pond in the window.", image: "/img/world-living", focus: "60% 50%", from: [0.62, 0.55], alt: "Illustration: a living room with a glass wall facing the lily pond and trees" },
        { time: "6:40 pm", line: "Work is done and the lights come on. You are already on the deck.", image: "/img/world-hub", focus: "60% 50%", from: [0.7, 0.42], alt: "Illustration: the view from a timber deck to an industrial hub at dusk" },
      ],
      nature: [
        "Keep the trees that are already standing, and plan the houses around them.",
        "Leave the granite where it lies.",
        "Let rain sink into the ground, and hold some of it in water you can sit beside.",
        "Plant what belongs here, so the birds have a reason to stay.",
      ],
      innovation: [
        "Solar panels drawn into the roof from the first sketch.",
        "Parking planned with electric car charging in mind.",
        "Lighting, water and power you can check from your phone.",
        "A quiet room with a door, for the days work comes home.",
      ],
      // An id from data/hubs.js. The map opens on it and marks it as the nearest.
      nearHub: "kambalipura",
      status: "This project is still being planned and is not open for booking. The exact location, distances, approved plans and RERA number will be published here once registration is complete. The features described here are design intentions, not a final specification.",
    },
    highlights: [],
    features: [],
    gallery: [],
  },
];

const rank = (p) => statuses.findIndex((s) => s.id === p.status);
export const projects = [...allProjects].sort((a, b) => rank(a) - rank(b));

// An upcoming project stays out of search engines until its RERA number is in.
export const isPublished = (p) => p.status !== "upcoming" || Boolean(p.rera);
export const published = projects.filter(isPublished);

export const byStatus = (id) => projects.filter((p) => p.status === id);
export const statusLabel = (id) => statuses.find((s) => s.id === id)?.label;

export const services = [
  ["Responsible design", "We plan around the people who will live there, and we stay honest about what a site can and cannot do."],
  ["Careful research", "Soil, access, water, approvals and neighbourhood are studied before a line is drawn. Small details decide how a place feels in ten years."],
  ["Plans made for you", "No two families or communities need the same thing, so we adapt the plan to the people instead of the other way round."],
  ["Places with many uses", "Homes, shared spaces and recreation are planned together, so daily life can happen close to the front door."],
];

// The About page. Everything here can be checked: the registration number at
// mca.gov.in, the rest against the project papers.
export const about = {
  legalName: "Padma Constructions and Developers Private Limited",
  cin: "U43122KA2024PTC195114",
  lead: "Padma is a Whitefield company. We find land in east Bengaluru, make it ready to live on, and hand it to the families who will.",
  story: [
    "Most of our work is villa plots: layouts with roads, drainage and street lights already in, so an owner can start building. In Brookefield we have finished a residential building as well.",
    "Villas are next. The first ones are being planned near Kambalipura in Hoskote, between a forest and a new industrial area.",
    "We stay on one side of the city on purpose. Whitefield, Varthur, Brookefield, Malur and Hoskote are within reach of our office, so the people who plan a project can also visit it.",
  ],
  steps: [
    ["Study the land", "Soil, water, access and the neighbourhood come first. Some sites are not worth developing, and it is cheaper to learn that before the plan is drawn."],
    ["Settle the papers", "Ownership, land conversion and approvals are our work. They are not something for you to sort out later."],
    ["Draw the layout", "Roads, plot sizes, trees and open space are planned together. Nobody should have to give up their view for someone else's."],
    ["Build what you cannot see", "Underground drainage goes in first. Then black top roads, footpaths, street lights and the compound wall."],
    ["Hand over, and stay reachable", "You get a registered plot that is ready to build on, and phone numbers that still work after the sale."],
  ],
  ask: [
    ["Title and encumbrance", "Who has owned the land, and whether any loan or claim is attached to it."],
    ["Conversion order", "Proof that farm land may be used for homes. It is often called DC conversion."],
    ["Approved layout plan", "The sanctioned drawing, with your plot number and its measurements."],
    ["RERA registration", "The project's number, which you can look up on the Karnataka RERA site."],
  ],
};

export const directors = [
  { name: "Harshith Gowda", role: "Executive Director", image: "/img/team-1.jpg" },
  { name: "Shoban Babu", role: "Executive Director", image: "/img/team-2.jpg" },
];

// Replace these with real quotes, used with the client's permission, and
// remove `sample: true`. Samples never appear on the published site.
export const testimonials = [
  { sample: true, quote: "Your client's own words go here. Two or three sentences about choosing the plot work best.", name: "Client name", project: "Nanasu Village" },
  { sample: true, quote: "A second client's words go here. Paperwork, registration and how questions were answered are worth quoting.", name: "Client name", project: "NVN Green Park" },
  { sample: true, quote: "A third client's words go here. A line about the first evening in the new house will stay with people.", name: "Client name", project: "MAA Elite" },
];

// The careers page. To close a role, delete its block. With none left the page
// says so and still takes general applications.
export const careers = {
  roles: [
    {
      // From the job advertised under the company's name on 2 December 2026.
      title: "Senior civil site engineer",
      place: "Bengaluru, on site",
      type: "Full-time",
      experience: "4 to 8 years",
      text: "You run the work on the ground: what gets built, in what order, and whether it is good enough to stay.",
      work: ["Site execution", "Bills of quantities and estimates", "Contractor billing", "Quality control"],
      needs: ["BE or B.Tech in civil engineering", "Residential, villa or commercial projects behind you", "AutoCAD, Excel and MS Project"],
    },
  ],
  // The floors of the building on the careers page, from the ground up. Also
  // offered in the form to people who do not fit an open role.
  teams: [
    ["Site and civil engineering", "Levels, drains, concrete and crews. If it is not right here, nothing above it is."],
    ["Planning and design", "Layouts and homes drawn so that people can build them, and want to live in them."],
    ["Sales and site visits", "Walking families around the land, and giving straight answers to hard questions."],
    ["Accounts and paperwork", "Titles, approvals, bills and registrations. The quiet work that keeps promises."],
  ],
};
