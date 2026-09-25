import { useCampaigns } from "@/hooks/useSiteData";
import Icon from "@/components/ui/Icon";
import { Flame, Users, Vote } from "lucide-react";

const VotingHero = () => {
  const { data: allCampaigns = [] } = useCampaigns();
  const totalVotes = allCampaigns.reduce((sum, c) => sum + c.totalVotes, 0);
  const totalParticipants = allCampaigns.reduce(
    (sum, c) => sum + c.participants,
    0,
  );

  const stats = [
    {
      icon: Flame,
      label: "Live Campaigns",
      value: allCampaigns.length,
    },
    {
      icon: Vote,
      label: "Total Votes Cast",
      value: (totalVotes / 1000).toFixed(1) + "K",
    },
    {
      icon: Users,
      label: "Participants",
      value: totalParticipants,
    },
  ];

  return (
    <div className="w-full flex flex-col items-center text-center mb-14">
      {/* Label */}
      <div className="flex items-center gap-3 mb-4">
        <span className="w-8 h-px bg-brand"></span>
        <p className="text-brand text-xs font-bold tracking-widest uppercase">
          Voting Platform
        </p>
        <span className="w-8 h-px bg-brand"></span>
      </div>

      {/* Headline */}
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-5 leading-tight">
        Project{" "}
        <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-amber-300">
          Campaigns
        </span>
      </h1>

      {/* Subtext */}
      <p className="text-text-secondary max-w-xl text-sm leading-relaxed mb-8">
        Vote for your favorites. Support emerging talent, beauty queens,
        filmmakers, and performers. 1 free vote per day — or boost your champion
        with premium packages.
      </p>

      {/* Live Stats Bar */}
      <div className="flex items-center gap-8 flex-wrap justify-center">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center">
              <Icon icon={stat.icon} className="w-4 h-4 text-brand" />
            </div>
            <div className="text-left">
              <div className="text-text-primary font-bold text-base leading-none">
                {stat.value}
              </div>
              <div className="text-text-muted text-[10px] uppercase tracking-widest">
                {stat.label}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VotingHero;
