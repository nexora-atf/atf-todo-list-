# Tasks: To-Do List Web App

A to-do list app with user accounts. Users sign up, log in, create lists, and add, edit, tick off and delete items. Each user only ever sees their own data.

## Stack and hosting
- Next.js (App Router) and TypeScript
- Supabase: Auth, PostgreSQL database, Row Level Security (RLS)
- Hosted on Vercel (HTTPS)

## Run it locally
1. `npm install`
2. Create `.env.local` in the project root:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```
3. In the Supabase SQL Editor, create the tables and security rules:
   ```sql
   create table lists (
     id bigint generated always as identity primary key,
     created_at timestamptz default now(),
     name text not null,
     user_id uuid not null references auth.users(id)
   );
   create table items (
     id bigint generated always as identity primary key,
     created_at timestamptz default now(),
     text text not null,
     done boolean not null default false,
     list_id bigint not null references lists(id) on delete cascade
   );
   alter table lists enable row level security;
   alter table items enable row level security;
   create policy "Users manage their own lists" on lists for all to authenticated
     using (user_id = auth.uid()) with check (user_id = auth.uid());
   create policy "Users manage their own items" on items for all to authenticated
     using (list_id in (select id from lists where user_id = auth.uid()))
     with check (list_id in (select id from lists where user_id = auth.uid()));
   ```
4. `npm run dev` and open http://localhost:3000

## How security works
The browser only uses the publishable key. RLS rules in the database make sure a user can read and change only their own lists and items, even if they edit URLs or send API requests directly. Passwords are hashed by Supabase Auth. Secrets are kept in `.env.local`, which is git-ignored.

## Known issues
- Rename and edit use the browser's built-in prompt box, and delete uses a confirm box.
- If email confirmation is on in Supabase, new users must confirm their email before logging in.
- Dark mode follows the device setting. There is no manual toggle.
