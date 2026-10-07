import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { useAuth } from "@/lib/auth-store";

/**
 * The landing page's main call to action. WEST is behind sign-in, so a visitor lands on the
 * sign-up screen (which remembers to continue to Explore); someone already signed in goes
 * straight in. Props are forwarded so it works inside <Button asChild>.
 */
type TryWestLinkProps = { children?: ReactNode; className?: string };

export function TryWestLink({ children, className, ...rest }: TryWestLinkProps) {
  const props = { ...(className ? { className } : {}), ...rest };
  const { status } = useAuth();
  if (status === "signed-in") {
    return (
      <Link to="/explore" {...props}>
        {children}
      </Link>
    );
  }
  return (
    <Link to="/signup" search={{ redirect: "/explore" }} {...props}>
      {children}
    </Link>
  );
}
