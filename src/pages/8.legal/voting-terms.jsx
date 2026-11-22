/* Voting Terms */
import { NavLink } from "react-router-dom";
import Icon from "@/components/ui/Icon";
import { Banknote, ClipboardCheck, FilePen, Mail, Scale, ShieldUser, UserCheck, Vote } from "lucide-react";

const VotingTerms = () => {
  const sections = [
    {
      id: "eligibility",
      icon: UserCheck,
      title: "1. Eligibility & Account Registration",
      content: [
        "By using the Artistry360 Voting Platform, you agree to these Terms and Conditions.",
        "Campaign Organizers must register for an account and provide accurate organizational information. All organizer accounts are subject to review and approval by The Artistry360 administration before activation.",
        "To vote, you sign in with your Google or Apple account. This lets us count one free vote per person and helps prevent vote manipulation. You do not need to create a separate Artistry360 account.",
        "You must be at least 16 years of age to use this platform. By registering, you confirm that you meet this requirement.",
      ],
    },
    {
      id: "campaigns",
      icon: Vote,
      title: "2. Campaign Creation & Management",
      content: [
        "Campaign Organizers may create voting campaigns which must be reviewed and approved by The Artistry360 administrators before going live.",
        "Organizers are responsible for the accuracy and appropriateness of all campaign content, including participant names, images, and descriptions.",
        "The Artistry360 reserves the right to reject, suspend, or remove any campaign that violates these terms, contains inappropriate content, or is deemed fraudulent.",
        "Organizers may have up to 3 active campaigns running simultaneously unless otherwise authorized by Artistry360.",
        "All participant images must have the consent of the individuals depicted. Organizers bear full responsibility for obtaining such consent.",
      ],
    },
    {
      id: "voting",
      icon: Vote,
      title: "3. Voting Rules & Fair Play",
      content: [
        "Each voter is entitled to 1 free vote per campaign per day; a new day starts at midnight, East Africa Time (UTC+3). To keep voting fair, each device may cast 1 free vote per campaign per day, whichever account is signed in on it, and the number of free votes from a single network is limited.",
        "Any attempt to manipulate votes through bots, VPNs, fake accounts, multiple devices, or any other means is strictly prohibited and will result in immediate disqualification of affected votes.",
        "The Artistry360 reserves the right to audit, adjust, or invalidate votes that are suspected to be fraudulent.",
        "Vote counts displayed are updated in real-time but may be subject to adjustment following fraud reviews.",
      ],
    },
    {
      id: "payments",
      icon: Banknote,
      title: "4. Paid Votes & Financial Terms",
      content: [
        "Boost votes and VIP voter packages may be purchased through the platform via PesaPal (Mobile Money, Card, or Bank Transfer).",
        "A VIP voter package gives the campaign's VIP votes to the contestant the voter chooses when payment is confirmed, then automatically every 24 hours until voting closes, without the voter having to vote. The voter can change the contestant at any time, from the next day's votes on. These automatic votes replace the VIP voter's free daily vote.",
        "Vote pricing is set by the Campaign Organizer and clearly displayed before purchase. The Artistry360 charges a 40% platform commission on all paid votes.",
        "All payments are final and non-refundable once votes have been applied to a participant's total, unless the campaign is cancelled or found to be fraudulent.",
        "Campaign Organizers receive their revenue share (60% of paid vote income) at the conclusion of the campaign, processed within 14 business days.",
        "The Artistry360 is not a financial institution. All payment processing is handled through PesaPal's secure payment infrastructure.",
      ],
    },
    {
      id: "privacy",
      icon: ShieldUser,
      title: "5. Privacy & Data Protection",
      content: [
        "To count one free vote per person, we use the name and email address of the Google or Apple account you sign in with. These are not shared with Campaign Organizers or third parties.",
        "To enforce the per-device and per-network limits, we store only scrambled (hashed) versions of your device identifier and IP address, which cannot be turned back into the originals. They are used only to protect the integrity of the vote.",
        "We do not store your payment card or mobile money details. Paid votes are processed entirely by PesaPal, and we keep only the transaction reference and your account email.",
        "Campaign Organizers may access aggregated analytics about their campaigns (total votes, trends, revenue) but cannot access individual voter identities.",
        "Your data is processed in accordance with Ugandan data protection laws and the platform's Privacy Policy.",
      ],
    },
    {
      id: "organizer-responsibilities",
      icon: ClipboardCheck,
      title: "6. Campaign Organizer Responsibilities",
      content: [
        "Organizers agree that all campaign content is lawful, does not infringe on intellectual property rights, and does not contain hate speech, discrimination, or defamatory content.",
        "Organizers are responsible for communicating these voting rules to their participants and audience.",
        "Organizers must not engage in practices that artificially inflate vote counts or undermine the integrity of the voting process.",
        "Organizers agree to pay any applicable taxes on revenue earned through the platform in accordance with local laws.",
      ],
    },
    {
      id: "disputes",
      icon: Scale,
      title: "7. Disputes & Liability",
      content: [
        "The Artistry360 acts as a platform provider and is not responsible for the outcome of any campaign or voting event.",
        "Disputes between Campaign Organizers and participants should be resolved directly between the involved parties. The Artistry360 may mediate at its discretion.",
        "The Artistry360's total liability in any dispute shall not exceed the platform commission earned from the specific campaign in question.",
        "These terms are governed by the laws of the Republic of Uganda.",
      ],
    },
    {
      id: "modifications",
      icon: FilePen,
      title: "8. Modifications & Termination",
      content: [
        "The Artistry360 reserves the right to modify these terms at any time. Users will be notified of material changes via email or platform notification.",
        "The Artistry360 may terminate or suspend any user account that violates these terms without prior notice.",
        "Continued use of the platform after modifications constitutes acceptance of the updated terms.",
      ],
    },
  ];

  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans page-top section-b relative z-0 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[400px] h-[400px] bg-brand/6 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-brand/4 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full shell [--shell-max:56rem]">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="flex items-center gap-3 mb-4">
            <p className="text-brand text-xs font-bold tracking-widest uppercase">
              Legal
            </p>
          </div>
          <h1 className="text-title mb-4">
            Voting Platform{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Terms & Conditions
            </span>
          </h1>
          <p className="text-text-secondary text-sm max-w-xl leading-relaxed">
            By using the Artistry360 Voting Platform — as a voter, campaign
            organizer, or participant — you agree to abide by these terms.
          </p>
          <div className="mt-6 px-4 py-2 bg-surface-card/60 border border-border-default rounded-xl">
            <span className="text-text-muted text-xs font-bold uppercase tracking-widest">
              Last Updated: November 22, 2026
            </span>
          </div>
        </div>

        {/* Sections */}
        <div className="flex flex-col gap-8">
          {sections.map((section) => (
            <div
              key={section.id}
              id={section.id}
              className="bg-surface-card/40 backdrop-blur-sm border border-border-default rounded-2xl p-6 md:p-8 hover:border-brand/20 transition-colors duration-300"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 bg-brand/10 border border-brand/20 rounded-xl flex items-center justify-center text-brand shrink-0">
                  <Icon icon={section.icon} className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-text-primary tracking-tight">
                  {section.title}
                </h2>
              </div>
              <ul className="flex flex-col gap-3">
                {section.content.map((paragraph, idx) => (
                  <li key={idx} className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand/40 mt-2 shrink-0"></div>
                    <p className="text-text-secondary text-sm leading-relaxed">
                      {paragraph}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact for Questions */}
        <div className="mt-12 text-center">
          <p className="text-text-muted text-sm mb-4">
            Questions about these terms?
          </p>
          <NavLink
            to="/contact"
            className="btn btn-soft btn-sm"
          >
            <Icon icon={Mail} className="w-4 h-4" />
            Contact Us
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default VotingTerms;
