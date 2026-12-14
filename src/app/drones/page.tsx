import type { Metadata } from "next";
import { DronesExperience } from "@/components/drones/DronesExperience";

export const metadata: Metadata = {
  title: "Drone & Aerial Services",
  description:
    "Commercial 4K drone videography, aerial photography, real-estate showcases, and construction site documentation across Abuja and Nigeria by Yggdrasil Technologies Ltd.",
};

export default function DronesPage() {
  return <DronesExperience />;
}
