import React from "react";
import AvatarExpressionEngine, { CompanionId, AvatarExpression } from "./AvatarExpressionEngine";

export type { CompanionId, AvatarExpression };

export interface CompanionAvatarProps {
  companionId: CompanionId;
  mood?: string;
  isThinking?: boolean;
  isSpeaking?: boolean;
  className?: string;
}

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({
  companionId,
  mood = "LISTENING_ATTENTIVE",
  isThinking = false,
  isSpeaking = false,
  className = "",
}) => {
  return (
    <AvatarExpressionEngine
      companionId={companionId}
      expression={mood}
      isThinking={isThinking}
      isSpeaking={isSpeaking}
      className={className}
    />
  );
};

export default CompanionAvatar;
