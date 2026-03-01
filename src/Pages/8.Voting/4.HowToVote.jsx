import React from "react";
import { NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";

const HowToVote = () => {
  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-24 pb-24 flex items-center justify-center">
      <div className="max-w-3xl w-full px-6 text-center flex flex-col items-center gap-6">
        <NavLink
          to="/voting"
          className="flex items-center gap-2 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest mb-6 transition-colors w-fit self-start"
        >
          <Icon icon="mdi:arrow-left" className="w-4 h-4" />
          <span>Back to Voting Hub</span>
        </NavLink>

        <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center border border-blue-500/30">
          <Icon
            icon="mdi:help-circle-outline"
            className="w-10 h-10 text-blue-400"
          />
        </div>

        <h1 className="text-4xl font-black text-white">How To Vote</h1>

        <div className="text-left bg-surface-card border border-border-default rounded-3xl p-8 mt-6">
          <ul className="space-y-6 text-text-secondary text-lg">
            <li className="flex gap-4">
              <Icon
                icon="mdi:numeric-1-circle"
                className="w-8 h-8 text-brand shrink-0"
              />
              <div>
                <strong className="text-white block mb-1">
                  Sign In to Authenticate
                </strong>
                We require a Google Login to ensure fair voting and prevent bot
                manipulation.
              </div>
            </li>
            <li className="flex gap-4">
              <Icon
                icon="mdi:numeric-2-circle"
                className="w-8 h-8 text-brand shrink-0"
              />
              <div>
                <strong className="text-white block mb-1">
                  Free Daily Vote
                </strong>
                Every authenticated user is entitled to 1 FREE vote per
                campaign, every 24 hours.
              </div>
            </li>
            <li className="flex gap-4">
              <Icon
                icon="mdi:numeric-3-circle"
                className="w-8 h-8 text-brand shrink-0"
              />
              <div>
                <strong className="text-white block mb-1">
                  Boost With Packages
                </strong>
                Want to supercharge your favorite candidate? You can buy vote
                bundles quickly via Mobile Money and Cards.
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default HowToVote;
