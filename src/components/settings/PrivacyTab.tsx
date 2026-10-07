import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-store";
import { clearRecent } from "@/lib/recent-store";
import { useSaved } from "@/lib/saved-store";
import { usePreferences } from "@/lib/preferences-store";
import { useTheme } from "@/lib/theme";
import { fetchAccountExport } from "@/lib/user-data/account-export";

import { SettingsRow } from "./SettingsRow";

/** Everything WEST keeps in this browser: every localStorage key that starts with `west.`. */
export function collectLocalData(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith("west.")) continue;
      const raw = localStorage.getItem(key);
      if (raw === null) continue;
      try {
        out[key] = JSON.parse(raw);
      } catch {
        out[key] = raw;
      }
    }
  } catch {
    /* storage unavailable */
  }
  return out;
}

type Confirm = {
  title: string;
  body: ReactNode;
  action: string;
  run: () => void;
};

export function PrivacyTab() {
  const { savedIds, clearAll, resetAlertOffsets } = useSaved();
  const { reset: resetPrefs } = usePreferences();
  const { setPreference } = useTheme();
  const { status } = useAuth();
  const signedIn = status === "signed-in";
  const where = signedIn ? "this browser and your account" : "this browser";
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  const exportData = async () => {
    const date = new Date().toISOString().slice(0, 10);
    const data = collectLocalData();
    if (signedIn) {
      const account = await fetchAccountExport();
      if (account.ok) data["account"] = account.data;
      else toast.error("Could not read your account data, so the file has this browser only.");
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `west-data-${date}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success("Your data was downloaded");
  };

  const clearLocation = () => {
    try {
      const raw = sessionStorage.getItem("west.explore.last");
      if (raw) {
        const last = JSON.parse(raw) as Record<string, unknown>;
        delete last["location"];
        sessionStorage.setItem("west.explore.last", JSON.stringify(last));
      }
    } catch {
      /* storage unavailable */
    }
    toast.success("Location cleared");
  };

  const actions: { label: string; description: string; confirm: Confirm }[] = [
    {
      label: "Clear saved hackathons",
      description: `Removes all ${savedIds.length} saved hackathons from ${where}.`,
      confirm: {
        title: "Clear saved hackathons?",
        body: `This removes all ${savedIds.length} saved hackathons (and their stars) from ${where}. This can't be undone.`,
        action: "Clear saved",
        run: () => {
          clearAll();
          toast.success("Saved hackathons cleared");
        },
      },
    },
    {
      label: "Clear recently viewed",
      description: "Removes the list of hackathons you opened.",
      confirm: {
        title: "Clear recently viewed?",
        body: `This removes the list of hackathons you opened recently from ${where}.`,
        action: "Clear history",
        run: () => {
          clearRecent();
          toast.success("Recently viewed cleared");
        },
      },
    },
    {
      label: "Reset all preferences",
      description: "Theme, density, defaults and reminders go back to their original settings.",
      confirm: {
        title: "Reset all preferences?",
        body: `Theme, density, defaults and reminders go back to their original settings${signedIn ? " on every device" : ""}. Saved events are kept.`,
        action: "Reset preferences",
        run: () => {
          resetPrefs();
          resetAlertOffsets();
          setPreference("night");
          toast.success("Preferences reset");
        },
      },
    },
  ];

  return (
    <div>
      <SettingsRow label="Your data">
        <p className="max-w-[56ch] text-[14px] leading-relaxed text-muted-foreground">
          {signedIn ? (
            <>
              Your saved and starred hackathons, settings, theme and recently viewed list are stored
              in your WEST account and cached in this browser. Your location, notification history
              and sidebar state stay only on this device.
            </>
          ) : (
            <>
              Your saved events, stars, preferences and recently viewed list live only in this
              browser. Clearing your browser data removes them. Sign in from Account to keep them on
              every device.
            </>
          )}
        </p>
      </SettingsRow>

      <SettingsRow label="Location">
        <p className="max-w-[56ch] text-[14px] leading-relaxed text-muted-foreground">
          Your location is used only when you press “Use my location”. We send the coordinates to
          OpenStreetMap to find your city and don't store them.
        </p>
        <Button variant="secondary" className="mt-4" onClick={clearLocation}>
          Clear location
        </Button>
      </SettingsRow>

      <SettingsRow
        label="Export my data"
        description={`A JSON file of everything WEST keeps in ${where}.`}
      >
        <Button variant="secondary" onClick={() => void exportData()}>
          Export my data
        </Button>
      </SettingsRow>

      {actions.map((action) => (
        <SettingsRow key={action.label} label={action.label} description={action.description}>
          <Button
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setConfirm(action.confirm)}
          >
            {action.label}
          </Button>
        </SettingsRow>
      ))}

      <AlertDialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm?.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirm?.body}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => confirm?.run()}
            >
              {confirm?.action}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
