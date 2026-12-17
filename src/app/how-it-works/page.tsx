import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FadeInUp, GsapRevealSection } from "@/components/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DETAILED_STEPS = [
  {
    step: "01 / For Devotees",
    title: "Find a Panda",
    description:
      "Explore registered Pujaris and find someone suitable for your puja or ceremony. Filter by ritual type, city in Odisha, and spoken languages so your family feels completely at ease.",
    image: "/images/04_how_it_works_0.jpg",
    alt: "Devotee discovering a Pujari",
    reverse: false,
  },
  {
    step: "02 / For Pandas",
    title: "Create your profile",
    description:
      "Register as a Panda, share your experience and the puja services you offer. Present your lineage, temple traditions, and availability clearly for devotees seeking authentic guidance.",
    image: "/images/04_how_it_works_1.jpg",
    alt: "Pujari performing traditional rituals",
    reverse: true,
  },
  {
    step: "03 / Simple Bookings",
    title: "Connect and arrange",
    description:
      "Send a booking request and coordinate the details for your sacred occasion—including muhurat timing, puja samagri requirements, and ceremony location.",
    image: "/images/04_how_it_works_2.jpg",
    alt: "Ceremony calendar and lotus illustration",
    reverse: false,
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1">
        {/* Header Banner */}
        <section className="bg-surface-container-low border-b border-outline-variant py-12 md:py-16">
          <GsapRevealSection
            immediate
            className="max-w-4xl mx-auto px-6 md:px-10 text-center flex flex-col items-center gap-4"
          >
            <Badge
              variant="outline"
              role="status"
              className="gsap-reveal px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
            >
              Tradition Meets Convenience
            </Badge>

            <h1 className="gsap-reveal font-display text-[32px] leading-[38px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] font-bold text-secondary text-balance">
              Bringing devotees and Pandas together
            </h1>
            <p className="gsap-reveal font-body text-[17px] leading-[28px] text-on-surface-variant max-w-prose text-pretty">
              A dedicated platform for arranging puja services with ease across
              Odisha.
            </p>
          </GsapRevealSection>
        </section>

        {/* Detailed 3-Step Journey */}
        <section className="py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-8">
            {DETAILED_STEPS.map((item, index) => (
              <FadeInUp key={item.step} delay={index * 0.08}>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-10 shadow-sm">
                  <div
                    className={`lg:col-span-5 overflow-hidden rounded-lg aspect-[4/3] bg-surface-container-low ${
                      item.reverse ? "lg:order-2" : ""
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div
                    className={`lg:col-span-7 flex flex-col gap-2.5 ${
                      item.reverse ? "lg:order-1" : ""
                    }`}
                  >
                    <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary tabular-nums">
                      {item.step}
                    </span>
                    <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary">
                      {item.title}
                    </h2>
                    <p className="font-body text-[17px] leading-[28px] text-on-surface-variant text-pretty">
                      {item.description}
                    </p>
                  </div>
                </div>
              </FadeInUp>
            ))}
          </div>
        </section>

        {/* Dual CTA Band */}
        <section className="bg-surface-container-low border-t border-outline-variant py-14">
          <FadeInUp className="max-w-4xl mx-auto px-6 md:px-10 text-center flex flex-col items-center gap-6">
            <h2 className="font-headline text-[28px] leading-[36px] font-semibold text-secondary">
              We&apos;re getting ready to welcome you. Launching soon.
            </h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                href="/find-a-panda"
                className={cn(
                  buttonVariants(),
                  "rounded-full px-6 py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
                )}
              >
                Find a Panda
              </Link>
              <Link
                href="/for-pandas"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "rounded-full px-6 py-3 h-auto bg-surface-container-lowest text-secondary border-outline-variant hover:bg-surface-container-low hover:border-secondary font-label text-[15px] font-medium"
                )}
              >
                Register as a Panda
              </Link>
            </div>
          </FadeInUp>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
