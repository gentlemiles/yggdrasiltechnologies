import type { Metadata } from "next";
import { getPortfolioProjectsSnapshot } from "@/lib/catalog-data";
import { PortfolioExperience } from "@/components/portfolio/PortfolioExperience";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio — Jeremiah Ogunkunle",
  description:
    "Explore the engineering portfolio of Jeremiah Ogunkunle, Principal Systems Architect and Founder of Yggdrasil Technologies Ltd (RC 9111368), Abuja, Nigeria.",
};

export default async function PortfolioPage() {
  const { projects } = await getPortfolioProjectsSnapshot();
  return <PortfolioExperience projects={projects} />;
}
