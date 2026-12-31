import type { Metadata } from "next";
import WarbossApp from "./WarbossApp";

export const metadata: Metadata = {
  title: "Warboss | Meta loadouts, field guides and campaign walkthroughs",
  description:
    "Live shooter boards: Warzone, MW4 Multiplayer and DMZ, Black Ops 7, Black Ops 6, Modern Warfare 3, Call of Duty: Mobile Multiplayer and DMZ: Recon, Battlefield 6 Multiplayer and REDSEC, Delta Force Warfare and Operations, and WARDOGS, with tiers, full builds and short field guides. Also full campaign walkthroughs with collectibles for Modern Warfare 4, Black Ops 7, Black Ops 6 and Battlefield 6.",
  openGraph: {
    type: "website",
    siteName: "Warboss",
    title: "Warboss | Know what wins.",
    description:
      "Full build sheets for live Call of Duty, Battlefield, Delta Force and WARDOGS boards, limited to games and modes still online.",
  },
};

export default function WarbossPage() {
  return <WarbossApp />;
}
