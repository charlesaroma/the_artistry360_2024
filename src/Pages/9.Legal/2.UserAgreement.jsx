import React from "react";
import { NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";

const UserAgreement = () => {
  const sections = [
    {
      id: "acceptance",
      icon: "mdi:handshake-outline",
      title: "1. Acceptance of Terms",
      content: [
        "Welcome to The Artistry360 platform. These User Agreement terms govern your access to and use of the Artistry360 website, services, and all related applications.",
        "By accessing or using the platform, you acknowledge that you have read, understood, and agree to be bound by this agreement. If you do not agree, you must discontinue use immediately.",
      ],
    },
    {
      id: "accounts",
      icon: "mdi:account-circle-outline",
      title: "2. User Accounts",
      content: [
        "Certain features of the platform require registration. You agree to provide truthful, accurate, and complete information during registration and to keep your account information updated.",
        "You are responsible for safeguarding your account credentials. Any activities or actions performed under your account are your responsibility.",
        "You must notify Artistry360 immediately if you suspect unauthorized access or use of your account.",
      ],
    },
    {
      id: "acceptable-use",
      icon: "mdi:check-decagram-outline",
      title: "3. Acceptable Use",
      content: [
        "You agree to use the platform only for lawful purposes and in accordance with these terms.",
        "You shall not: upload harmful or malicious content; attempt to interfere with or disrupt the platform; impersonate another person or entity; use automated systems (bots, scrapers) to access the platform; or engage in any activity that could damage Artistry360's reputation.",
        "Artistry360 reserves the right to suspend or terminate accounts that violate these conditions without notice.",
      ],
    },
    {
      id: "intellectual-property",
      icon: "mdi:copyright",
      title: "4. Intellectual Property",
      content: [
        "All content, features, and functionality on the Artistry360 platform — including but not limited to text, graphics, logos, icons, images, audio, video, and software — are the property of Artistry360 or its licensors.",
        "Users retain ownership of content they upload but grant Artistry360 a non-exclusive, worldwide, royalty-free license to use, display, and distribute such content for platform operations.",
        "You may not copy, modify, distribute, sell, or lease any part of our platform without explicit written permission.",
      ],
    },
    {
      id: "limitation",
      icon: "mdi:alert-circle-outline",
      title: "5. Limitation of Liability",
      content: [
        "Artistry360 provides the platform on an 'as-is' and 'as-available' basis. We make no warranties, expressed or implied, regarding the platform's reliability, accuracy, or availability.",
        "To the maximum extent permitted by law, Artistry360 shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform.",
        "Artistry360 is not responsible for third-party content, services, or links accessible through the platform.",
      ],
    },
    {
      id: "governing-law",
      icon: "mdi:gavel",
      title: "6. Governing Law",
      content: [
        "This agreement is governed by and construed in accordance with the laws of the Republic of Uganda.",
        "Any disputes arising from this agreement shall be resolved through good-faith negotiation, and if unresolved, through the courts of competent jurisdiction in Kampala, Uganda.",
      ],
    },
    {
      id: "contact",
      icon: "mdi:email-fast-outline",
      title: "7. Contact Information",
      content: [
        "For questions regarding this User Agreement, please contact us through the Contact page or email us at legal@artistry360.com.",
        "Artistry360 reserves the right to update this agreement at any time. Material changes will be communicated through the platform. Continued use after updates constitutes acceptance.",
      ],
    },
  ];

  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-28 pb-24 relative z-0 overflow-hidden">
      {/* ─── Background ─── */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/3 w-[400px] h-[400px] bg-brand/6 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-1/4 w-[300px] h-[300px] bg-brand/4 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ─── Header ─── */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-brand"></span>
            <p className="text-brand text-xs font-bold tracking-widest uppercase">
              Legal
            </p>
            <span className="w-8 h-px bg-brand"></span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
            User{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Agreement
            </span>
          </h1>
          <p className="text-text-secondary text-sm max-w-xl leading-relaxed">
            This agreement outlines the terms that govern your use of the
            Artistry360 platform and its services.
          </p>
          <div className="mt-6 px-4 py-2 bg-surface-card/60 border border-border-default rounded-xl">
            <span className="text-text-muted text-[11px] font-bold uppercase tracking-widest">
              Effective: March 1, 2026
            </span>
          </div>
        </div>

        {/* ─── Sections ─── */}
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

        {/* ─── Related Links ─── */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <NavLink
            to="/voting-terms"
            className="inline-flex items-center gap-2 px-6 py-3 bg-surface-card/60 hover:bg-brand/10 text-text-secondary hover:text-brand border border-border-default hover:border-brand/30 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300"
          >
            <Icon icon="mdi:vote-outline" className="w-4 h-4" />
            Voting Platform Terms
          </NavLink>
          <NavLink
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand/10 hover:bg-brand/20 text-brand border border-brand/30 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300"
          >
            <Icon icon="mdi:email-outline" className="w-4 h-4" />
            Contact Us
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default UserAgreement;
