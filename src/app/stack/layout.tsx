import { StackStrip } from "@/components/app-nav";

export default function StackLayout({ children }: { children: React.ReactNode }) {
  return <><StackStrip />{children}</>;
}
