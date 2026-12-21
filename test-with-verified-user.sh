#!/bin/bash

# Test authenticated payment flow
# Since email verification is required, we'll use the database to verify the user first

BASE_URL="http://localhost:3333"
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo "================================================"
echo "Phase 1 Security - Authenticated Tests"
echo "================================================"
echo ""

echo -e "${YELLOW}Note: Email verification is enabled in Better Auth${NC}"
echo "To test authenticated endpoints, you need to:"
echo "1. Create a user via API"
echo "2. Verify their email in the database"
echo "3. Sign in and get a session"
echo ""

# Create user
echo -e "${YELLOW}Creating test user...${NC}"
SIGNUP=$(curl -s -X POST "$BASE_URL/api/auth/sign-up/email" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "verified@medprep.com",
    "password": "SecurePass123!",
    "name": "Verified User"
  }')

USER_ID=$(echo "$SIGNUP" | jq -r '.user.id')
echo "User created: $USER_ID"
echo ""

if [ "$USER_ID" != "null" ] && [ -n "$USER_ID" ]; then
  echo -e "${YELLOW}To continue testing:${NC}"
  echo ""
  echo "1. Connect to your database:"
  echo "   psql -U your_user -d medprep_db"
  echo ""
  echo "2. Verify the user's email:"
  echo "   UPDATE \"User\" SET \"emailVerified\" = true WHERE id = '$USER_ID';"
  echo ""
  echo "3. Then sign in:"
  echo "   curl -X POST $BASE_URL/api/auth/sign-in/email \\"
  echo "     -H \"Content-Type: application/json\" \\"
  echo "     -c cookies.txt \\"
  echo "     -d '{\"email\":\"verified@medprep.com\",\"password\":\"SecurePass123!\"}'"
  echo ""
  echo "4. Test subscription creation:"
  echo "   curl -X POST $BASE_URL/api/subscriptions \\"
  echo "     -H \"Content-Type: application/json\" \\"
  echo "     -b cookies.txt \\"
  echo "     -d '{\"plan\":\"MONTHLY\"}'"
  echo ""
else
  echo -e "${RED}Failed to create user${NC}"
  echo "Response: $SIGNUP"
fi

echo "================================================"
echo "Alternative: Disable Email Verification"
echo "================================================"
echo ""
echo "To test without database access, modify Better Auth config:"
echo ""
echo "In libs/auth/src/lib/server/auth.ts:"
echo "  emailAndPassword: {"
echo "    requireEmailVerification: false,  // Change to false"
echo "  }"
echo ""
echo "Then restart backend and retry."
