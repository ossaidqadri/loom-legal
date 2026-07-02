import { memo } from "react";
import Jdenticon from "react-jdenticon";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  user?: {
    id?: string | null;
    email?: string | null;
  } | null;
  seed?: number;
  size?: number;
  className?: string;
}

export const UserAvatar = memo<UserAvatarProps>(
  ({ user, seed = 0, size = 40, className }) => {
    // Generate unique identifier from user data
    const getUserIdentifier = (): string => {
      if (!user) return "default-user";

      // Combine user.id or user.email with seed for variation
      const baseIdentifier = user.id || user.email || "default-user";
      return `${baseIdentifier}-${seed}`;
    };

    const identifier = getUserIdentifier();

    return (
      <div
        className={cn(
          "rounded-full overflow-hidden flex items-center justify-center flex-shrink-0",
          className,
        )}
        style={{
          width: size,
          height: size,
          backgroundColor: "transparent",
        }}
      >
        <Jdenticon
          value={identifier}
          size={size.toString()}
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </div>
    );
  },
);

UserAvatar.displayName = "UserAvatar";
