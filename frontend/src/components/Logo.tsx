type LogoProps = {
  size?: number;
};

export default function Logo({ size = 32 }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        role="img"
        aria-label="Логотип my-jira"
        className="shrink-0"
      >
        <defs>
          <linearGradient
            id="my-jira-logo-gradient"
            x1="4"
            y1="4"
            x2="36"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#818CF8" />
            <stop offset="0.55" stopColor="#6366F1" />
            <stop offset="1" stopColor="#4338CA" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#my-jira-logo-gradient)" />
        <path
          d="M11.5 20.5L17 26L28.5 14.5"
          stroke="white"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="30" cy="9.5" r="2.5" fill="#C7D2FE" />
      </svg>
      <span className="text-lg font-bold tracking-tight text-slate-900">my-jira</span>
    </div>
  );
}
