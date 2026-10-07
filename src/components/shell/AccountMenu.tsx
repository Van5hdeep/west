import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bookmark, LogOut, Settings } from "lucide-react";
import { toast } from "sonner";

import { UserAvatar } from "@/components/auth/UserAvatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth-store";

const ROW =
  "flex w-full items-center gap-3 rounded-[10px] p-1.5 text-left transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-signal group-data-[collapsible=icon]:justify-center";

/** Sidebar footer: Guest → Sign in, or the signed-in person with a small menu. */
export function AccountMenu() {
  const { status, user, profile, displayName, signOut } = useAuth();
  const navigate = useNavigate();
  const here = useRouterState({ select: (s) => s.location.href });

  if (status === "loading") {
    return (
      <div className="flex items-center gap-3 p-1.5" aria-hidden="true">
        <Skeleton className="size-8 rounded-full" />
        <div className="flex-1 space-y-1.5 group-data-[collapsible=icon]:hidden">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-14" />
        </div>
      </div>
    );
  }

  if (status === "disabled") {
    return (
      <div className="flex items-center gap-3 p-1.5 group-data-[collapsible=icon]:justify-center">
        <UserAvatar name="Guest" />
        <span className="min-w-0 flex-1 text-[14px] font-medium group-data-[collapsible=icon]:hidden">
          Guest
        </span>
      </div>
    );
  }

  if (status === "guest" || !user) {
    return (
      <Link to="/login" search={{ redirect: here }} className={ROW} title="Sign in">
        <UserAvatar name="Guest" />
        <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
          <span className="block text-[14px] font-medium leading-tight">Guest</span>
          <span className="block text-[12px] leading-tight text-signal">Sign in to sync</span>
        </span>
      </Link>
    );
  }

  const avatarUrl =
    profile?.avatar_url ?? (user.user_metadata as { avatar_url?: string } | undefined)?.avatar_url;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={ROW} aria-label={`Account menu for ${displayName}`}>
        <UserAvatar src={avatarUrl} name={displayName} />
        <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
          <span className="block truncate text-[14px] font-medium leading-tight">
            {displayName}
          </span>
          <span className="block truncate text-[12px] leading-tight text-muted-foreground">
            {user.email}
          </span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-[14px] font-medium">{displayName}</span>
          <span className="block truncate text-[12px] text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => void navigate({ to: "/settings", search: { tab: "account" } })}
        >
          <Settings /> Account settings
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void navigate({ to: "/saved" })}>
          <Bookmark /> Saved
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            void signOut().then(() => toast("Signed out"));
          }}
        >
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
