// Every piece of text on the site lives in this file. Facts come from the
// resume; keep the two in sync when either changes.

// The site shows time spent as whole years only. Dates stay here so the
// durations can be recalculated, but they are never displayed.
export function duration(from, to) {
  const months = (date) => {
    const [y, m = "1"] = date.split("-");
    return Number(y) * 12 + Number(m) - 1;
  };
  const n = Math.max(1, Math.round((months(to) - months(from) + 1) / 12));
  return `${n} ${n === 1 ? "year" : "years"}`;
}

export const profile = {
  firstName: "Firoz",
  lastName: "Shaik",
  fullName: "Shaik Firoz Ahmad",
  role: "Software Developer",
  tagline: "Software Developer",
  location: "India",
  intro:
    "I build applications end to end and take them to production: data models, APIs, payments, security, React front ends and the deployments that keep them running.",
  heroAside: "Turning business rules into reliable systems.",
  stats: [
    { value: 3, suffix: "+", label: "Years building\nproduction software" },
    { value: 10, suffix: "+", label: "Products\ncontributed to" },
  ],
  contact: {
    email: "shaikfirozahmad99@gmail.com",
    phone: "+91 63039 85485",
    linkedin: "linkedin.com/in/shaik-firoz-ahmad-b0b77b242",
    github: "github.com/FirozSkAhmad",
  },
};

export const projects = [
  {
    id: "fuelgenie",
    title: "FuelGenie",
    kind: "On-demand fuel delivery platform",
    status: "Principal backend author",
    summary:
      "The backend behind an operations dashboard and the customer, driver and sales apps: 71 data models, 396 REST endpoints, payments, access control and notifications. Later shipped React features on the front ends too.",
    scene: "route",
    href: "#systems",
  },
  {
    id: "dresscode",
    title: "DressCode",
    kind: "E-commerce & ERP platform",
    status: "Backend + admin dashboards",
    summary:
      "A store and ERP backend of 23 data models with Razorpay payments and Shiprocket shipping, AWB tracking and returns, plus React admin dashboards with barcodes and Excel/CSV import-export.",
    scene: "parcel",
    href: "#more-work",
  },
  {
    id: "mac",
    title: "MAC",
    kind: "Clinic & franchise management",
    status: "Sole backend author",
    summary:
      "A 40-model backend for appointments, doctors and patients, franchise and staff administration, inventory, leads, memberships, product commissions and a rewards ledger.",
    scene: "clinic",
    href: "#more-work",
  },
];

// Shorter entries under the featured projects.
export const moreWork = [
  {
    title: "FuelGenie front ends",
    note: "React 18 operations dashboard and React 19 customer web store: live bowser tracking on Leaflet maps, B2B pricing, the DPDP privacy centre and private-file rendering.",
    tag: "React",
  },
  {
    title: "MAC services",
    note: "RabbitMQ for asynchronous jobs, Google APIs, S3 uploads and scheduled cron work behind the clinic platform.",
    tag: "Node.js",
  },
  {
    title: "Client products",
    note: "Backends and admin dashboards for Lexodd clients, with S3 storage, barcode generation and Excel/CSV import-export.",
    tag: "MERN",
  },
];

// Nodes and edges of the FuelGenie architecture graph (3D section).
export const systemNodes = [
  { id: "customer", label: "Customer app", pos: [-3.5, 2.1, 0] },
  { id: "driver", label: "Driver app", pos: [-3.7, 0.7, 0.4] },
  { id: "sales", label: "Sales app", pos: [-3.7, -0.7, 0.4] },
  { id: "ops", label: "Ops dashboard", pos: [-3.5, -2.1, 0] },
  { id: "api", label: "Node / Express API", pos: [0, 0, 0.6], main: true },
  { id: "razorpay", label: "Razorpay", pos: [0, 2.55, -0.4] },
  { id: "sms", label: "SMS / OTP", pos: [-1.0, -2.55, -0.2] },
  { id: "notify", label: "Notifications", pos: [1.5, -2.55, 0.4] },
  { id: "mongo", label: "MongoDB", pos: [3.5, 1.5, 0] },
  { id: "redis", label: "Redis", pos: [3.7, 0, 0.4] },
  { id: "s3", label: "AWS S3", pos: [3.5, -1.5, 0] },
];

export const systemEdges = [
  ["customer", "api"],
  ["driver", "api"],
  ["sales", "api"],
  ["ops", "api"],
  ["api", "razorpay"],
  ["api", "sms"],
  ["api", "notify"],
  ["api", "mongo"],
  ["api", "redis"],
  ["api", "s3"],
];

