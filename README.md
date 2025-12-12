# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## Local Development Setup

### 1. Environment Variables

Create a `.env` file in the root directory with your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

### 2. Creating Test Users

**For Parent Role (Veli):**
1. Go to `/auth` page
2. Click on "Kayıt Ol" (Sign Up) tab
3. Select "Veli" role
4. Fill in:
   - Name: Any name (e.g., "Test Veli")
   - Email: Any valid email (e.g., "veli@test.com")
   - Password: At least 6 characters (e.g., "test123")
5. Click "Kayıt Ol"

**For Teacher Role (Öğretmen):**
1. Go to `/auth` page
2. Click on "Kayıt Ol" (Sign Up) tab
3. Select "Öğretmen" role
4. Fill in:
   - Name: Any name (e.g., "Test Öğretmen")
   - Email: Any valid email (e.g., "ogretmen@test.com")
   - Password: At least 6 characters (e.g., "test123")
   - **Approval Code**: `Sel@m!M@tem@t!k` (required for teacher registration)
5. Click "Kayıt Ol"

**Note:** Make sure email confirmation is disabled in Supabase Auth settings for local development, otherwise you'll need to verify the email before logging in.

### 3. Troubleshooting Login Issues

If you're getting errors when trying to log in:

1. **Check Supabase Connection:**
   - Verify `.env` file exists and has correct values
   - Restart dev server after creating/updating `.env`: `npm run dev`
   - Check browser console for connection errors

2. **Email Confirmation:**
   - Go to Supabase Dashboard > Authentication > Settings
   - Disable "Enable email confirmations" for local development
   - Or check your email for confirmation link

3. **Database Migrations:**
   - Make sure all migrations are run in Supabase
   - Check Supabase Dashboard > SQL Editor for any pending migrations

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (Database & Authentication)

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
