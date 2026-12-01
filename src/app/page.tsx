import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Laptop,
  MapPin,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DomainsSection, FaqSection } from "@/components/LandingInteractive";
import { KORLANCE_CONTACT } from "@/lib/constants";
import { getSafePublicProgramData } from "@/lib/public-config";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const program = await getSafePublicProgramData();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />

      <main className="flex-1 pb-20 md:pb-0">
        {/* 1. Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50/70 to-purple-50 pt-12 pb-16 sm:pt-16 sm:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-bold text-indigo-700 shadow-sm">
                  <Rocket className="h-3.5 w-3.5 text-purple-600" />
                  3-Month Training + Live Month 3 Internship • Online & Bengaluru Offline
                </span>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]">
                  Learn. Build. Get Hired.{" "}
                  <span className="korlance-gradient-text">Your Career Starts at Korlance.</span>
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
                  3 months of industry-focused training and a real internship, with a
                  performance-based stipend of{" "}
                  <strong className="text-indigo-700">{program.stipendMaxText}</strong>.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/register"
                    className="korlance-gradient inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-base font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.01] hover:opacity-95"
                  >
                    Enroll Now — Book Seat from ₹{program.regFeeOption1}
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <a
                    href="#domains"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-4 text-base font-bold text-slate-800 transition hover:border-indigo-400 hover:text-indigo-700"
                  >
                    Explore 16 Domains
                  </a>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> UPI / Cards / Netbanking via Razorpay
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Training + Internship Certificates
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Stipend is performance-based
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-xl shadow-indigo-900/5 sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Transparent 2-Stage Fee
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      Same For All 16 Domains
                    </span>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                      <div className="text-xs font-bold uppercase text-indigo-700">
                        Stage 1 • Seat Booking (Today)
                      </div>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-slate-900">
                          ₹{program.regFeeOption1.toLocaleString("en-IN")} or ₹{program.regFeeOption2.toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs text-slate-600">your choice</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Locks your batch slot & generates your verified Korlance Registration ID.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <div className="text-xs font-bold text-blue-700">Stage 2 • Online</div>
                        <div className="mt-1 text-2xl font-extrabold text-slate-900">
                          ₹{program.onlineProgramFee.toLocaleString("en-IN")}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">Live remote cohort</div>
                      </div>
                      <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4">
                        <div className="text-xs font-bold text-purple-700">Stage 2 • Offline</div>
                        <div className="mt-1 text-2xl font-extrabold text-slate-900">
                          ₹{program.offlineProgramFee.toLocaleString("en-IN")}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">JP Nagar, Bengaluru</div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
                      <strong>Note:</strong>{" "}
                      {program.adjustRegFeeAgainstProgramFee
                        ? "Registration fee paid in Stage 1 is automatically adjusted against your Stage 2 program fee."
                        : "Stage 1 is your registration seat-booking fee; Stage 2 is the program fee."}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Motivational Story Strip */}
        <section className="korlance-gradient py-6 text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
            <div className="flex items-center gap-3">
              <Sparkles className="h-6 w-6 shrink-0 text-amber-300" />
              <div>
                <p className="text-lg font-extrabold tracking-tight">
                  &ldquo;Every expert was once a beginner.&rdquo;
                </p>
                <p className="text-xs text-indigo-100 sm:text-sm">
                  Start with guided fundamentals, ship real mini projects, and step into a live Month 3 internship with confidence.
                </p>
              </div>
            </div>
            <Link
              href="/register"
              className="shrink-0 rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              Start Your Journey
            </Link>
          </div>
        </section>

        {/* 3. Program Timeline */}
        <section id="timeline" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              3-Month Structured Roadmap
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              From Foundations to Real Internship Execution
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 font-extrabold text-blue-700">
                M1
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">
                Month 1: Core Training & Labs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Build rock-solid domain fundamentals with mentor-led sessions, structured practice exercises, and weekly milestone checkpoints.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 font-extrabold text-indigo-700">
                M2
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">
                Month 2: Mini Projects & Reviews
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Apply your skills by building real mini projects, getting direct mentor feedback, and strengthening your technical portfolio.
              </p>
            </div>

            <div className="rounded-3xl border-2 border-purple-200 bg-gradient-to-b from-white to-purple-50/50 p-7 shadow-sm">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl korlance-gradient font-extrabold text-white">
                M3
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900">
                Month 3: Live Internship & Evaluation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Work on live project deliverables with mentor guidance and performance evaluation for a stipend of {program.stipendMaxText}.
              </p>
            </div>
          </div>
        </section>

        {/* 4. 16 Domains */}
        <DomainsSection
          onlineFee={program.onlineProgramFee}
          offlineFee={program.offlineProgramFee}
        />

        {/* 5. What You Get */}
        <section className="bg-white border-y border-slate-200/80 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                Everything Included
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                What You Get at Korlance
              </h2>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Users,
                  title: "Industry Mentor Guidance",
                  desc: "Structured sessions, doubt resolution, and regular reviews from experienced domain mentors.",
                },
                {
                  icon: Briefcase,
                  title: "Mini Projects + Month 3 Live Project",
                  desc: "Hands-on mini projects in Month 1-2 followed by real live project tasks during Month 3.",
                },
                {
                  icon: Award,
                  title: "Training Completion Certificate",
                  desc: "Official completion certificate recognizing your 2-month technical training & mini-project milestones.",
                },
                {
                  icon: ShieldCheck,
                  title: "Verified Internship Certificate",
                  desc: "Unique Certificate ID verifiable publicly by recruiters at /verify/[certificateId].",
                },
                {
                  icon: Clock,
                  title: "Performance-Based Stipend Scope",
                  desc: `Qualifying Month 3 trainees are evaluated for a performance-based stipend of ${program.stipendMaxText}.`,
                },
                {
                  icon: CreditCard,
                  title: "Official PDF Receipts & Support",
                  desc: "Instant digital confirmation, OTP-protected Stage 2 portal, and itemized PDF payment receipts.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-[#f8faff] p-6"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl korlance-gradient text-white">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Online vs Offline Comparison */}
        <section id="modes" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              Flexible Learning Modes
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Online vs Offline Comparison
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-blue-200 bg-white p-8 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
                  <Laptop className="h-4 w-4" /> Online Mode
                </div>
                <div className="text-2xl font-extrabold text-slate-900">
                  ₹{program.onlineProgramFee.toLocaleString("en-IN")}
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                Learn from anywhere in India with live interactive classes, mentor check-ins, and remote project collaboration.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" /> Live remote training & recordings
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" /> Remote Month 3 internship sprint
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" /> All 16 domains available
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" /> Training + Internship certificates
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border-2 border-indigo-500 bg-white p-8 shadow-lg shadow-indigo-500/10">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 rounded-xl korlance-gradient px-3 py-1.5 text-sm font-bold text-white">
                  <Building2 className="h-4 w-4" /> Offline Mode (Bengaluru)
                </div>
                <div className="text-2xl font-extrabold text-slate-900">
                  ₹{program.offlineProgramFee.toLocaleString("en-IN")}
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                In-person classroom & lab immersion at our Bengaluru centre with face-to-face mentorship and team sprints.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" /> In-person mentorship & lab sessions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" /> Collaborative offline Month 3 internship
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" /> All 16 domains available
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span>{KORLANCE_CONTACT.address}</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 7. How It Works (4 Steps) */}
        <section className="bg-[#0b1633] py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <span className="inline-block rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-200">
                Simple 4-Step Process
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                How Enrollment Works
              </h2>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "01",
                  title: "Fill Registration Form",
                  desc: "Choose your domain, mode (Online/Offline), preferred batch, and seat booking amount (₹500 or ₹1,000).",
                },
                {
                  step: "02",
                  title: "Pay Stage 1 via UPI",
                  desc: "Complete instant UPI, card, or netbanking payment on Razorpay to receive your Registration ID.",
                },
                {
                  step: "03",
                  title: "Verify OTP & Pay Stage 2",
                  desc: "Open your secure email link, verify your Gmail OTP, and pay your Stage 2 Program Fee.",
                },
                {
                  step: "04",
                  title: "Train & Intern",
                  desc: "Begin Month 1-2 training, complete mini projects, and enter the Month 3 live internship.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
                >
                  <div className="text-xs font-extrabold tracking-widest text-indigo-400">
                    STEP {s.step}
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-white">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Stipend & Performance Criteria */}
        <section id="stipend" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-indigo-200 bg-white p-8 shadow-sm sm:p-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <span className="inline-block rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                  Performance-Based Stipend Policy
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Month 3 Internship Stipend ({program.stipendMaxText})
                </h2>
              </div>
              <Link
                href="/terms"
                className="text-sm font-bold text-indigo-600 hover:text-purple-600"
              >
                Read Full Stipend Terms →
              </Link>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                  Eligibility
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {program.stipendEligibility}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                  Performance Criteria
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {program.stipendCriteria}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                  Who Pays
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {program.stipendWhoPays}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                  Payment Date
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {program.stipendPaymentDate}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm font-semibold text-amber-900">
              {program.stipendDisclaimer}
            </div>
          </div>
        </section>

        {/* 9. Testimonials (Placeholders) */}
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              Learner Stories (Sample Placeholders)
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
              Built for Ambitious Learners
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                name: "[Student Name 1]",
                track: "Web Development • Online",
                quote:
                  "[Placeholder testimonial: Share how Month 1-2 mini projects and Month 3 live mentor reviews helped build real-world confidence.]",
              },
              {
                name: "[Student Name 2]",
                track: "Data Science • Bengaluru Offline",
                quote:
                  "[Placeholder testimonial: Highlight hands-on lab sessions at the JP Nagar Bengaluru centre and structured project feedback.]",
              },
              {
                name: "[Student Name 3]",
                track: "Embedded Systems • Online",
                quote:
                  "[Placeholder testimonial: Describe completing mini projects and earning verified Training & Internship certificates.]",
              },
            ].map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm italic leading-relaxed text-slate-600">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="text-sm font-bold text-slate-900">{t.name}</div>
                  <div className="text-xs font-medium text-indigo-600">{t.track}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 10. FAQ */}
        <FaqSection />

        {/* 11. Final Enroll Now CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="korlance-gradient rounded-3xl p-8 text-center text-white shadow-xl sm:p-14">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to Start Your 3-Month Transformation?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-indigo-100 sm:text-base">
              Book your seat today starting at ₹{program.regFeeOption1.toLocaleString("en-IN")} via UPI and take your first step toward real project mastery.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-extrabold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
              >
                Enroll Now
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-2xl border border-white/40 px-7 py-4 text-base font-bold text-white transition hover:bg-white/10"
              >
                Talk to Korlance Team
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 12. Sticky Mobile Enroll Button */}
      <div className="fixed inset-x-4 bottom-3 z-40 md:hidden">
        <Link
          href="/register"
          className="korlance-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-xl shadow-indigo-900/30"
        >
          Enroll Now (From ₹{program.regFeeOption1})
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <Footer />
    </div>
  );
}
