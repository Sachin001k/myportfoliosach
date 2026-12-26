export const person = {
  name: "Sachin Kumar",
  email: "krscghn@gmail.com",
  github: "https://github.com/Sachin001k",
  linkedin: "https://www.linkedin.com/in/sachin001k",
  leetcode: "https://leetcode.com/u/kumarsa/",
  gfg: "https://www.geeksforgeeks.org/user/krsc11h3/",
};

export type Stop = { title: string; role: string; body: string; art?: "school" | "thirty" | "wing" | "glider" | "ship" };
export const journey: Stop[] = [
  { title: "JNV Farrukhabad", role: "High school, Uttar Pradesh", body: "I finished high school at Jawahar Navodaya Vidyalaya, a residential public school.", art: "school" },
  { title: "JNV Rajgir, Nalanda", role: "Class 12 and Super 30, Bihar", body: "I completed class 12 while preparing for the JEE in a Super 30 batch. It got me to IIT.", art: "thirty" },
  { title: "IIT Kanpur", role: "B.Tech, Aerospace Engineering", body: "I analysed a NACA 0015 wing for an RC plane and simulated vehicle control in MATLAB.", art: "wing" },
  { title: "IIT Bombay", role: "M.Tech, Aerospace Engineering", body: "I studied glider design, gas dynamics and propulsion, and took up C++, data structures and robotics with ROS alongside.", art: "glider" },
  { title: "Athena Education", role: "Software Development Engineer, Mumbai", body: "I build and ship web and mobile apps with React, Next.js, Flutter and Supabase. I also contribute to open source, with a pull request to Electron in review.", art: "ship" },
  { title: "Next stop: a product company", role: "Open to software engineering roles", body: "I'm actively looking for a team where I can work on one product in depth, from the interface to the database." },
];

export const scenes = [
  { id: "web", title: "Web apps", body: "I build interfaces in React and Next.js with TypeScript and Tailwind CSS, from the first layout to the deployed site.", stack: "React, Next.js, TypeScript, Tailwind CSS" },
  { id: "mobile", title: "Mobile apps", body: "I write Android and iOS apps in Flutter. LivrCheck runs as a Flutter app and a website on one shared account and database.", stack: "Flutter, Dart" },
  { id: "backend", title: "Backends", body: "I design the schema, the API and the access rules. Each row is guarded in the database itself, so a bug in the interface can't leak someone else's data.", stack: "Node.js, Supabase, PostgreSQL, Firebase" },
  { id: "design", title: "Low-level design", body: "I study how code should be shaped before it grows: design patterns in Java, drawn in UML and written out as working examples.", stack: "Java, C++, UML, design patterns" },
] as const;

export type Project = { id: string; name: string; line: string; body: string; stack: string; live?: string; code: string };
const gh = (r: string) => `https://github.com/Sachin001k/${r}`;
export const projects: Project[] = [
  { id: "arena", name: "CodeComprehend Arena", line: "Practice for interviews where you read code you have never seen.", body: "JavaScript and Python run right in the browser, hidden tests check your fix, and a deliberately imperfect AI assistant tries to mislead you.", stack: "React, TypeScript, Monaco, Pyodide, Supabase", live: "https://code-comprehension-sigma.vercel.app", code: gh("code-comprehension") },
  { id: "athylift", name: "Athylift", line: "Connects underprivileged athletes with donors.", body: "I reworked the athlete profiles, funding requests and interface. Location and academy are hidden by the database for athletes under 18.", stack: "React, TypeScript, Tailwind CSS, Supabase", live: "https://athylift.com", code: gh("Athylift") },
  { id: "livrcheck", name: "LivrCheck", line: "Fatty-liver screening and daily habits, in 9 languages.", body: "The website and the Flutter app share one Supabase project, so health checks, logs and badges follow the person across devices.", stack: "Next.js, Flutter, Supabase", live: "https://livrcheckwebapp.vercel.app", code: gh("livrcheck_web_app") },
  { id: "autoship", name: "AutoShip", line: "Turns a project document into a shipped app.", body: "An agent pipeline that designs, builds, tests and releases a project. It stops for human approval after the design and again before release.", stack: "TypeScript, Claude Code, Supabase, Vercel", code: gh("AutoShip") },
  { id: "artisan", name: "Artisan Impact", line: "A shop and donation site for a children's art program.", body: "Cart, checkout with a map-based address form, Razorpay payments, order tracking and an admin dashboard.", stack: "JavaScript, Vercel Functions, Supabase, Razorpay", live: "https://artisan-impact-omega.vercel.app", code: gh("artisan-impact") },
  { id: "guesthouse", name: "N L Guest House", line: "Bookings for a marriage hall and guest house.", body: "Requests are validated on the server, and the confirmation page checks the booking in the database before it says yes.", stack: "Next.js, TypeScript, Supabase", live: "https://nl-guesthouse.vercel.app", code: gh("nl-guesthouse") },
];

/** Upstream projects I have forked. Pull requests are matched to these automatically. */
export const upstreams = [
  { repo: "electron/electron", name: "Electron", about: "Desktop apps with JavaScript, HTML and CSS", lang: "C++", stars: 124662 },
  { repo: "neutralinojs/neutralinojs", name: "Neutralinojs", about: "A lightweight cross-platform desktop framework", lang: "C++", stars: 8728 },
  { repo: "openmrs/openmrs-esm-patient-chart", name: "OpenMRS patient chart", about: "The patient chart in an open medical record system", lang: "TypeScript", stars: 97 },
  { repo: "JabRef/jabref", name: "JabRef", about: "A desktop manager for BibTeX and BibLaTeX libraries", lang: "Java", stars: 4990 },
  { repo: "mlpack/mlpack", name: "mlpack", about: "A fast, header-only machine learning library", lang: "C++", stars: 5749 },
  { repo: "openclaw/openclaw", name: "OpenClaw", about: "A personal AI assistant for any OS", lang: "TypeScript", stars: 396854 },
  { repo: "pshenok/server-survival", name: "Server Survival", about: "A tower defense game that teaches cloud architecture", lang: "JavaScript", stars: 6558 },
];