export const caseStudies = [
  {
    title: "One API, four apps",
    area: "Architecture",
    body: "Designed a layered routes → controllers → services → models backend: 71 data models and 396 REST endpoints serving the operations dashboard and the customer, driver and sales apps.",
    nodes: ["customer", "driver", "sales", "ops", "api", "mongo"],
  },
  {
    title: "Who gets in, and to what",
    area: "Authentication",
    body: "JWT access and refresh tokens with SMS OTP sign-in through Fast2SMS, and role, team and module based access control for internal staff.",
    nodes: ["customer", "driver", "sales", "ops", "api", "sms"],
  },
  {
    title: "Payments without races",
    area: "Payments",
    body: "Built the Razorpay path for orders, payouts and signature-verified webhooks, and moved balance checks and settlement writes inside MongoDB transactions to close double-spend and webhook-replay races.",
    nodes: ["api", "razorpay", "mongo"],
  },
  {
    title: "Audited and compliant",
    area: "Security & privacy",
    body: "Closed all 34 findings from an internal audit and a third-party VAPT, from authentication bypass and NoSQL injection to CORS and personal data in logs. Then implemented India's DPDP Act: consent, data-principal rights, grievances, a breach register and an append-only audit trail.",
    nodes: ["api", "mongo", "s3"],
  },
  {
    title: "Notifications on every channel",
    area: "Messaging",
    body: "A multi-channel notification system covering FCM push, Web Push, email and SMS, with a recipient cache, invalidation hooks and an audit log.",
    nodes: ["api", "notify", "sms", "customer", "driver", "ops"],
  },
  {
    title: "Ready for production",
    area: "Operations",
    body: "Per-application Redis rate limiting, cache-stampede prevention and reconnection with backoff, then packaged for AWS with Docker and PM2 cluster mode, with deployment and handover docs for partner teams.",
    nodes: ["api", "redis", "mongo", "s3"],
  },
  {
    title: "Front ends too",
    area: "React",
    body: "Shipped features into the React operations dashboard and customer web store: paginated tables, B2B pricing breakdowns, live bowser tracking on Leaflet maps and the DPDP privacy centre.",
    nodes: ["customer", "ops", "api"],
  },
];

export const about = {
  heading: "From mechanical engineering to shipping production software.",
  paragraphs: [
    "I studied mechanical engineering at SRKR, trained as a backend developer at FunctionUp, and have spent three years at Lexodd Hypernova building and running production applications.",
    "I like owning a product end to end: modelling the data, designing the API, wiring in payments and logistics, securing it, building the screens on top and getting it deployed. FuelGenie, DressCode and MAC are where most of that work lives.",
  ],
};

export const experience = [
  {
    company: "Lexodd Hypernova",
    from: "2023-10",
    to: "2026-10",
    roles: [
      { title: "Senior Backend Developer", from: "2024-10", to: "2026-10" },
      { title: "Backend Developer", from: "2023-10", to: "2024-09" },
    ],
    points: [
      "Principal author and technical owner of the FuelGenie backend.",
      "Sole author of the MAC clinic and franchise management backend.",
      "Built the DressCode e-commerce and ERP backend, plus admin dashboards for other client products.",
      "Shipped React features into the FuelGenie operations dashboard and customer web store.",
      "Packaged services for AWS production and wrote the deployment and handover documents partner teams work from.",
    ],
  },
  {
    company: "FunctionUp",
    from: "2022-07",
    to: "2023-02",
    roles: [{ title: "Backend Developer Trainee" }],
    points: [
      "Trained in Node.js, Express and MongoDB, implemented the backends of five team projects and was a teaching assistant for the following batch.",
    ],
  },
];

export const education = [
  { title: "B.Tech, Mechanical Engineering", place: "Sagi Rama Krishnam Raju Engineering College (SRKR)", from: "2018", to: "2022" },
  { title: "Backend Developer Trainee", place: "FunctionUp", from: "2022-07", to: "2023-02" },
];

export const skills = [
  "Node.js",
  "Express",
  "MongoDB",
  "Mongoose",
  "Redis",
  "RabbitMQ",
  "Socket.IO",
  "REST APIs",
  "React",
  "Material UI",
  "Vite",
  "Leaflet",
  "AWS S3",
  "Docker",
  "PM2",
  "Razorpay",
  "Shiprocket",
  "Firebase Messaging",
  "Jest",
  "Git",
];

export const process = [
  { title: "Understand", body: "Pin down the business rules, users and edge cases before writing code.", icon: "search" },
  { title: "Model", body: "Design the data, indexes and API contracts the feature depends on.", icon: "database" },
  { title: "Build", body: "Implement the API, integrations and the screens on top in small, reviewable pieces.", icon: "code" },
  { title: "Harden", body: "Check security, edge cases and failure paths: retries, races and time zones.", icon: "shield" },
  { title: "Ship", body: "Deploy with Docker and PM2, then watch how it behaves in production.", icon: "send" },
];

export const quote = {
  text: "Good software isn't just what it does. It's what it does when things go wrong.",
  signature: "Firoz",
  cta: "Say hello",
};
