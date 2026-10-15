import { DEV_BYPASS_AUTH } from "@/lib/constants";
import { AlertTriangle } from "lucide-react";

export default function DevBypassBanner() {
  if (!DEV_BYPASS_AUTH) return null;

  return (
    <div className="sticky top-0 z-[100] flex items-center justify-center gap-2 bg-amber-500 px-4 py-1.5 text-xs font-semibold text-white">
      <AlertTriangle size={12} />
      DEV BYPASS ACTIVE — Auth is disabled. Disable before deployment.
    </div>
  );
}

