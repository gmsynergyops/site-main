"use client";

import { useLeadershipProfileData } from "@features/leadership/data/cms-json/useLeadershipProfileData";
import LeadershipPage from "./LeadershipMessagePage";

export default function DrAlokTiwariPage() {
  const data = useLeadershipProfileData("dr-alok-tiwari");
  if (!data) return null;
  return <LeadershipPage {...data} />;
}
