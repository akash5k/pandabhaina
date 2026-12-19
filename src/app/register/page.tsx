"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CeremonyMultiSelect } from "@/components/ceremony-multi-select";
import { ImageUploadField } from "@/components/image-upload-field";
import { LanguageMultiSelect } from "@/components/language-multi-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type RegisterRole = "END_USER" | "PANDA";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole: RegisterRole =
    searchParams.get("role")?.toUpperCase() === "PANDA" ? "PANDA" : "END_USER";
  const [userType, setUserType] = useState<RegisterRole>(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [languageIds, setLanguageIds] = useState<number[]>([]);
  const [serviceIds, setServiceIds] = useState<number[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          city,
          password,
          userType,
          ...(userType === "PANDA"
            ? {
                experienceYears,
                languageIds,
                serviceIds,
                imageUrl: imageUrl || null,
              }
            : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Registration failed.");
        setLoading(false);
        return;
      }

      if (userType === "PANDA") {
        toast.success("Panda account created", {
          description:
            "Your profile is pending admin verification. Sign in to view your status.",
        });
        router.push("/login");
        return;
      }

      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      toast.success("Welcome to Panda Bhaina!");
      if (signInRes?.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        router.push("/login");
      }
    } catch {
      toast.error("Unable to register right now.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SiteHeader />

      <main className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12 bg-surface-container-low">
        <div className="w-full max-w-lg flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-2">
            <Badge
              variant="outline"
              className="px-3.5 py-1.5 rounded-full bg-tertiary-container border-gold-accent/40 text-on-tertiary-container font-label text-[12px] tracking-[1.2px] uppercase font-semibold"
            >
              Join Panda Bhaina
            </Badge>
            <h1 className="font-headline text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-semibold text-secondary">
              Create your account
            </h1>
            <p className="font-body text-[15px] text-on-surface-variant">
              Register as a Devotee to book pujas or as a Panda / Pujari to
              offer services.
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6">
            <Tabs
              value={userType}
              onValueChange={(v) => setUserType(v as RegisterRole)}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 bg-surface-container-low">
                <TabsTrigger value="END_USER">Devotee</TabsTrigger>
                <TabsTrigger value="PANDA">Panda / Pujari</TabsTrigger>
              </TabsList>
            </Tabs>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="reg-name"
                  className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                >
                  Full Name
                </Label>
                <Input
                  id="reg-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder={
                    userType === "PANDA"
                      ? "e.g., Pandit Raghunath Mishra"
                      : "Enter your full name"
                  }
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-surface border-outline-variant"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="reg-email"
                    className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                  >
                    Email Address
                  </Label>
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="reg-phone"
                    className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                  >
                    Phone Number
                  </Label>
                  <Input
                    id="reg-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+91"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="reg-city"
                    className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                  >
                    City in Odisha
                  </Label>
                  <Input
                    id="reg-city"
                    type="text"
                    required
                    placeholder="e.g., Bhubaneswar, Puri"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="reg-password"
                    className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                  >
                    Password
                  </Label>
                  <Input
                    id="reg-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-surface border-outline-variant"
                  />
                </div>
              </div>

              {userType === "PANDA" ? (
                <div className="flex flex-col gap-4 pt-2 border-t border-outline-variant">
                  <ImageUploadField value={imageUrl} onChange={setImageUrl} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="reg-exp"
                        className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant"
                      >
                        Experience (Years)
                      </Label>
                      <Input
                        id="reg-exp"
                        type="number"
                        min={0}
                        placeholder="e.g., 10"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                        className="bg-surface border-outline-variant"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <Label className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant">
                        Spoken Languages ({languageIds.length} selected)
                      </Label>
                      <LanguageMultiSelect
                        selected={languageIds}
                        onChange={setLanguageIds}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="font-label text-[12px] tracking-[1.2px] uppercase font-semibold text-on-surface-variant">
                      Puja Services Offered ({serviceIds.length} selected)
                    </Label>
                    <CeremonyMultiSelect
                      selected={serviceIds}
                      onChange={setServiceIds}
                    />
                  </div>
                </div>
              ) : null}

              <Button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-full py-3 h-auto bg-primary text-on-primary hover:bg-primary-container font-label text-[15px] font-medium"
              >
                {loading
                  ? "Creating account..."
                  : userType === "PANDA"
                  ? "Register as a Panda"
                  : "Create Devotee Account"}
              </Button>
            </form>

            <div className="pt-4 border-t border-outline-variant text-center">
              <p className="font-body text-[14px] text-on-surface-variant">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-label font-medium text-primary hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface flex items-center justify-center font-body text-on-surface-variant">
          Loading registration...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
