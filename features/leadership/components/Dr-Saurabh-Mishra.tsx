"use client";

import { useLeadershipProfileData } from "@features/leadership/data/cms-json/useLeadershipProfileData";
import LeadershipPage from "./LeadershipMessagePage";

export default function DrSaurabhMishraPage() {
  const data = useLeadershipProfileData("dr-saurabh-mishra");
  if (!data) return null;
  return <LeadershipPage {...data} />;
}
