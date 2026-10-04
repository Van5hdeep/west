import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight, Search, Sparkles } from "lucide-react";
import { useState } from "react";

import { WestWordmark } from "@/components/brand/WestWordmark";
import { WestLogo } from "@/components/west/WestLogo";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSaved } from "@/lib/saved-store";
import { cn } from "@/lib/utils";

import { IndexStatusCard } from "./IndexStatusCard";
import { isNavItemActive, NAV_GROUPS, THEME_ITEMS, type NavItem } from "./nav-config";
import { useCommandPalette } from "./palette-context";

const ACTIVE =
  "relative h-10 rounded-[10px] text-[14px] font-medium text-muted-foreground hover:bg-secondary hover:text-foreground data-[active=true]:bg-signal-soft data-[active=true]:font-medium data-[active=true]:text-foreground before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-signal before:opacity-0 data-[active=true]:before:opacity-100 [&>svg]:size-[18px]";

function SoonBadge() {
  return (
    <span className="ml-auto rounded-full bg-iris-2/20 px-2 py-0.5 text-[11px] font-medium text-foreground group-data-[collapsible=icon]:hidden">
      Soon
    </span>
  );
}

function useLocationForNav() {
  return useRouterState({
    select: (state) => ({
      pathname: state.location.pathname,
      search: state.location.search as Record<string, unknown>,
      hash: state.location.hash,
    }),
  });
}

function NavLink({ item, active, count }: { item: NavItem; active: boolean; count?: number }) {
  const { setOpenMobile } = useSidebar();
  const close = () => setOpenMobile(false);
  const className = cn(ACTIVE, item.soon && "text-muted-foreground");

  const content = (
    <>
      <item.icon />
      <span>{item.label}</span>
      {item.soon && <SoonBadge />}
    </>
  );

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active} tooltip={item.label} className={className}>
        {item.to === "/soon/$feature" ? (
          <Link to="/soon/$feature" params={{ feature: item.soon ?? "" }} onClick={close}>
            {content}
          </Link>
        ) : (
          <Link
            to={item.to}
            {...(item.search ? { search: item.search as never } : {})}
            {...(item.hash ? { hash: item.hash } : {})}
            onClick={close}
          >
            {content}
          </Link>
        )}
      </SidebarMenuButton>
      {count !== undefined && count > 0 && (
        <SidebarMenuBadge className="rounded-full bg-secondary font-mono text-[12px] text-foreground">
          {count}
        </SidebarMenuBadge>
      )}
    </SidebarMenuItem>
  );
}

function ThemesMenu({ location }: { location: ReturnType<typeof useLocationForNav> }) {
  const { setOpenMobile } = useSidebar();
  const anyActive = THEME_ITEMS.some((item) => isNavItemActive(item, location));
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open || anyActive} onOpenChange={setOpen} asChild>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton tooltip="Themes" className={cn(ACTIVE, "group/themes")}>
            <Sparkles />
            <span>Themes</span>
            <ChevronRight className="ml-auto transition-transform duration-150 group-data-[state=open]/themes:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="ml-3.5 pl-3">
            {THEME_ITEMS.map((item) => (
              <SidebarMenuSubItem key={item.id}>
                <SidebarMenuSubButton
                  asChild
                  isActive={isNavItemActive(item, location)}
                  className="h-[34px] text-[13.5px] text-muted-foreground data-[active=true]:bg-signal-soft data-[active=true]:text-foreground"
                >
                  <Link
                    to="/explore"
                    search={item.search as never}
                    onClick={() => setOpenMobile(false)}
                  >
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

export function AppSidebar() {
  const location = useLocationForNav();
  const { savedIds } = useSaved();
  const { setOpen: openPalette } = useCommandPalette();
  const { state } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="gap-4 p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <Link to="/" aria-label="WEST home" className="flex h-8 items-center text-foreground">
          {state === "collapsed" ? (
            <WestLogo className="size-8 rounded-[10px]" />
          ) : (
            <WestWordmark className="w-24" />
          )}
        </Link>
        <button
          type="button"
          onClick={() => openPalette(true)}
          aria-label="Search (Ctrl K)"
          className="flex h-10 w-full items-center gap-2 rounded-full border border-border bg-card px-3.5 text-[14px] text-muted-foreground transition-colors hover:border-signal/30 hover:text-foreground group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <Search className="size-4 shrink-0" />
          <span className="flex-1 text-left group-data-[collapsible=icon]:hidden">Search</span>
          <kbd className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[11px] group-data-[collapsible=icon]:hidden">
            ⌘K
          </kbd>
        </button>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.id} className="p-0 pt-6 first:pt-0">
            <SidebarGroupLabel className="text-eyebrow h-auto px-3 pb-2 text-muted-foreground">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.id}
                  item={item}
                  active={isNavItemActive(item, location)}
                  {...(item.badge === "saved" ? { count: savedIds.length } : {})}
                />
              ))}
              {group.id === "browse" && <ThemesMenu location={location} />}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-3 p-4 group-data-[collapsible=icon]:px-2">
        <IndexStatusCard />
        <Link
          to="/soon/$feature"
          params={{ feature: "accounts" }}
          className="flex items-center gap-3 rounded-[10px] p-1.5 transition-colors hover:bg-secondary"
        >
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[12px] font-semibold">
            G
          </span>
          <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <span className="block text-[14px] font-medium leading-tight">Guest</span>
            <span className="block text-[12px] leading-tight text-muted-foreground">Sign in</span>
          </span>
          <SoonBadge />
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
