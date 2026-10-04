import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";

import { AccountTab } from "@/components/settings/AccountTab";
import { AppearanceTab } from "@/components/settings/AppearanceTab";
import { NotificationsTab } from "@/components/settings/NotificationsTab";
import { PreferencesTab } from "@/components/settings/PreferencesTab";
import { PrivacyTab } from "@/components/settings/PrivacyTab";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TABS = [
  { id: "account", label: "Account", soon: true },
  { id: "appearance", label: "Appearance" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy & data" },
  { id: "preferences", label: "Preferences" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const searchSchema = z.object({
  tab: z
    .unknown()
    .transform((value): TabId =>
      TABS.some((tab) => tab.id === value) ? (value as TabId) : "appearance",
    ),
});

export const Route = createFileRoute("/_app/settings")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Settings — WEST" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const setTab = (next: string) =>
    void navigate({ to: "/settings", search: { tab: next }, replace: true });

  return (
    <div className="mx-auto max-w-[1000px]">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-[14px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to Explore
      </Link>
      <h1 className="mt-4 font-display text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.05] tracking-[-0.03em]">
        Settings
      </h1>

      <Tabs value={tab} onValueChange={setTab} className="mt-6">
        <div className="sm:hidden">
          <Select value={tab} onValueChange={setTab}>
            <SelectTrigger aria-label="Settings section" className="h-11 rounded-full bg-card px-4">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TABS.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.label}
                  {"soon" in item ? " (Soon)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <TabsList className="hidden h-auto w-full justify-start gap-1 overflow-x-auto rounded-full border border-border bg-card p-1 sm:inline-flex sm:w-auto">
          {TABS.map((item) => (
            <TabsTrigger
              key={item.id}
              value={item.id}
              className="h-9 rounded-full px-4 text-[14px] data-[state=active]:bg-signal-soft data-[state=active]:text-signal data-[state=active]:shadow-none"
            >
              {item.label}
              {"soon" in item && (
                <span className="ml-2 rounded-full bg-iris-2/20 px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                  Soon
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="mt-2">
          <TabsContent value="account">
            <AccountTab />
          </TabsContent>
          <TabsContent value="appearance">
            <AppearanceTab />
          </TabsContent>
          <TabsContent value="notifications">
            <NotificationsTab />
          </TabsContent>
          <TabsContent value="privacy">
            <PrivacyTab />
          </TabsContent>
          <TabsContent value="preferences">
            <PreferencesTab />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
