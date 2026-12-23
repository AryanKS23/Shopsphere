export type ProductArtKind = "headphones" | "phone" | "laptop" | "watch" | "camera" | "home";

const palettes: Record<ProductArtKind, { background: string; accent: string; shade: string }> = {
  headphones: { background: "#eef1fb", accent: "#444d71", shade: "#222b49" },
  phone: { background: "#eff4fa", accent: "#7c8ca7", shade: "#33425c" },
  laptop: { background: "#f0f1f6", accent: "#8993a5", shade: "#424a5c" },
  watch: { background: "#f3f0fb", accent: "#7867b6", shade: "#302b48" },
  camera: { background: "#f0f2f3", accent: "#687279", shade: "#343c40" },
  home: { background: "#f8f2ea", accent: "#bd9370", shade: "#44352b" },
};

export function ProductArt({ kind, imageUrl, name }: { kind: ProductArtKind; imageUrl?: string; name: string }) {
  const colors = palettes[kind];
  if (imageUrl) {
    return <div role="img" aria-label={name} className="h-full w-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${imageUrl.replace(/["\\]/g, "")}")` }} />;
  }

  return (
    <svg viewBox="0 0 240 190" role="img" aria-label={name} className="h-[158px] w-full max-w-[230px] drop-shadow-[0_18px_18px_rgba(20,32,64,0.13)] sm:h-[176px]">
      <ellipse cx="120" cy="165" rx="66" ry="9" fill="#17233b" opacity="0.08" />
      {kind === "headphones" && <>
        <path d="M68 105V82a52 52 0 0 1 104 0v23" fill="none" stroke={colors.shade} strokeWidth="15" strokeLinecap="round" />
        <rect x="52" y="98" width="39" height="57" rx="17" fill={colors.shade} />
        <rect x="149" y="98" width="39" height="57" rx="17" fill={colors.shade} />
        <rect x="59" y="105" width="14" height="42" rx="7" fill={colors.accent} />
        <rect x="167" y="105" width="14" height="42" rx="7" fill={colors.accent} />
      </>}
      {kind === "phone" && <>
        <rect x="82" y="18" width="76" height="145" rx="14" fill={colors.shade} />
        <rect x="87" y="24" width="66" height="133" rx="10" fill="#fff" />
        <path d="M91 100c20-30 40-9 59-46v99H91z" fill="#abb9e7" />
        <path d="M91 119c21-19 38 2 59-22v56H91z" fill="#737fc4" />
        <rect x="111" y="29" width="18" height="4" rx="2" fill={colors.shade} />
        <circle cx="120" cy="148" r="3" fill="#c8ced9" />
      </>}
      {kind === "laptop" && <>
        <rect x="65" y="34" width="110" height="90" rx="9" fill={colors.shade} />
        <rect x="71" y="40" width="98" height="78" rx="5" fill="#fff" />
        <path d="M76 95c21-23 36-4 54-28 12-15 24-9 35-18v64H76z" fill="#b8c2e8" />
        <path d="M48 127h144l-14 18H62z" fill={colors.accent} />
        <path d="M102 128h37l-4 5h-30z" fill="#cbd0da" />
      </>}
      {kind === "watch" && <>
        <path d="M102 27h36l7 38h-50zM95 126h50l-7 39h-36z" fill={colors.accent} />
        <rect x="77" y="52" width="86" height="91" rx="24" fill={colors.shade} />
        <rect x="84" y="59" width="72" height="77" rx="19" fill="#fbfaff" />
        <circle cx="120" cy="98" r="22" fill="#e9e4f6" />
        <path d="M120 82v17l12 8" fill="none" stroke={colors.accent} strokeWidth="4" strokeLinecap="round" />
      </>}
      {kind === "camera" && <>
        <rect x="51" y="62" width="138" height="83" rx="15" fill={colors.shade} />
        <path d="M76 62l11-19h42l12 19" fill={colors.accent} />
        <circle cx="121" cy="104" r="31" fill="#252d31" />
        <circle cx="121" cy="104" r="22" fill={colors.accent} />
        <circle cx="121" cy="104" r="14" fill="#aabed0" />
        <circle cx="121" cy="104" r="7" fill="#536477" />
        <circle cx="166" cy="77" r="5" fill="#e5c88d" />
      </>}
      {kind === "home" && <>
        <rect x="77" y="40" width="89" height="116" rx="14" fill={colors.shade} />
        <rect x="86" y="52" width="71" height="29" rx="6" fill="#252a2d" />
        <circle cx="122" cy="67" r="7" fill="#d7af7d" />
        <rect x="91" y="92" width="61" height="48" rx="7" fill={colors.accent} />
        <rect x="100" y="101" width="43" height="30" rx="4" fill="#eee8de" />
        <path d="M92 37h59l-8-16h-43z" fill={colors.accent} />
      </>}
    </svg>
  );
}
