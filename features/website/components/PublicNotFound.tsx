"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Home, Mail, Phone, PhoneCall, Ambulance, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT_INFO } from "@features/contact/data/contactData";

export function PublicNotFound() {
  const router = useRouter();

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const { phoneNumbers, email, hospitalName } = CONTACT_INFO;

  return (
    <main className="min-h-screen w-full bg-[#f7f8fa] text-[#152238] flex items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full space-y-8">
        {/* Main 404 Card */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {/* Top Brand Accent Bar */}
          <div className="bg-[#173b78] px-6 py-8 sm:px-10 sm:py-10 text-white relative overflow-hidden">
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-white/5" />

            <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-100">
                  Error 404 · Page Not Found
                </span>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  We couldn&apos;t find that page
                </h1>
              </div>
              <div className="text-6xl sm:text-7xl font-extrabold tracking-tighter text-white/25 select-none">
                404
              </div>
            </div>
          </div>

          {/* Body & Action Buttons */}
          <div className="p-6 sm:p-10 space-y-8">
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              The page you requested may have been moved, renamed, or is temporarily unavailable.
              You can return to our homepage, go back to the previous page, or contact{" "}
              <span className="font-semibold text-[#152238]">{hospitalName}</span> directly below.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="bg-synergy-blue hover:bg-[#173b78] text-white font-semibold rounded-xl px-6 h-11 shadow-sm"
              >
                <Link href="/">
                  <Home className="w-4 h-4 mr-2" />
                  Back to Home
                </Link>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleGoBack}
                className="border-slate-300 bg-white text-[#152238] hover:bg-slate-100 hover:text-[#152238] font-semibold rounded-xl px-6 h-11"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>

            {/* Hospital Contact Details */}
            <div className="pt-6 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#29498f]">
                  Hospital Contact &amp; 24×7 Helplines
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  Gorakhpur, Uttar Pradesh
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {/* 24x7 Emergency */}
                <a
                  href={`tel:${phoneNumbers.emergency}`}
                  className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 transition-colors hover:bg-rose-50"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
                    <PhoneCall className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                      24×7 Emergency
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#152238]">
                      {phoneNumbers.emergencyFormatted}
                    </p>
                  </div>
                </a>

                {/* Primary Helpline */}
                <a
                  href={`tel:${phoneNumbers.primary}`}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:bg-slate-100/80"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3fb] text-[#29498f]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Primary Helpline
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#152238]">
                      {phoneNumbers.primaryFormatted}
                    </p>
                  </div>
                </a>

                {/* Ambulance & Secondary */}
                <a
                  href={`tel:${phoneNumbers.secondary}`}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:bg-slate-100/80"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3fb] text-[#29498f]">
                    <Ambulance className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Ambulance &amp; Desk
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#152238]">
                      {phoneNumbers.secondaryFormatted}
                    </p>
                  </div>
                </a>

                {/* Admission Desk */}
                <a
                  href={`tel:${phoneNumbers.admissionDesk}`}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:bg-slate-100/80"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3fb] text-[#29498f]">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Admission Desk
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#152238]">
                      {phoneNumbers.admissionDeskFormatted}
                    </p>
                  </div>
                </a>

                {/* Email */}
                <a
                  href={`mailto:${email}`}
                  className="sm:col-span-2 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:bg-slate-100/80"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3fb] text-[#29498f]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Hospital Email
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#152238] break-all">
                      {email}
                    </p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
