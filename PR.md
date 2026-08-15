PR: Fix admin conversation access (404)

Summary
-------
Admins clicking a user's conversation sometimes received `404 Not Found` due to the backend restricting admin visibility to only conversations assigned to them. This PR allows users with role `ADMIN` to fetch any conversation, view its messages, and send messages — while preserving ownership and assigned-admin checks for non-admin users.

Files changed
-------------
- `backend/src/controllers/chatController.js` — updated permission checks and conversation listing filter.

Testing steps
-------------
1. Ensure backend is up-to-date with this branch.
2. Login as admin (`admin@example.com` / `Admin@123` if seeded).
3. GET `/api/conversations` — admins should see all conversations.
4. GET `/api/conversations/:id` and `/api/conversations/:id/messages` — admin should get 200 and the conversation/messages payload rather than 404.

Commands
--------
Run the helper script to create a branch and push it:

```bash
# from repository root
chmod +x scripts/create_pr.sh
./scripts/create_pr.sh
```

Create a PR (GitHub CLI):

```bash
gh pr create --title "Fix admin conversation access (404)" \
  --body "Allows ADMIN users to view and send messages in any conversation to fix 404 when admins open user chats." \
  --base main --head fix/admin-conversation-access
```

Notes
-----
- This change intentionally allows admins to view any conversation; if you prefer restricted access only to assigned admins, we should update the frontend to assign admins when a conversation is created or route admin users to assigned conversations.
- After merging, redeploy the backend (Render auto-deploys from `main` if connected).
