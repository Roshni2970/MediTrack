import { useState } from "react";
import { PillIcon } from "./Icons.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

// Animated clay character from the MediTrack navy & mint glass design
function ClayIllustration() {
  const [paused, setPaused] = useState(false);

  return (
    <aside className="auth-hero">
      <div className={paused ? "clay-wrap is-paused" : "clay-wrap"}>
        <label className="clay-toggle" htmlFor="pause-clay">
          <input
            type="checkbox"
            id="pause-clay"
            checked={paused}
            onChange={(event) => setPaused(event.target.checked)}
          />
          <span>Pause animation</span>
        </label>

        <svg
          className="clay-svg"
          viewBox="0 0 320 320"
          role="img"
          aria-label="A clay character takes two tablets, then stands tall and smiles"
        >
          <defs>
            <radialGradient id="clay-grad" cx=".35" cy=".3" r=".8">
              <stop offset="0" stopColor="#D9FAF0" />
              <stop offset=".55" stopColor="#A7E8D5" />
              <stop offset="1" stopColor="#4FA89C" />
            </radialGradient>
          </defs>

          <ellipse cx="160" cy="302" rx="90" ry="11" style={{ fill: "var(--clay-shadow)" }} />

          <g className="clay-body">
            <g fill="none" stroke="#6FC2B2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M140 240L128 292M180 240L192 292" strokeWidth="30" />
              <path className="clay-weak" d="M122 170L100 240M198 170L220 240" strokeWidth="16" />
              <g className="clay-strong">
                <path d="M122 168L68 178L62 120M198 168L252 178L258 120" strokeWidth="28" />
                <g fill="url(#clay-grad)" stroke="none">
                  <circle cx="88" cy="165" r="25" />
                  <circle cx="232" cy="165" r="25" />
                  <circle cx="62" cy="112" r="19" />
                  <circle cx="258" cy="112" r="19" />
                </g>
              </g>
            </g>

            <ellipse cx="160" cy="198" rx="54" ry="62" fill="url(#clay-grad)" />
            <circle cx="160" cy="100" r="52" fill="url(#clay-grad)" />

            <g fill="#17324D">
              <circle cx="142" cy="94" r="6" />
              <circle cx="178" cy="94" r="6" />
            </g>
            <g fill="none" stroke="#17324D" strokeWidth="6" strokeLinecap="round">
              <path className="clay-sad" d="M144 128Q160 115 176 128" />
              <path className="clay-happy" d="M142 118Q160 138 178 118" />
            </g>
          </g>

          <g className="clay-p1">
            <rect x="146" y="114" width="30" height="15" rx="7.5" fill="#FFFFFF" stroke="#69C2AC" strokeWidth="1.5" />
          </g>
          <g className="clay-p2">
            <rect x="146" y="114" width="30" height="15" rx="7.5" fill="#FFC1B5" stroke="#E09485" strokeWidth="1.5" />
          </g>
        </svg>
      </div>

      <h2>One dose at a time</h2>
      <p>Keep track of your daily medicines with clear Due Now, Upcoming, and Missed reminders.</p>
    </aside>
  );
}

// Glass auth layout used by Login (with illustration) and Register (centered card)
function AuthLayout({ title, subtitle, showIllustration = true, children }) {
  return (
    <div className="auth-page">
      <ThemeToggle className="auth-theme-btn" />

      {showIllustration && <ClayIllustration />}

      <section className="auth-card glass">
        <div className="auth-brand">
          <PillIcon size={24} />
          <span>MediTrack</span>
        </div>

        <div>
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </div>

        {children}

        <p className="auth-disclaimer">A learning project, not a medical product.</p>
      </section>
    </div>
  );
}

export default AuthLayout;
