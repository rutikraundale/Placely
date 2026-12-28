import { DesktopRequiredGate } from "@/components/layouts/DesktopRequiredGate";

export default function IdeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <DesktopRequiredGate>{children}</DesktopRequiredGate>;
}
