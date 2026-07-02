# Lessons

- When a user says a local skill exists but it is not in the advertised skill list, inspect the local skill directories directly before concluding it is unavailable.
- When the user confirms a native Firebase CLI is installed and logged in, use the native `firebase` command for Firebase context instead of defaulting to `bunx` or `npx`.
- When Clerk UI/components are a product requirement, do not frame removing Clerk as the only clean option; plan a Clerk UI plus Firebase Auth bridge and make the tradeoff explicit.
