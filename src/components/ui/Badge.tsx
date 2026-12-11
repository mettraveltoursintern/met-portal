interface BadgeProps {
  children: string;
  tone?: "neutral" | "success" | "info" | "attention";
}

const TONES = { neutral: "gray", success: "green", info: "gray", attention: "yellow" } as const;

/** Category / rating label, drawn with the same pill as statuses. */
export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return <span className="status-pill" data-tone={TONES[tone]}>{children}</span>;
}
