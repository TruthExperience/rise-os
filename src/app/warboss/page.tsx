import type { Metadata } from "next";
import WarbossApp from "./WarbossApp";

export const metadata: Metadata = {
  title: "Warboss | Meta loadouts and field guides for COD and Battlefield",
  description:
    "Live COD and Battlefield boards: Warzone, MW4 Multiplayer and DMZ, Black Ops 7, Black Ops 6, Modern Warfare 3, Call of Duty: Mobile Multiplayer and DMZ: Recon, Battlefield 6 Multiplayer and REDSEC, with tiers, full builds and short field guides, plus Warzone Legacy weapon rules.",
  openGraph: {
    type: "website",
    siteName: "Warboss",
    title: "Warboss | Know what wins.",
    description:
      "Full build sheets for live Call of Duty and Battlefield boards, limited to games and modes still online.",
  },
};

export default function WarbossPage() {
  return <WarbossApp />;
}
