Github Repository URL: https://github.com/Liamclancy7/-IS4447_122463324_Tendencies.git
Expo Link: https://expo.dev/accounts/liamclancy7/projects/HabitTracker/updates/cad5629b-5180-4c8e-ba49-de16e798c95d
App Name: Tendencies. Option A - Habit Tracker.
Tendencies is a mobile application, created using React Native and Expo, to assist users in establishing and maintaining good habits. Users can record their daily activities, define objectives, track how long they’re consistently doing things, and group habits into areas like Health, Learning and Mindfulness.

The application has several features.
- You can create, change and remove habits, optionally adding notes to them, and assign them to categories.
- You can also organise habits using categories that you decide on, and give these categories colours and icons – you’ll find this option in the Settings section.
- Weekly or monthly goals can be set to help you remain responsible and monitor your advancement.
- The application tracks your streaks, how often you’ve completed habits, and a recent history of activity.
- Users can register and sign in to protect their personal information. Finally, it switches between a light and a dark visual style.

The application’s development relied on React Native, Expo, SQLite (accessed using expo-sqlite), Drizzle ORM, JavaScript/TypeScript, and Jest for testing.

Before you begin, you will need Node.js version 18 or later, and either npm or yarn installed.
Install the Expo command line tools with `npm install -g @expo/cli`.
You will then need either an iOS Simulator (which requires a Mac), an Android Emulator, or the Expo Go application on your phone.

To begin, clone the repository using `git clone <your-repo-url>`, then move into the project directory with `cd HabitTracker`.
Install all of the project dependencies using `npm install`, and start the development server with `npx expo start`.

To run the application: scan the QR code with the Expo Go app on a physical phone; press “a” in the terminal when using an Android Emulator; or press “i” in the terminal (on a Mac) to open the application on the iOS Simulator.

The application uses DrizzleORM and SQLite (via Expo SQLite) to store data locally.
The database will be automatically generated when you first launch the application and, if the database is empty, it will populate itself with some initial data.
No further configuration of the database is needed.

Tests are run with the command `npm test`.

The project is organised as follows: at the root level, you will find `.gitignore` (which specifies files and folders to be excluded from Git version control), `app.json` (the Expo configuration file, containing application details, icons and build settings), `drizzle.config.ts` (the configuration for Drizzle ORM and database schema management), `eslint.config.js` (the ESLint configuration for code quality and formatting), `expo-env.d.ts` (TypeScript definitions for Expo environment variables), `jest.config.js` (the configuration for the Jest testing framework), `package.json` (defining project dependencies, scripts and metadata), and `tsconfig.json` (the TypeScript compiler configuration).

The `__tests__` directory contains unit and integration tests, including tests for React components (`component.test.tsx`), component interactions and database queries (`integration.test.tsx`), and database population (`seed.test.tsx`). `.expo/` contains Expo-specific files, notably `devices.json` which stores information about connected devices for development.

The `types` directory contains `router.d.ts`, being TypeScript definitions for Expo Router types. `.vscode/` holds VS Code workspace settings, including recommended extensions in `extensions.json` and editor preferences in `settings.json`.

Within `app/`, the Expo Router app directory contains the screens and layouts. `_layout.tsx` is the root layout, with authentication and navigation. `index.tsx` redirects to the main tabs. `modal.tsx` provides an example of a modal screen, `register.tsx` is the user registration screen. `(tabs)/` is a tab-based navigation grouping. `(tabs)/_layout.tsx` is the layout for the tabs, with a bottom navigation bar. `(tabs)/index.tsx` is the main habits list. `(tabs)/insights.tsx` displays insights and analytics, and `(tabs)/settings.tsx` is the application settings screen. `(tabs)/habit/` contains screens relating to individual habits: `(tabs)/habit/[id].tsx` is the habit detail screen, `(tabs)/habit/add.tsx` allows you to add a new habit, `(tabs)/habit/categories.tsx` manages categories, and `(tabs)/habit/edit/[id].tsx` edits a habit.

The `assets` folder contains static resources, specifically images and icons in the `images/` folder. `components/` contains reusable React components, including `external-link.tsx` (for opening external links), `FormField.tsx` (a form input field), `haptic-tab.tsx` (a tab button with haptic feedback), `hello-wave.tsx` (an animated wave emoji), `parallax-scroll-view.tsx` (a scroll view with a parallax header), `themed-text.tsx` and `themed-view.tsx` (text and view components that adapt to the theme). `components/ui/` contains UI-specific components, such as `collapsible.tsx`, `icon-symbol.ios.tsx` (iOS-specific icon), `icon-symbol.tsx` (cross-platform icon).

`constants/theme.ts` defines the application’s theme (colours, fonts). `context/ThemeContext.tsx` manages the application’s theme using React context. The `db/` directory contains database-related files: `client.ts` sets up the database client with SQLite and Drizzle, `schema.ts` defines the database schema (tables for users, habits, etc.), and `seed.ts` is a script to populate the database if it's empty. `drizzle/` contains Drizzle migration files: `0000_bored_jackal.sql` (an SQL migration script), `meta/` (metadata for migrations), `_journal.json` (the migration journal), and `0000_snapshot.json` (a schema snapshot).

Finally, `hooks/` contains custom React hooks. `use-color-scheme.ts` detects the colour scheme, with a web-specific version in `use-color-scheme.web.ts`. `use-theme-color.ts` retrieves theme colours. `scripts/reset-project.js` is a script for resetting the project (clearing the cache, for example).