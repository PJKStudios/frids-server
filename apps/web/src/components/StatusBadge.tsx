"use client";


type Props = { status?: string };


export default function StatusBadge({ status }: Props) {
const s = (status || "unknown").toLowerCase();
const map: Record<string, { bg: string; fg: string; label: string }> = {
checked_out: { bg: "#2d1b24", fg: "#ff6b9a", label: "Checked Out" },
available: { bg: "#12261e", fg: "#53d39d", label: "Available" },
removed: { bg: "#2a1b1b", fg: "#ff8a8a", label: "Removed" },
unknown: { bg: "#24283a", fg: "#9aa3b2", label: "Unknown" },
};
const { bg, fg, label } = map[s] || map.unknown;


return (
<span style={{
display: "inline-block",
padding: "4px 10px",
borderRadius: 999,
background: bg,
color: fg,
fontSize: 12,
border: "1px solid rgba(255,255,255,0.08)",
letterSpacing: 0.2,
}}>{label}</span>
);
}