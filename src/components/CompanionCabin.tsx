import React from "react";
import CompanionCabinJSX from "./CompanionCabin.jsx";

export interface CompanionCabinProps {
  onExitCabin?: () => void;
  className?: string;
  initialCompanionId?: string;
  exitLabel?: string;
  showFloatingBackButton?: boolean;
  hasMobileBottomDock?: boolean;
}

export default function CompanionCabin(props: CompanionCabinProps) {
  return <CompanionCabinJSX {...props} />;
}
