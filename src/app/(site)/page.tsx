import Home from "@/components/Home";
import { Metadata } from "next";
import "@/app/css/sticky.css";
import "@/app/css/style.css";
export const metadata: Metadata = {
  title: "الرئيسية",
};

export default function HomePage() {
  return <Home />;
}
