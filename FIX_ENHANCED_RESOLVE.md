# Fix Enhanced Resolve Error

## The Problem
```
Error: Cannot find module './util/failedRequests'
Require stack:
- ...enhanced-resolve/lib/AliasUtils.js
```

This error is caused by a corrupted `enhanced-resolve` package installation, likely from the yarn lockfile issues.

## Quick Fix (Try This First)

### Option 1: Clear Cache and Reinstall
```bash
# Stop the dev server (Ctrl+C)

# Clear Next.js cache
rm -rf apps/frontend/.next

# Clear yarn cache
yarn cache clean

# Reinstall dependencies
yarn install

# Restart dev server
yarn dev:frontend
```

### Option 2: Manual Fix
If Option 1 doesn't work, manually fix the package:

```bash
# Navigate to the broken package
cd node_modules/enhanced-resolve

# Check if util directory is empty
ls -la lib/util/

# If empty, reinstall just this package
cd ../..
rm -rf node_modules/enhanced-resolve
yarn add enhanced-resolve@5.17.1 -W

# Then restart
yarn dev:frontend
```

### Option 3: Nuclear Option (If Nothing Else Works)
```bash
# WARNING: This will take a while
rm -rf node_modules yarn.lock
yarn install
```

## Alternative: Use npm Instead
If yarn keeps having issues:

```bash
# Remove yarn lock
rm yarn.lock

# Install with npm
npm install

# Run with npm
npm run dev:frontend
```

## Why This Happened
The Tailwind CSS v4 package (`@tailwindcss/postcss@^4.3.3`) depends on `enhanced-resolve`, but the yarn lockfile had corrupted entries that we fixed earlier. The fix updated the lockfile, but `enhanced-resolve` wasn't reinstalled properly.

## After Fixing
Once the error is gone:

1. Test the routes:
   - `/admin/content-courses` - Admin course management
   - `/learn` - Student course catalog (new!)
   - Backend should be on `localhost:3333`

2. Continue with Phase 3 testing

---

## Can't Fix It?

If you're still stuck, we can:
1. Downgrade to Tailwind CSS v3
2. Use a different CSS framework temporarily
3. Skip the Tiptap editor dependencies for now and test the rest

**Let me know what happens after trying Option 1!**
