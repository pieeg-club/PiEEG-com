import AuraEMGStoreGuide from "@/components/aura-emg-store/AuraEMGStoreGuide";
import { guideMetadata, HardwareGuidePage } from "@/components/HardwareGuidePage";

export const metadata = guideMetadata("aura-emg");

export default function Page() {
  return (
    <HardwareGuidePage slug="aura-emg">
      <AuraEMGStoreGuide />
    </HardwareGuidePage>
  );
}
