import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Stage2PayClient } from "@/components/Stage2PayClient";
import { getSafePublicProgramData } from "@/lib/public-config";

export const dynamic = "force-dynamic";

export default async function Stage2PayPage({
  params,
}: {
  params: Promise<{ registrationId: string }>;
}) {
  const [{ registrationId }, program] = await Promise.all([
    params,
    getSafePublicProgramData(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <Stage2PayClient
          registrationCode={decodeURIComponent(registrationId)}
          turnstileSiteKey={program.turnstileSiteKey}
        />
      </main>
      <Footer />
    </div>
  );
}
