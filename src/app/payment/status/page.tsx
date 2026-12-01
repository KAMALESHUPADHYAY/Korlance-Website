import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PaymentStatusClient } from "@/components/PaymentStatusClient";

export const dynamic = "force-dynamic";

export default async function PaymentStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ reg?: string; order?: string }>;
}) {
  const { reg = "", order = "" } = await searchParams;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <PaymentStatusClient regCode={reg} orderId={order} />
      </main>
      <Footer />
    </div>
  );
}
