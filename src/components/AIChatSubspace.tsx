import React from "react";
import CompanionCabin from "./CompanionCabin";

export interface AIChatSubspaceProps {
  onExitSubspace?: () => void;
  initialCompanionId?: string;
  exitLabel?: string;
  showFloatingBackButton?: boolean;
  hasMobileBottomDock?: boolean;
}

/**
 * Clean, distraction-free Direct Messaging (DM) Chat Subspace for SukoonSpace.
 * Features 5 distinct AI Companions (Aarav, Meera, Kabir, Rya, Zeyn)
 * with dedicated DM channels, rolling context memory, and zero clutter.
 */
export default function AIChatSubspace({
  onExitSubspace,
  initialCompanionId = "aarav",
  exitLabel = "HUD",
  showFloatingBackButton = false,
  hasMobileBottomDock = true,
}: AIChatSubspaceProps) {
  return (
    <div className="w-full">
      <CompanionCabin
        onExitCabin={onExitSubspace}
        initialCompanionId={initialCompanionId}
        exitLabel={exitLabel}
        showFloatingBackButton={showFloatingBackButton}
        hasMobileBottomDock={hasMobileBottomDock}
      />
    </div>
  );
}
