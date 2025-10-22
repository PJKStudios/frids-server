export const metadata = {
title: "FRIDS Dashboard",
description: "Fire Radio Identification System",
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
return (
<html lang="en">
<body style={{
margin: 0,
fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
background: "#0b1020",
color: "#e6e8ee"
}}>
<div style={{
maxWidth: 1200,
margin: "0 auto",
padding: "24px 16px",
}}>
<header style={{
display: "flex",
alignItems: "center",
justifyContent: "space-between",
marginBottom: 16,
}}>
<h1 style={{ margin: 0, fontSize: 24, letterSpacing: 0.3 }}>FRIDS</h1>
<nav style={{ opacity: 0.85 }}>v0.2 UI</nav>
</header>
{children}
</div>
</body>
</html>
);
}