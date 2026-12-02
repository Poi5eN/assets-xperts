import { FollowPrompt } from "@/components/notifications/follow-prompt";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const showChrome = process.env.HOLDING_PAGE !== "true";
  return (
    <div className="flex min-h-dvh flex-col">
      {showChrome && <SiteHeader />}
      {children}
      {showChrome && <FollowPrompt />}
      <SiteFooter />
    </div>
  );
}
