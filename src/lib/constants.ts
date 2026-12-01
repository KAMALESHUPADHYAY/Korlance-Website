export const KORLANCE_DOMAINS = [
  {
    name: "Data Science",
    tagline: "Python, statistics, EDA, predictive modeling & business storytelling",
    category: "Data & AI",
  },
  {
    name: "Web Development",
    tagline: "Modern full-stack web apps with React, Next.js, APIs & databases",
    category: "Software",
  },
  {
    name: "AI/ML",
    tagline: "Supervised/unsupervised ML, neural networks & practical model deployment",
    category: "Data & AI",
  },
  {
    name: "Python",
    tagline: "Core Python, automation, OOP, APIs & real-world scripting projects",
    category: "Software",
  },
  {
    name: "Databases",
    tagline: "SQL, schema design, indexing, query tuning & PostgreSQL systems",
    category: "Software",
  },
  {
    name: "Cyber Security",
    tagline: "Network defense, OWASP security, vulnerability testing & threat analysis",
    category: "Security & Cloud",
  },
  {
    name: "IoT",
    tagline: "Sensors, microcontrollers, MQTT telemetry & connected smart systems",
    category: "Core & Hardware",
  },
  {
    name: "AutoCAD",
    tagline: "2D drafting, 3D modeling, blueprints & industry CAD standards",
    category: "Core & Hardware",
  },
  {
    name: "Digital Marketing",
    tagline: "SEO, performance ads, content funnels, analytics & campaign ROI",
    category: "Business & Growth",
  },
  {
    name: "Finance",
    tagline: "Financial modeling, valuation, corporate finance & risk analytics",
    category: "Business & Growth",
  },
  {
    name: "Data Analytics",
    tagline: "SQL, Excel, Power BI/Tableau dashboards & executive decision insights",
    category: "Data & AI",
  },
  {
    name: "App Development",
    tagline: "Cross-platform mobile apps, state management, REST APIs & releases",
    category: "Software",
  },
  {
    name: "UI/UX Design",
    tagline: "User research, wireframing, Figma design systems & interactive prototypes",
    category: "Design",
  },
  {
    name: "VLSI Design",
    tagline: "RTL design, Verilog/SystemVerilog, digital logic & verification flows",
    category: "Core & Hardware",
  },
  {
    name: "Embedded Systems",
    tagline: "Embedded C, ARM/AVR firmware, RTOS concepts & hardware interfacing",
    category: "Core & Hardware",
  },
  {
    name: "Cloud Computing",
    tagline: "Cloud architecture, containers, CI/CD, IAM & scalable deployments",
    category: "Security & Cloud",
  },
] as const;

export const DOMAIN_NAMES = KORLANCE_DOMAINS.map((d) => d.name) as [string, ...string[]];

export const QUALIFICATIONS = [
  "Diploma",
  "B.Tech",
  "BCA",
  "B.Sc",
  "MCA",
  "M.Tech",
  "Other",
] as const;

export const INDIAN_STATES_CITIES: Record<string, string[]> = {
  "Karnataka": ["Bengaluru", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Kalaburagi", "Other"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore", "Kurnool", "Other"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam", "Other"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Vellore", "Other"],
  "Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kollam", "Other"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad", "Other"],
  "Delhi": ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "Other"],
  "Uttar Pradesh": ["Lucknow", "Noida", "Ghaziabad", "Kanpur", "Varanasi", "Prayagraj", "Agra", "Other"],
  "Haryana": ["Gurugram", "Faridabad", "Panipat", "Ambala", "Karnal", "Other"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Other"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Other"],
  "West Bengal": ["Kolkata", "Howrah", "Siliguri", "Durgapur", "Asansol", "Other"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Gwalior", "Jabalpur", "Ujjain", "Other"],
  "Bihar": ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Other"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Puri", "Other"],
  "Punjab": ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Other"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Other"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Other"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Other"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Roorkee", "Haldwani", "Other"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi", "Other"],
  "Goa": ["Panaji", "Margao", "Vasco da Gama", "Other"],
  "Jammu & Kashmir": ["Srinagar", "Jammu", "Other"],
  "Chandigarh": ["Chandigarh", "Other"],
  "Puducherry": ["Puducherry", "Other"],
  "Other State / UT": ["Other"],
};

export const INDIAN_STATES = Object.keys(INDIAN_STATES_CITIES);

export const KORLANCE_CONTACT = {
  brandName: "Korlance",
  programTitle: "Korlance 3-Month Training & Internship",
  phone: "9963512006",
  email: "korlance256@gmail.com",
  address:
    "Korlance, Axis Bank building, RBI layout, Kothanur Main Road, JP Nagar 7th Phase, Bangaluru 560078",
  developerCredit: "Developed by Kamalesh Upadhyay",
} as const;

export const DEFAULT_BATCHES = [
  { name: "June 2026 Batch (Morning)", startDate: "2026-06-08", isActive: true, sortOrder: 1 },
  { name: "July 2026 Batch (Morning)", startDate: "2026-07-06", isActive: true, sortOrder: 2 },
  { name: "July 2026 Batch (Evening)", startDate: "2026-07-13", isActive: true, sortOrder: 3 },
  { name: "August 2026 Batch", startDate: "2026-08-03", isActive: true, sortOrder: 4 },
];

export const STATUS_META: Record<
  string,
  { label: string; badgeClass: string; description: string }
> = {
  REGISTRATION_PENDING: {
    label: "Registration Pending",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Awaiting Stage 1 registration payment verification.",
  },
  REGISTERED: {
    label: "Registered (Seat Booked)",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Stage 1 verified. Stage 2 program fee pending.",
  },
  FEE_PENDING: {
    label: "Program Fee Pending",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    description: "Stage 2 checkout initiated, awaiting payment confirmation.",
  },
  ENROLLED: {
    label: "Enrolled",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Both registration and program fee verified. Seat confirmed.",
  },
  TRAINING: {
    label: "Month 1-2 Training",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
    description: "Active in Month 1-2 structured training and mini projects.",
  },
  INTERNSHIP: {
    label: "Month 3 Internship",
    badgeClass: "bg-cyan-100 text-cyan-800 border-cyan-200",
    description: "Active in Month 3 live internship project and mentor evaluation.",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-green-100 text-green-800 border-green-200",
    description: "Completed 3-month training and internship program.",
  },
  FAILED: {
    label: "Payment Failed",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Last payment attempt failed. You can retry safely.",
  },
  REFUNDED: {
    label: "Refunded",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Payment refunded as per Korlance Refund Policy.",
  },
};
