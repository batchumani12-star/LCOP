#!/usr/bin/env bash
set -e

# Usage: run from repository root
BRANCH=fix/admin-conversation-access
COMMIT_MSG="Fix: allow ADMIN to access conversations/messages (fix 404)"

echo "Creating branch $BRANCH"
git fetch origin

git checkout -b "$BRANCH"

git add backend/src/controllers/chatController.js

git commit -m "$COMMIT_MSG"

echo "Pushing branch to origin"
git push -u origin "$BRANCH"

echo "Branch pushed. To create a PR using GitHub CLI run:"
echo "  gh pr create --title \"Fix admin conversation access (404)\" --body \"Allows ADMIN users to view and send messages in any conversation to fix 404 when admins open user chats.\" --base main --head $BRANCH --draft=false"

echo "If you don't have gh, open the repo on GitHub and create a PR from branch $BRANCH to main."