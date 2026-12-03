import { Metadata } from "next";
import CampaignFrame from "./CampaignFrame";

export const metadata: Metadata = {
  title: "PiEEG XR - Neural Face Interface for Spatial Computing",
  description:
    "PiEEG XR replaces the face cushion of your VR headset with 8 dry Ag/AgCl sensors (+REF, BIAS) and a 24-bit ADS1299 / BLE 5 module. Read smiles, blinks and focus for VRChat avatars, WebXR, research and training.",
  openGraph: { images: ["/xr/campaign/assets/img/hero-mask.webp"] },
};

export default function XRPage() {
  return (
    <main className="flex-1 bg-[#0b0f12]">
      <CampaignFrame />
    </main>
  );
}
