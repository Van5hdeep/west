# Supabase Setup — what you do by hand (local development only)

> **Status 2026-10-07: done.** Verified from outside: schema installed, RLS blocks signed-out
> access, email + Google providers on, confirm email on, Google client wired to the Supabase
> callback. `.env.local` created (with `VITE_` names — Vite ignores `NEXT_PUBLIC_`).

WEST runs only on your computer, so this guide only uses `localhost` addresses. Everything is
clicking in two websites (Supabase and Google Cloud) plus creating one small file. Total time:
about 40 minutes. Cost: $0, no card needed.

You do **Parts 1–4** before Phase 8 can run, and **Part 5 (Google)** before Phase 9 can be tested.
The code phases (8–11) are done by Claude afterwards.

> **Words you'll see**
> - **Project** — your own private database + login system hosted by Supabase.
> - **Project URL** — the web address of your project, like `https://abcdefgh.supabase.co`.
>   The `abcdefgh` part is your **project ref**, written `<REF>` below.
> - **Publishable key** — a long public text that tells the app which project to talk to. It is
>   *safe* to put in the app. It is **not** a password.
> - **Secret key / service_role key** — a *real* admin password for the whole database.
>   **Never copy it anywhere, never send it to anyone, never put it in this project.**
> - **RLS (Row Level Security)** — database rules that let each person see only their own rows.
>   Our SQL file turns this on for every table.

Supabase's dashboard is redesigned now and then; if a menu name differs slightly from what's
written here, use the search box at the top of the dashboard or the left-sidebar names that are
closest. The *settings and values* are what matter.

---

## Part 1 — Create the Supabase project (5 min)

1. Open <https://supabase.com> and click **Start your project** (top right). Sign up with
   **GitHub** or with an email. Remember which email you used — Part 4 needs it.
2. After login you land on the **dashboard**. If asked to create an *organization*: name it
   anything (e.g. `Personal`), type **Personal**, plan **Free**, click **Create organization**.
3. Click **New project**. Fill in:
   - **Name:** `west`
   - **Database password:** click **Generate a password**, then **copy it into a password
     manager or a note**. The app never uses it; you only need it for emergency direct database
     access.
   - **Region:** `South Asia (Mumbai)` (closest to you; faster).
   - **Plan:** Free.
4. Leave any other options (Data API, "automatic RLS") at their defaults.
5. Click **Create new project**. Wait ~2 minutes until the page shows your project's home screen
   instead of "Setting up project…".

✅ *You're done with this part when you see the project home with a left sidebar (Table Editor,
SQL Editor, Authentication, …).*

## Part 2 — Create the tables (5 min)

1. In the left sidebar click **SQL Editor**. (Icon looks like `>_` .)
2. Click **New query** (or **+ New**). A blank editor opens.
3. On your computer open the file
   `C:\Vanshdeep\lovable projects\WEST\.planning\phases\08-supabase-foundation\08-SCHEMA.sql`
   in any editor, press **Ctrl+A**, **Ctrl+C**.
4. Click inside the Supabase editor, press **Ctrl+V**.
5. Click the green **Run** button (or press **Ctrl+Enter**).
6. If a yellow box asks about "destructive operations" or RLS — that's normal for this file;
   choose **Run this query**.
7. Expect the result panel to say **Success. No rows returned.**

**Check it worked**
- Left sidebar → **Table Editor**: you should see four tables: `profiles`, `user_preferences`,
  `saved_events`, `recently_viewed`. Each should show an **RLS enabled** tag (a small shield or
  label near the table name). All four are empty — that's correct.
- Left sidebar → **Database → Functions**: you should see `delete_my_account`, `ping`,
  `handle_new_user`, `handle_user_email_change`, `touch_updated_at`, `enforce_saved_limit`,
  `trim_recently_viewed`.

**If it shows a red error:** copy the whole error text and send it to Claude. Don't edit the SQL
yourself. (Running the file twice is safe — it is written to be re-runnable.)

## Part 3 — Give the app your project's address and key (5 min)

