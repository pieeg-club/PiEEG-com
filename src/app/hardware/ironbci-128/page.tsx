import IronBCI128StoreGuide from "@/components/ironbci128-store/IronBCI128StoreGuide";
import { guideMetadata, HardwareGuidePage } from "@/components/HardwareGuidePage";

export const metadata = guideMetadata("ironbci-128");

export default function Page() {
  return (
    <HardwareGuidePage slug="ironbci-128">
      <IronBCI128StoreGuide />
    </HardwareGuidePage>
  );
}
