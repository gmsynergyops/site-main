"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { useTranslations, useLocale } from "next-intl";
import { CheckCircle2, Loader2, PhoneCall } from "lucide-react";

export default function RequestCallBackForm() {
  const t = useTranslations("footer.requestCallback");
  const locale = useLocale();
  const isHindi = locale === "hi";
  const [submitting, setSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<{ name: string; number: string } | null>(null);

  const formSchema = z.object({
    name: z
      .string()
      .min(3, isHindi ? "नाम कम से कम 3 अक्षरों का होना चाहिए" : "Name must be at least 3 characters")
      .max(80, isHindi ? "नाम 80 अक्षरों से अधिक नहीं हो सकता" : "Name cannot exceed 80 characters"),
    number: z
      .string()
      .min(10, isHindi ? "फ़ोन नंबर कम से कम 10 अंकों का होना चाहिए" : "Phone number must be at least 10 digits")
      .max(14, isHindi ? "फ़ोन नंबर बहुत लंबा है" : "Phone number too long")
      .regex(/^[0-9+\s-]+$/, isHindi ? "कृपया एक मान्य फ़ोन नंबर दर्ज करें" : "Please enter a valid phone number"),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      number: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setSubmitting(true);
    try {
      // 1. Save directly to MongoDB via local API
      const res = await fetch("/api/callbacks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name.trim(),
          number: data.number.trim(),
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || (isHindi ? "कॉल-बैक अनुरोध विफल" : "Failed to submit callback request"));
      }

      // 2. Background Formspree notification (non-blocking)
      try {
        fetch("https://formspree.io/f/mwpoaewv", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: data.name,
            number: data.number,
            submittedAt: new Date().toISOString(),
          }),
        }).catch(() => {});
      } catch {
        // Formspree is non-blocking
      }

      // 3. Reassuring UI State & Confirmation Toast
      setSubmittedData({ name: data.name, number: data.number });
      setIsSubmitted(true);
      form.reset();

      toast.success(
        isHindi ? "कॉल-बैक अनुरोध दर्ज कर लिया गया है!" : "Callback Request Registered!",
        {
          description: isHindi
            ? `धन्यवाद ${data.name}! हमारी टीम शीघ्र ही आपके नंबर ${data.number} पर संपर्क (revert back) करेगी।`
            : `Thank you ${data.name}! Our reception desk will call and revert back to you shortly on ${data.number}.`,
          duration: 7000,
        }
      );
    } catch (error: any) {
      console.error("Callback submission error:", error);
      toast.error(isHindi ? "अनुरोध भेजने में विफल" : "Failed to Submit Request", {
        description: isHindi
          ? (error.message || "कृपया पुनः प्रयास करें या हमारे हेल्पलाइन नंबर 7234006597 पर कॉल करें।")
          : (error.message || "Please retry or call our helpline at 7234006597."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (isSubmitted && submittedData) {
    return (
      <div className="rounded-2xl border-2 border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/40 p-6 text-center space-y-3.5 animate-in fade-in zoom-in-95">
        <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-xs">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-bold text-emerald-950 dark:text-emerald-100">
            {isHindi ? "कॉल-बैक अनुरोध प्राप्त हुआ!" : "Callback Request Received!"}
          </h3>
          <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 leading-relaxed max-w-md mx-auto">
            {isHindi ? (
              <>
                धन्यवाद <strong>{submittedData.name}</strong>! आपका विवरण सिनर्जी हॉस्पिटल डेस्क पर सफलतापूर्वक दर्ज हो गया है। हमारी टीम शीघ्र ही आपके दिए गए नंबर{" "}
                <span className="font-semibold underline decoration-emerald-500">{submittedData.number}</span> पर संपर्क (revert back) करेगी।
              </>
            ) : (
              <>
                Thank you <strong>{submittedData.name}</strong>! Your request has been securely registered with the Synergy Hospital desk. Our medical team will call and revert back to you shortly on{" "}
                <span className="font-semibold underline decoration-emerald-500">{submittedData.number}</span>.
              </>
            )}
          </p>
          <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
            {isHindi
              ? "त्वरित सहायता के लिए हमारी हेल्पलाइन 7234006597 पर संपर्क करें।"
              : "For immediate emergency support, call our helpline at 7234006597."}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setIsSubmitted(false);
            setSubmittedData(null);
          }}
          className="text-xs font-semibold border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
        >
          {isHindi ? "नया अनुरोध भेजें" : "Submit Another Request"}
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-3 w-full px-2 sm:px-3"
    >
      <div className="grid grid-cols-1 gap-3 md:gap-4">
        {/* Name Field */}
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <div data-invalid={fieldState.invalid}>
              <label htmlFor="name" className="block text-xs md:text-sm font-medium mb-1">
                {isHindi ? "पूरा नाम" : "Full Name"} <span className="text-red-500">*</span>
              </label>
              <Input
                {...field}
                id="name"
                placeholder={isHindi ? "उदा. राहुल शर्मा" : "e.g. Rahul Sharma"}
                className="text-gray-800 placeholder:text-neutral-500 font-medium h-10 md:h-11 text-xs md:text-sm border-primary"
                type="text"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && (
                <p className="text-xs text-red-500 mt-1">{fieldState.error?.message}</p>
              )}
            </div>
          )}
        />

        {/* Number Field */}
        <Controller
          name="number"
          control={form.control}
          render={({ field, fieldState }) => (
            <div data-invalid={fieldState.invalid}>
              <label htmlFor="number" className="block text-xs md:text-sm font-medium mb-1">
                {isHindi ? "फ़ोन नंबर" : "Phone Number"} <span className="text-red-500">*</span>
              </label>
              <Input
                {...field}
                id="number"
                placeholder={isHindi ? "उदा. 9876543210" : "e.g. 9876543210"}
                className="text-gray-800 placeholder:text-neutral-500 font-medium h-10 md:h-11 text-xs md:text-sm border-primary"
                type="tel"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && (
                <p className="text-xs text-red-500 mt-1">{fieldState.error?.message}</p>
              )}
            </div>
          )}
        />
      </div>

      <div className="pt-1">
        <Button
          type="submit"
          className="w-full h-10 md:h-11 text-xs md:text-sm flex items-center justify-center gap-2 font-semibold"
          size="default"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {isHindi ? "अनुरोध भेजा जा रहा है..." : "Submitting Request..."}
            </>
          ) : (
            <>
              <PhoneCall className="w-4 h-4" />
              {isHindi ? "कॉल-बैक का अनुरोध करें" : "Request A Call Back"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
