import Link from "next/link";
import { Sunrise } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  FadeInUp,
  GsapRevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  {
    step: "01 / For Devotees",
    title: "Find a Panda",
    description:
      "Explore registered Pujaris and find someone suitable for your puja or ceremony.",
    image: "/images/01_landing_1.jpg",
    alt: "Illustration of a devotee discovering a trusted Pujari",
  },
  {
    step: "02 / For Pandas",
    title: "Create your profile",
    description:
      "Register as a Panda, share your experience and the puja services you offer.",
    image: "/images/01_landing_2.jpg",
    alt: "An Odia Pujari performing traditional rituals with brass lamp and flowers",
  },
  {
    step: "03 / Simple Bookings",
    title: "Connect and arrange",
    description:
      "Send a booking request and coordinate the details for your sacred occasion.",
    image: "/images/01_landing_3.jpg",
    alt: "Illustration of a sacred ceremony calendar, lotus, and temple bell",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="relative overflow-hidden py-12 md:py-20">
          <GsapRevealSection
            immediate
            className="max-w-7xl mx-auto px-6 md:px-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Copy & CTAs */}
              <div className="lg:col-span-6 flex flex-col items-start gap-6">
                <Badge
                  variant="outline"
                  role="status"
                  className="gsap-reveal inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  A Sacred Connection, Coming Soon
                </Badge>

                <h1 className="gsap-reveal font-display text-[32px] leading-[38px] md:text-[56px] md:leading-[64px] tracking-[-0.5px] font-bold text-secondary text-balance">
                  Your Puja. Your Panda.
                </h1>

                <p className="gsap-reveal font-body text-[17px] leading-[28px] text-on-surface-variant max-w-prose text-pretty">
                  Finding the right Panda for your sacred occasions is about to
                  get easier. Discover and connect with Pujaris for puja
                  ceremonies — all in one place.
                </p>

                <div className="gsap-reveal flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto pt-1">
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

                <p className="gsap-reveal font-body text-[13px] leading-[20px] text-on-surface-variant flex items-center gap-2">
                  <Sunrise
                    className="w-4 h-4 text-tertiary shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    We&apos;re getting ready to welcome you. Launching soon.
                  </span>
                </p>
              </div>

              {/* Right Column: Temple-Arch Framed Hero Photograph */}
              <div className="lg:col-span-6 gsap-reveal">
                <div className="relative p-3 sm:p-4 bg-surface-container-low border border-outline-variant rounded-t-full rounded-b-xl shadow-sm">
                  <div className="overflow-hidden rounded-t-full rounded-b-lg border border-gold-accent/30 aspect-[4/3]">
                    <img
                      src="/images/01_landing_0.jpg"
                      alt="Traditional Odia Hindu puja ceremony performed by a Panda with brass diya lamps and flowers in a peaceful temple courtyard"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </GsapRevealSection>
        </section>

        {/* Trust / Introduction Section */}
        <section className="bg-surface-container-low border-y border-outline-variant py-12 md:py-16">
          <FadeInUp className="max-w-4xl mx-auto px-6 md:px-10 text-center flex flex-col items-center gap-4">
            <div
              className="flex items-center justify-center gap-4 w-full max-w-xs"
              aria-hidden="true"
            >
              <span className="h-px flex-1 bg-gold-accent/40" />
              <svg
                className="w-8 h-8 text-gold-accent shrink-0"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="16"
                  cy="16"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeDasharray="2 2"
                />
                <path
                  d="M16 6L18.5 13.5L26 16L18.5 18.5L16 26L13.5 18.5L6 16L13.5 13.5L16 6Z"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  fill="currentColor"
                  fillOpacity="0.12"
                />
              </svg>
              <span className="h-px flex-1 bg-gold-accent/40" />
            </div>

            <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary text-balance">
              Tradition meets convenience
            </h2>

            <p className="font-body text-[17px] leading-[28px] text-on-surface-variant max-w-prose text-pretty">
              Connect with Pujaris for your important rituals and ceremonies.
            </p>
          </FadeInUp>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-12 md:py-20">
          <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-8 md:gap-12">
            <FadeInUp className="max-w-2xl mx-auto text-center flex flex-col items-center gap-2">
              <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-secondary text-balance">
                Bringing devotees and Pandas together
              </h2>
              <p className="font-body text-[17px] leading-[28px] text-on-surface-variant text-pretty">
                A dedicated platform for arranging puja services with ease.
              </p>
            </FadeInUp>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {STEPS.map((item) => (
                <StaggerItem key={item.step} className="h-full">
                  <Card className="h-full flex flex-col bg-surface-container-lowest border-outline-variant rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-250 p-0 gap-0">
                    <div className="aspect-[4/3] w-full overflow-hidden bg-surface-container-low">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </div>
                    <CardHeader className="px-6 pt-6 pb-2 gap-1">
                      <span className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-primary tabular-nums">
                        {item.step}
                      </span>
                      <CardTitle className="font-title text-[22px] leading-[28px] font-semibold text-secondary">
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 pb-6 flex-1">
                      <p className="font-body text-[15px] leading-[24px] text-on-surface-variant text-pretty">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>

        {/* Panda Registration CTA Section */}
        <section id="for-pandas" className="py-12 md:py-16">
          <FadeInUp className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="relative overflow-hidden rounded-xl bg-secondary text-on-secondary px-6 py-12 md:px-16 md:py-16 border border-gold-accent/30">
              <svg
                className="hidden md:block absolute -right-12 -top-12 w-64 h-64 text-gold-accent/15 pointer-events-none"
                viewBox="0 0 200 200"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="62"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M100 20L114 86L180 100L114 114L100 180L86 114L20 100L86 86L100 20Z"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </svg>

              <div className="relative max-w-2xl flex flex-col items-start gap-4">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-on-secondary/10 border border-gold-accent/40 font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-tertiary-container">
                  Verified Pujari Network
                </span>

                <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] font-semibold text-on-secondary text-balance">
                  Are you a Panda / Pujari?
                </h2>

                <p className="font-body text-[17px] leading-[28px] text-on-secondary/85 text-pretty">
                  Join Panda Bhaina to list your Vedic ceremonies, languages,
                  and availability for devotees across Odisha.
                </p>

                <div className="pt-1">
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
              </div>
            </div>
          </FadeInUp>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
