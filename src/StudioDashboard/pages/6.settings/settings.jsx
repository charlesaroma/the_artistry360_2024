/* Studio Settings */
import { useAuth } from "@/store/context/AuthContext";
import AccountSection from "./sections/AccountSection";
import DevicesSection from "./sections/DevicesSection";
import NotificationsSection from "./sections/NotificationsSection";
import SiteSection from "./sections/SiteSection";
import TeamSection from "./sections/TeamSection";

/**
 * Your account, where you're signed in and which emails you get; for a
 * Super Admin, the team too. Each section saves on its own.
 */
export default function StudioSettings() {
  const { admin } = useAuth();
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <header>
        <h1 className="mb-2 text-2xl font-bold text-text-primary md:text-3xl">Settings</h1>
        <p className="text-sm text-text-muted">Your account, your devices and your emails{admin.role === "super-admin" ? ", and who's on the team" : ""}.</p>
      </header>
      <AccountSection />
      <DevicesSection />
      <NotificationsSection />
      {admin.role === "super-admin" && <TeamSection />}
      <SiteSection />
    </div>
  );
}
