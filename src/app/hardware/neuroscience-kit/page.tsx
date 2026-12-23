import NeuroscienceKitStoreGuide from "@/components/neuroscience-kit-store/NeuroscienceKitStoreGuide";
import { guideMetadata, HardwareGuidePage } from "@/components/HardwareGuidePage";

export const metadata = guideMetadata("neuroscience-kit");

export default function Page() {
  return (
    <HardwareGuidePage slug="neuroscience-kit">
      <NeuroscienceKitStoreGuide />
    </HardwareGuidePage>
  );
}
