export { useAuraChat, COMPANIONS, COMPANIONS_MAP } from "../hooks/useAuraChat";
export default function useAuraChatDefault(defaultBotId) {
  return useAuraChat(defaultBotId);
}
