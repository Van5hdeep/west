import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/** The person's Google picture when there is one, otherwise their initial on a green tile. */
export function UserAvatar({
  src,
  name,
  className,
}: {
  src?: string | null | undefined;
  name: string;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <Avatar className={cn("size-8", className)}>
      {src && <AvatarImage src={src} alt="" referrerPolicy="no-referrer" />}
      <AvatarFallback className="bg-signal-soft text-[12px] font-semibold text-signal">
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
