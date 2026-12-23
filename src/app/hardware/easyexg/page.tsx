import EasyEXGStoreGuide from "@/components/easyexg-store/EasyEXGStoreGuide";
import { guideMetadata, HardwareGuidePage } from "@/components/HardwareGuidePage";

export const metadata = guideMetadata("easyexg");

export default function Page() {
  return (
    <HardwareGuidePage slug="easyexg">
      <EasyEXGStoreGuide />
    </HardwareGuidePage>
  );
}