1. In the left sidebar click **Project Settings** (gear icon, bottom) → **API Keys**.
   (If you don't see "API Keys", try **Project Settings → API**.)
2. Find and copy two things:
   - **Project URL** — also visible at the top as `https://<REF>.supabase.co`.
   - **Publishable key** — starts with `sb_publishable_`. If your dashboard only shows the older
     style, copy the **anon** / **public** key instead (starts with `eyJ…`). Either works.
3. **Do not copy** the key labelled **secret** or **service_role**.
4. In your project folder `C:\Vanshdeep\lovable projects\WEST`, create a new file named exactly
   **`.env.local`** (a dot at the start; Windows may warn about the name — that's fine; in
   VS Code use *New File*). Put exactly these two lines in it, replacing the values:

   ```
   VITE_SUPABASE_URL=https://<REF>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxx
   ```

   No quotes, no spaces around `=`.
5. This file is git-ignored by the project's existing rules, so it won't be uploaded anywhere.
6. **Restart the dev server** after Phase 8 adds the code (Vite only reads this file on start).

*Alternative:* paste the Project URL and Publishable key to Claude in chat and Claude will create
the file. (Only those two. Never the database password, secret key or Google secret.)

## Part 4 — Auth settings for localhost (10 min)

### 4a. Tell Supabase which addresses the app uses

1. Left sidebar → **Authentication**.
2. Open **URL Configuration** (under *Configuration* in the Authentication sub-menu).
3. **Site URL:** change to `http://localhost:5173` → **Save changes**.
4. **Redirect URLs** → **Add URL**. Add these three, one at a time (the `/**` at the end matters):
   - `http://localhost:5173/**`
   - `http://localhost:5174/**`
   - `http://localhost:8080/**`
   → **Save**. (Your dev server may run on any of these ports; allowing all three avoids "redirect
   URL not allowed" errors.)

### 4b. Email + password sign-in

1. **Authentication → Sign In / Providers** (may be called **Providers**) → click **Email**.
2. Set:
   - **Enable Email provider:** on
   - **Confirm email:** **on**
   - **Secure email change:** on
   - **Minimum password length:** `8`
   - **Magic link / OTP:** leave as is (unused)
3. **Save**.
4. Still on the Sign In / Providers page, in the general **User Signups** section confirm
   **Allow new users to sign up** is **on**.

### 4c. Email templates (so links work in any browser)

1. **Authentication → Emails** (or **Email Templates**) → tab **Templates**.
2. Open **Confirm signup**. Replace the whole **Message body (source)** with:

   ```html
   <h2>Confirm your WEST account</h2>
   <p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email">Confirm my email</a></p>
   <p>If you didn't sign up for WEST, ignore this email.</p>
   ```
   Subject: `Confirm your WEST account` → **Save**.
3. Open **Reset password** → body:

   ```html
   <h2>Reset your WEST password</h2>
   <p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery">Choose a new password</a></p>
   <p>If you didn't ask for this, ignore this email.</p>
   ```
   Subject: `Reset your WEST password` → **Save**.
4. Open **Change email address** → body:

   ```html
   <h2>Confirm your new email</h2>
   <p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email_change">Confirm new email</a></p>
   ```
   Subject: `Confirm your new WEST email` → **Save**.

   (`{{ .RedirectTo }}` is filled in by the app with `http://localhost:<port>/auth/confirm`, so
   the link returns to whichever local port you're using.)

### 4d. How email works while testing (read this once)

Supabase's built-in email sender is limited: it **only delivers to the email address of your own
Supabase account/team**, and only about **2–4 emails per hour**. For local testing that's enough:

- **Test the email form with your own Supabase-login email** (the one you used in Part 1;
  see it at <https://supabase.com/dashboard/account/me>). You'll get a real confirmation mail.
- If you need **extra test accounts**, don't use the sign-up form. Instead:
  **Authentication → Users → Add user → Create new user**, type an email + password, tick
  **Auto Confirm User**, **Create user**. That account can sign in immediately with no email.
- If a mail doesn't arrive: check Spam, wait a few minutes, and don't retry more than a couple of
  times (the hourly limit). Real delivery to anyone (custom SMTP) is deferred until the site is
  deployed.

## Part 5 — Google sign-in (20 min)

You need a Google account (your Gmail is fine). Two websites: Google Cloud, then Supabase.

### 5a. Get your Supabase callback address

1. Supabase → **Authentication → Sign In / Providers → Google**. Don't enable yet.
2. Copy the **Callback URL (for OAuth)** shown there. It looks like
   `https://<REF>.supabase.co/auth/v1/callback`. Keep this tab open.

### 5b. Create the Google project

1. Open <https://console.cloud.google.com> and sign in with your Google account. Accept the
   terms if asked. (No billing is needed for this.)
2. Top bar → project picker (dropdown left of the search box) → **New project**.
   **Project name:** `WEST` → **Create**. Wait a few seconds, then **select** the new project in
   the picker.

### 5c. Consent screen ("Google Auth Platform")

1. Open the menu (☰) → **APIs & Services → OAuth consent screen**. If you see a **Get started**
   button (new "Google Auth Platform" UI), click it; otherwise follow the older form with the
   same fields.
2. **App information:** App name `WEST`; User support email: your Gmail → **Next**.
3. **Audience:** choose **External** → **Next**.
4. **Contact information:** your Gmail → **Next** → accept the policy → **Continue** → **Create**.
5. Left menu → **Audience** → under **Test users** click **Add users** → enter **your own Gmail
   address(es)** you'll sign in with → **Save**.
   *Leave the app in **Testing**. Do not click "Publish app" — not needed for local use. Only the
   test users you list can sign in with Google, which is exactly what you want for now.*
6. Left menu → **Data Access** (or "Scopes") → **Add or remove scopes** → tick exactly:
   `.../auth/userinfo.email`, `.../auth/userinfo.profile`, `openid` → **Update** → **Save**.

### 5d. Create the OAuth client (this gives you the ID and secret)

1. Left menu → **Clients** (or **APIs & Services → Credentials**) → **Create client**
   (or **+ Create credentials → OAuth client ID**).
2. **Application type:** **Web application**. **Name:** `WEST local`.
3. **Authorized JavaScript origins** → **Add URI**, add all three:
   - `http://localhost:5173`
   - `http://localhost:5174`
   - `http://localhost:8080`
4. **Authorized redirect URIs** → **Add URI** → paste the **Callback URL from 5a**
   (`https://<REF>.supabase.co/auth/v1/callback`). Exactly, no trailing slash.
5. **Create**. A box shows **Client ID** (ends in `.apps.googleusercontent.com`) and **Client
   secret**. Copy both somewhere safe. (The secret can be viewed again later under the client.)

### 5e. Paste them into Supabase

1. Back on Supabase → **Authentication → Sign In / Providers → Google**.
2. Switch **Enable Sign in with Google** on.
3. Paste **Client ID** and **Client Secret**.
4. Leave "Skip nonce checks" **off**. **Save**.

The Client ID/secret live only inside Supabase and Google. They never go in the project files.
Settings in Google can take a few minutes to take effect.

---

## After Claude builds Phases 8–11: check it yourself

Start the app (`npm run dev` or the usual way) and use the port you added in Part 4a.

1. **Email sign-up:** go to `/login`, create an account with your Supabase-login email → check
   inbox → click **Confirm my email** → you should land back signed in.
2. **Google:** click **Continue with Google** → choose a test-user Gmail → you return signed in.
   (A "Google hasn't verified this app" screen is normal in Testing: click **Continue**.)
3. In Supabase → **Table Editor → `profiles`**: one row per account with the **email** column
   filled in. **Authentication → Users** lists the same accounts.
4. Save and star an event, then open the app in a **second browser** (e.g. Edge), sign in, and see
   the same saved list.
5. Settings → Account → **Delete account** on a throwaway account → it disappears from
   Authentication → Users and from all four tables.

## Troubleshooting

| What you see | Likely cause → fix |
|---|---|
| `redirect_uri_mismatch` (Google) | The redirect URI in 5d.4 isn't exactly the Supabase callback URL. Re-copy it. |
| "Access blocked: WEST has not completed verification" | Your Gmail isn't in **Test users** (5c.5). Add it. |
| "requested path is invalid" / redirected to wrong page after login | The port isn't in Redirect URLs (4a) or Site URL isn't `http://localhost:5173`. |
| Confirmation email never arrives | Built-in mailer only mails your own Supabase-account email, and ~2–4 per hour (4d). |
| "Email rate limit exceeded" | Wait an hour, or create the user via **Authentication → Users → Add user** (auto confirm). |
| App shows no "Sign in" at all | `.env.local` is missing/mis-typed or the dev server wasn't restarted (Part 3). |
| Everything stopped working after a week away | Free projects pause after ~7 idle days. Dashboard → your project → **Restore project**. Data is kept. |

## Later (only when you deploy the site)

Add the real site address to Supabase **Redirect URLs** and **Site URL**, add it to Google
**Authorized JavaScript origins**, set `VITE_SUPABASE_*` in the host's build environment, publish
the Google consent screen so non-test users can sign in, and set up custom email sending
(Resend + a domain) so confirmation emails reach everyone.

## What to send Claude when ready

- [ ] "Supabase is set up" (Parts 1–4 done) — plus either confirmation that `.env.local` exists,
      or the **Project URL** and **Publishable key** pasted in chat (nothing else).
- [ ] The port your dev server uses (5173 / 5174 / 8080).
- [ ] Answers to `STATE.md` open questions 1–4 (or "go with the defaults").
