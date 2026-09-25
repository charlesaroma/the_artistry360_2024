import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { Bell, CircleCheck, CircleUserRound, Save, Settings } from "lucide-react";

const inputClass =
  "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
const labelClass =
  "text-text-secondary text-xs font-bold uppercase tracking-widest mb-2 block";

const SettingSection = ({ icon, title, children }) => (
  <div className="bg-surface-card border border-border-subtle rounded-2xl p-6">
    <div className="flex items-center gap-3 mb-6">
      <div className="p-2 rounded-lg bg-brand/10 text-brand">
        <Icon icon={icon} className="w-5 h-5" />
      </div>
      <h3 className="text-text-primary font-bold text-sm uppercase tracking-widest">
        {title}
      </h3>
    </div>
    {children}
  </div>
);

const StudioSettings = () => {
  {
    /* ─── State Management ─── */
  }
  const [profile, setProfile] = useState({
    name: "Admin User",
    email: "admin@artistry360.ug",
    phone: "+256 700 000 000",
  });

  const [siteSettings, setSiteSettings] = useState({
    siteName: "The Artistry360",
    tagline: "Shaping Africa's Next Generation of Screen Talent",
    currency: "UGX",
    timezone: "Africa/Kampala",
  });

  const [notifications, setNotifications] = useState({
    emailOnNewInquiry: true,
    emailOnVoteMilestone: true,
    emailOnNewTalent: false,
    browserNotifications: true,
  });

  const [saved, setSaved] = useState(false);

  {
    /* ─── Handlers ─── */
  }
  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="w-full flex justify-center py-2 relative z-0 overflow-hidden">
      {/* ─── Background Elements ─── */}
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[300px] h-[300px] bg-brand/5 rounded-full blur-[80px]"></div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ─── Header ─── */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            Settings
          </h1>
          <p className="text-text-muted text-sm">
            Manage your admin profile, site configuration, and notification
            preferences.
          </p>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-8">
          {/* ─── Profile Section ─── */}
          <SettingSection
            icon={CircleUserRound}
            title="Studio Profile"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  className={inputClass}
                  value={profile.name}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Email Address</label>
                <input
                  type="email"
                  className={inputClass}
                  value={profile.email}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  className={inputClass}
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Password</label>
                <input
                  type="password"
                  className={inputClass}
                  placeholder="••••••••"
                  disabled
                />
                <button
                  type="button"
                  className="text-brand text-xs font-bold mt-2 hover:underline cursor-pointer"
                >
                  Change Password
                </button>
              </div>
            </div>
          </SettingSection>

          {/* ─── Site Configuration Section ─── */}
          <SettingSection icon={Settings} title="Site Configuration">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Site Name</label>
                <input
                  className={inputClass}
                  value={siteSettings.siteName}
                  onChange={(e) =>
                    setSiteSettings((p) => ({ ...p, siteName: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Tagline</label>
                <input
                  className={inputClass}
                  value={siteSettings.tagline}
                  onChange={(e) =>
                    setSiteSettings((p) => ({ ...p, tagline: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Default Currency</label>
                <select
                  className={inputClass + " cursor-pointer"}
                  value={siteSettings.currency}
                  onChange={(e) =>
                    setSiteSettings((p) => ({ ...p, currency: e.target.value }))
                  }
                >
                  <option value="UGX">UGX — Ugandan Shilling</option>
                  <option value="KES">KES — Kenyan Shilling</option>
                  <option value="USD">USD — US Dollar</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Timezone</label>
                <select
                  className={inputClass + " cursor-pointer"}
                  value={siteSettings.timezone}
                  onChange={(e) =>
                    setSiteSettings((p) => ({ ...p, timezone: e.target.value }))
                  }
                >
                  <option value="Africa/Kampala">Africa/Kampala (EAT)</option>
                  <option value="Africa/Nairobi">Africa/Nairobi (EAT)</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
            </div>
          </SettingSection>

          {/* ─── Notifications Section ─── */}
          <SettingSection
            icon={Bell}
            title="Notification Preferences"
          >
            <div className="flex flex-col gap-4">
              {[
                {
                  key: "emailOnNewInquiry",
                  label: "Email me when a new inquiry is submitted",
                },
                {
                  key: "emailOnVoteMilestone",
                  label: "Email me when a campaign reaches a voting milestone",
                },
                {
                  key: "emailOnNewTalent",
                  label: "Email me when new talent is onboarded",
                },
                {
                  key: "browserNotifications",
                  label: "Enable browser push notifications",
                },
              ].map((pref) => (
                <label
                  key={pref.key}
                  className="flex items-center justify-between gap-4 cursor-pointer group"
                >
                  <span className="text-text-secondary text-sm group-hover:text-text-primary transition-colors">
                    {pref.label}
                  </span>
                  <div
                    onClick={() =>
                      setNotifications((p) => ({
                        ...p,
                        [pref.key]: !p[pref.key],
                      }))
                    }
                    className={`w-11 h-6 shrink-0 rounded-full transition-colors cursor-pointer relative ${notifications[pref.key] ? "bg-brand" : "bg-border-subtle"}`}
                  >
                    <div
                      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${notifications[pref.key] ? "translate-x-5.5" : "translate-x-0.5"}`}
                    ></div>
                  </div>
                </label>
              ))}
            </div>
          </SettingSection>

          {/* ─── Save Button ─── */}
          <div className="flex justify-end">
            <button
              type="submit"
              className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm uppercase tracking-widest transition-all cursor-pointer ${saved ? "bg-success text-surface-primary" : "bg-brand text-surface-primary hover:bg-brand-light shadow-[0_0_15px_rgba(246,125,18,0.3)]"}`}
            >
              <Icon
                icon={saved ? CircleCheck : Save}
                className="w-5 h-5"
              />
              <span>{saved ? "Saved!" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudioSettings;
