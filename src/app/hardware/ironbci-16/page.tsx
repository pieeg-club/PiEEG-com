import IronBCI16StoreGuide from "@/components/ironbci16-store/IronBCI16StoreGuide";
import { guideMetadata, HardwareGuidePage } from "@/components/HardwareGuidePage";

export const metadata = guideMetadata("ironbci-16");

export default function Page() {
  return (
    <HardwareGuidePage slug="ironbci-16">
      <IronBCI16StoreGuide />
    </HardwareGuidePage>
  );
}
