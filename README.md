# BabyLia split project

This is the same BabyLia dashboard reorganized into separate HTML files. The three child apps are loaded as normal local pages instead of being embedded as Base64 strings inside `index.html`.

## Files
- `index.html` - main dashboard, tabs, refresh button, and chat unread indicator
- `baby-care.html` - baby care log
- `checklist.html` - checklist and shopping list
- `chat.html` - shared family chat

## Deploying to Netlify
1. Download and extract this ZIP.
2. Upload the extracted project folder to your GitHub repository, keeping all four HTML files together in the same folder.
3. Commit and push the changes. Netlify should redeploy from the connected repository.
4. Open the site and test Baby Care, Checklist, and Chat.

Keep the Firebase settings and Firestore security rules unchanged for this first structural update. The chat still uses browser local storage for its device profile and unread-read timestamp, as in the existing version.
