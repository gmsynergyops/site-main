"use client";

import { useLeadershipProfileData } from "@features/leadership/data/cms-json/useLeadershipProfileData";
import LeadershipPage from "./LeadershipMessagePage";

export default function DrAnjaliJainPage() {
  const data = useLeadershipProfileData("dr-anjali-jain");
  if (!data) return null;
  return <LeadershipPage {...data} />;
}
