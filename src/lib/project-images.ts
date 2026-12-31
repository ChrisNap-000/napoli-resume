import type { StaticImageData } from "next/image";
import finance from "@/images/projects/finance.webp";
import heartDisease from "@/images/projects/heart-disease.webp";
import lacrosse from "@/images/projects/lacrosse.webp";
import organics from "@/images/projects/organics.webp";

/** Screenshots by project name, as spelled in seed/seed.sql. A project without one shows only text. */
export const projectImages: Record<string, { src: StaticImageData; alt: string } | undefined> = {
  "Personal Finance Dashboard": { src: finance, alt: "Monthly analysis page with income, expenses and spending by category" },
  "Heart Disease Risk Prediction Model": { src: heartDisease, alt: "Confusion matrix of predicted and actual heart disease" },
  "Organic Foods Survey Dashboard": { src: organics, alt: "Survey dashboard with willingness to pay, grocery spending and label effectiveness" },
  "Paupack Women's Lacrosse Stat Tracking": { src: lacrosse, alt: "Team statistics with win rate and goals by game" },
};
