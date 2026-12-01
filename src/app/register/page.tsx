import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RegisterForm } from "@/components/RegisterForm";
import { getSafePublicProgramData } from "@/lib/public-config";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string }>;
}) {
  const [{ domain }, program] = await Promise.all([
    searchParams,
    getSafePublicProgramData(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            Korlance 3-Month Training &amp; Internship
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Register &amp; Book Your Seat
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Complete Stage 1 seat booking via UPI, cards, or netbanking. You will receive your Registration ID and secure Stage 2 link once payment is verified.
          </p>
        </div>

        <RegisterForm program={program} initialDomain={domain} />
      </main>
      <Footer />
    </div>
  );
}
