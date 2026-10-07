/**
 * Hand-written types for supabase/migrations/20261006000000_accounts_and_user_data.sql.
 * Regenerate with `npx supabase gen types typescript --project-id wsflsmglqxfizwnpjthz`
 * (needs `supabase login`) if the schema changes.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

/** What WEST keeps about a saved event so it stays readable after it leaves the index. */
export type SavedSnapshot = {
  title: string;
  url: string;
  closes?: string;
  organizer?: string;
  source?: string;
};

type ProfileRow = {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  auth_provider: "email" | "google";
  email_digest: boolean;
  created_at: string;
  updated_at: string;
  last_seen_at: string | null;
};

type PreferencesRow = {
  user_id: string;
  theme: "night" | "day" | "system";
  prefs: Json;
  alert_offsets: number[];
  updated_at: string;
};

type SavedEventRow = {
  user_id: string;
  event_id: string;
  starred: boolean;
  starred_at: string | null;
  snapshot: Json | null;
  saved_at: string;
  updated_at: string;
};

type RecentRow = {
  user_id: string;
  event_id: string;
  viewed_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: never;
        Update: Partial<
          Pick<ProfileRow, "display_name" | "avatar_url" | "email_digest" | "last_seen_at">
        >;
        Relationships: [];
      };
      user_preferences: {
        Row: PreferencesRow;
        Insert: Partial<PreferencesRow> & { user_id: string };
        Update: Partial<Omit<PreferencesRow, "user_id">>;
        Relationships: [];
      };
      saved_events: {
        Row: SavedEventRow;
        Insert: Partial<SavedEventRow> & { user_id: string; event_id: string };
        Update: Partial<Omit<SavedEventRow, "user_id" | "event_id">>;
        Relationships: [];
      };
      recently_viewed: {
        Row: RecentRow;
        Insert: Partial<RecentRow> & { user_id: string; event_id: string };
        Update: Partial<Omit<RecentRow, "user_id" | "event_id">>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      delete_my_account: { Args: Record<string, never>; Returns: undefined };
      ping: { Args: Record<string, never>; Returns: string };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type { ProfileRow, PreferencesRow, SavedEventRow, RecentRow };
