import type { MascotType } from "@/types";
import { MASCOT_BG_MAP, MASCOT_IMAGE_MAP, MASCOT_LABEL_MAP } from "../config";

interface MascotAvatarProps {
  mascot: MascotType;
  className?: string;
}

export function MascotAvatar({
  mascot,
  className = "h-11 w-11",
}: MascotAvatarProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl p-1 ${MASCOT_BG_MAP[mascot]} ${className}`}
    >
      <img
        src={MASCOT_IMAGE_MAP[mascot]}
        alt={MASCOT_LABEL_MAP[mascot]}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
