"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { useLocale } from "next-intl";
import { useLeadershipProfileData } from "@/data/norm/cms-json/useLeadershipProfileData";
import LeadershipPage, {
  LeadershipData,
} from "../Modules/discover-synergy/leadership/LeadershipMessagePage";
import { Loader2 } from "lucide-react";

interface Props {
  slug: string;
}

export default function UniversalLeadershipPage({ slug }: Props) {
  const locale = useLocale();
  const staticData = useLeadershipProfileData(slug);
  const [dbData, setDbData] = useState<LeadershipData | null>(null);
  const [loading, setLoading] = useState(!staticData);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (!staticData) {
      setLoading(true);
    }

    fetch("/api/admin/leadership")
      .then((res) => (res.ok ? res.json() : null))
      .then((res) => {
        if (!isMounted) return;
        if (!res?.leaders || !Array.isArray(res.leaders)) {
          if (!staticData) setFailed(true);
          return;
        }

        const match = res.leaders.find(
          (l: any) =>
            l.slug?.toLowerCase() === slug.toLowerCase() ||
            l.slug?.replace(/\s+/g, "-").toLowerCase() === slug.toLowerCase()
        );

        if (!match) {
          if (!staticData) setFailed(true);
          return;
        }

        const isHi = locale === "hi";
        const mappedData: LeadershipData = {
          name: isHi ? match.nameHi || match.nameEn : match.nameEn,
          designation: isHi ? match.roleHi || match.roleEn : match.roleEn,
          qualification: isHi
            ? match.qualificationHi || match.qualificationEn
            : match.qualificationEn || "",
          image: match.fullImage || match.image || staticData?.image || "/fallback-image.webp",
          supportingMessage: isHi
            ? match.supportingMessageHi || match.supportingMessageEn
            : match.supportingMessageEn || match.supportingMessageHi,
          greeting: isHi
            ? match.greetingHi || "नमस्ते एवं सादर अभिवादन,"
            : match.greetingEn || "Namaste and Warm Greetings,",
          message: Array.isArray(isHi ? match.messageHi : match.messageEn)
            ? isHi
              ? match.messageHi
              : match.messageEn
            : [isHi ? match.messageHi : match.messageEn].filter(Boolean),
          vision: {
            title: isHi
              ? match.visionTitleHi || "स्वास्थ्य सेवा के लिए हमारा दृष्टिकोण"
              : match.visionTitleEn || "Our Vision for Care",
            text: isHi
              ? match.visionTextHi || match.visionTextEn || ""
              : match.visionTextEn || "",
          },
          commitment: Array.isArray(isHi ? match.commitmentHi : match.commitmentEn)
            ? isHi
              ? match.commitmentHi
              : match.commitmentEn
            : [isHi ? match.commitmentHi : match.commitmentEn].filter(Boolean),
          closing: isHi
            ? match.closingHi || "सादर शुभकामनाओं सहित,"
            : match.closingEn || "With Warm Regards,",
          organization: isHi
            ? match.organizationHi ||
              "सिनर्जी सुपर-स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान"
            : match.organizationEn ||
              "Synergy Super Speciality Hospital & Cancer Institute",
        };

        setDbData(mappedData);
      })
      .catch(() => {
        if (isMounted && !staticData) setFailed(true);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug, locale, staticData]);

  const activeData = dbData || staticData;

  if (activeData) {
    return <LeadershipPage {...(activeData as any)} />;
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 bg-[#f7f8fa]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-slate-500">Loading leadership profile...</p>
      </div>
    );
  }

  return notFound();
}
