import { Award, ExternalLink, FileText, Github, ShieldCheck } from "lucide-react";

interface HackathonEntry {
  project: string;
  event: string;
  eventUrl: string;
  date: string;
  role: string;
  summary: string;
  repoUrl: string;
  blogUrl: string;
  certificateUrl: string;
}

const hackathons: HackathonEntry[] = [
  {
    project: "OpsRoom",
    event: "Flip the Switch Hackathon",
    eventUrl: "https://www.wemakedevs.org/hackathons/switch",
    date: "Nov 2026",
    role: "Participant",
    summary:
      "Telegram SRE war-room powered by Switch AI & Gemini — monitors AWS ALB health, diagnoses CloudWatch logs, and gates SSM container restarts behind explicit human approval.",
    repoUrl: "https://github.com/mrtuxcoder/OpsRoom",
    blogUrl: "https://notes.mrtuxcoder.dev/blogs/opsroom/",
    certificateUrl: "https://www.wemakedevs.org/certificates/NSYXZCKFT4",
  },
];

/**
 * Hackathons section - concise participation highlight
 */
export function Hackathons() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Award className="h-4 w-4 text-primary/70" />
        <h2 className="text-sm sm:text-base font-semibold tracking-tight text-primary">
          Hackathons
        </h2>
      </div>

      <div className="space-y-2.5">
        {hackathons.map((item) => (
          <div
            key={item.project}
            className="rounded-xl border border-border/80 bg-card/60 p-3.5 space-y-2 transition-colors hover:border-primary/20"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="font-semibold text-xs sm:text-sm text-primary">
                  {item.project}
                </span>
                <span className="text-xs text-secondary/70">·</span>
                <a
                  href={item.eventUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary/80 hover:text-primary transition-colors"
                >
                  <span>{item.event}</span>
                  <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                </a>
                <span className="text-[11px] text-secondary/80">
                  ({item.role})
                </span>
              </div>
              <span className="text-[11px] font-mono text-secondary/70">
                {item.date}
              </span>
            </div>

            <p className="text-xs text-secondary leading-relaxed">
              {item.summary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px] font-medium">
              <a
                href={item.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-secondary hover:text-primary transition-colors"
              >
                <Github className="h-3 w-3" />
                <span>GitHub</span>
              </a>
              <a
                href={item.blogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-secondary hover:text-primary transition-colors"
              >
                <FileText className="h-3 w-3" />
                <span>Blog</span>
              </a>
              <a
                href={item.certificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-secondary hover:text-primary transition-colors"
              >
                <ShieldCheck className="h-3 w-3" />
                <span>Certificate</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
