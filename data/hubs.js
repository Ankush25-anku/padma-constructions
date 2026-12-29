// KIADB hubs around Bengaluru, researched on 28 December 2026.
// Each fact is [text, source name, link]. Check them again every few months.
// `at` is longitude and latitude, approximate. `above` and `left` move the label.
export const hubs = [
  {
    id: "kambalipura",
    name: "Kambalipura",
    at: [77.82, 13.13],
    above: true,
    known: "New ground, with its companies still to come",
    facts: [
      ["The plan is 39 industrial plots on about 65 acres in Hoskote taluk. All 39 were still listed as available on 19 December 2026.", "Industrial Corridor Land Platform", "https://iclp.nicdc.in/explore/karnataka/bengaluru-rural/kambalipura-industrial-area"],
      ["The contract for its roads, drains and water supply was listed as awarded in September 2026.", "TenderKart", "https://tenderkart.in/authority/karnataka-industrial-areas-development-board/result?page=2"],
      ["Hoskote already has industry of its own. Volvo Group assembles trucks there.", "Volvo Group", "https://www.volvogroup.com/en-en/about-us/organization/our-production-facilities/hosakote.html"],
      ["The Satellite Town Ring Road is open from Hoskote to Dobbaspet, by way of Devanahalli.", "Oneindia, September 2026", "https://www.oneindia.com/bengaluru/strr-hoskote-hosur-interchange-opens-adding-a-new-link-to-bengaluru-s-outer-road-network-8212349.html"],
    ],
    // From the industrial area itself, as listed on the land platform above.
    distances: [["NH 648", "5.1 km"], ["Whitefield station", "25.6 km"], ["Bengaluru airport", "29.1 km"]],
  },
  {
    id: "malur",
    name: "Malur",
    at: [77.938, 13.003],
    known: "An established belt of smaller makers",
    facts: [
      ["Four phases spread over about 471 hectares, roughly 51 km from Bengaluru by road.", "Industry Experts", "https://www.industryexperts.co.in/industrial-area-profile/malur-i-ii-iii-iv-phase/karnataka"],
      ["A count in October 2026 traced 195 manufacturers here. Metal products and machinery are among the largest groups.", "BharatSeal", "https://www.bharatseal.io/industrial-area/malur-industrial-area"],
      ["The Bengaluru to Chennai expressway has an exit at Malur, and its 71 km Karnataka stretch from Hoskote is open.", "Oneindia", "https://www.oneindia.com/bengaluru/bengaluru-chennai-expressway-71-km-karnataka-stretch-from-hoskote-to-bethamangala-ready-for-drivers-4010565.html"],
    ],
  },
  {
    id: "narasapura",
    name: "Narasapura",
    at: [77.99, 13.133],
    known: "Two-wheelers and phones, at scale",
    facts: [
      ["Honda's plant can build 2.6 million two-wheelers a year.", "Honda, March 2026", "https://global.honda/en/newsroom/news/2026/2260319eng.html"],
      ["Tata Electronics assembles iPhones here. Its workforce was reported at nearly 20,000 in May 2025.", "The Ken", "https://the-ken.com/story/tata-electronics-has-been-bleeding-cash-for-iphones-trumps-tariffs-are-vindication/"],
      ["IndoSpace is putting ₹350 crore into a second industrial and logistics park.", "Construction World", "https://www.constructionworld.in/latest-construction-news/real-estate-news/indospace-invests-rs-3.5-billion-in-new-karnataka-logistics-park/100527"],
    ],
  },
  {
    id: "vemagal",
    name: "Vemagal",
    at: [78.06, 13.19],
    above: true,
    known: "The newest arrivals, helicopters included",
    facts: [
      ["India's first private-sector helicopter assembly line, for the Airbus H125, was inaugurated in February 2026.", "Airbus", "https://www.airbus.com/en/newsroom/press-releases/2026-02-tata-advanced-systems-inaugurates-airbus-h125-helicopter-production-line-to-boost-indias-vertical"],
      ["Krones of Germany opened a bottling machinery plant here in August 2026.", "Krones", "https://www.krones.com/en/company/press/krones-opens-new-plant-in-india.php"],
    ],
  },
  {
    id: "devanahalli",
    name: "Devanahalli",
    left: true,
    at: [77.735, 13.215],
    known: "Aerospace and electronics beside the airport",
    facts: [
      ["Boeing's 43-acre engineering campus opened in January 2024.", "Boeing India", "https://www.boeing.co.in/news/2024/bietc-b2-inauguration"],
      ["Foxconn's iPhone unit was reported to have hired 30,000 people in eight months.", "Deccan Herald", "https://www.deccanherald.com/amp/story/business%2Fcompanies%2Ffoxconn-hires-30000-workers-in-eight-months-at-devanahalli-plant-3839766"],
    ],
  },
  {
    id: "harohalli",
    name: "Harohalli",
    at: [77.47, 12.68],
    known: "Precision engineering on the Kanakapura side",
    facts: [
      ["KIADB acquired about 905 hectares here for industrial development.", "KIADB report, 2015", "https://environmentclearance.nic.in/writereaddata/Online/TOR/0_0_18_Nov_2015_2226367101AnnexurePFR.pdf"],
      ["Kawasaki has proposed investing up to ₹800 crore over ten years in its hydraulics unit.", "The South First, November 2026", "https://thesouthfirst.com/karnataka/karnataka-kawasaki-heavy-industries-to-invest-up-to-%E2%82%B9800-crore-to-expand-harohalli-unit-add-600-manufacturing-jobs/"],
    ],
  },
];

// General facts about the board itself.
export const kiadb = {
  intro: "KIADB is the Karnataka Industrial Areas Development Board, set up by the state in 1966. It acquires land, builds the roads, power and water that industry needs, and allots plots to companies. A 2017 government audit counted 162 of its industrial areas across 30 districts.",
  source: ["Comptroller and Auditor General of India", "https://cag.gov.in/uploads/download_audit_report/2017/Chapter_2_Performance_Audit_of_Report_No_8_of_2017_-_Economic_Sector_Government_of_Karnataka.pdf"],
  checks: [
    ["Real road distance", "Drive it once at 8:30 in the morning. A map cannot tell you about the queue at the gate."],
    ["What the nearest units make", "An assembly hall and a chemical plant are very different neighbours."],
    ["The truck route", "Find out which road the heavy vehicles use, and at what hours."],
    ["Water and air", "Ask for a water test, and visit on a still evening as well as a breezy morning."],
    ["The forest boundary", "Protected forests can limit building nearby. Ask to see the survey and the approvals."],
  ],
};
