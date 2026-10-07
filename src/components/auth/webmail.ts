const WEBMAIL: Record<string, { name: string; url: string }> = {
  "gmail.com": { name: "Gmail", url: "https://mail.google.com" },
  "googlemail.com": { name: "Gmail", url: "https://mail.google.com" },
  "outlook.com": { name: "Outlook", url: "https://outlook.live.com/mail" },
  "hotmail.com": { name: "Outlook", url: "https://outlook.live.com/mail" },
  "live.com": { name: "Outlook", url: "https://outlook.live.com/mail" },
  "yahoo.com": { name: "Yahoo Mail", url: "https://mail.yahoo.com" },
};

/** A webmail shortcut for the address's provider, or null when it is not a known one. */
export function webmailFor(email: string): { name: string; url: string } | null {
  const domain = email.trim().toLowerCase().split("@")[1];
  return (domain && WEBMAIL[domain]) || null;
}
