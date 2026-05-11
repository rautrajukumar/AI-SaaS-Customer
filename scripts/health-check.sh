#!/bin/bash

# NexusAI Production Health Check
# This script validates the monorepo for production readiness.

set -e

echo "🚀 Starting Production Health Check..."

# 1. Workspace Integrity
echo "📦 Checking workspace dependencies..."
pnpm install --frozen-lockfile || { echo "❌ pnpm install failed. Check lockfile consistency."; exit 1; }

# 2. Linting (Quality Gate)
echo "🔍 Running global linting..."
pnpm lint || { echo "❌ Linting failed. Fix warnings/errors before deploying."; exit 1; }

# 3. Type Checking (Stability Gate)
echo "⌨️  Running cross-package type checks..."
pnpm check-types || { echo "❌ Type checking failed. Backend/Frontend types are out of sync."; exit 1; }

# 4. Build Validation
echo "🏗️  Validating production builds (Web & Widget)..."
pnpm --filter web --filter widget build || { echo "❌ Production build failed."; exit 1; }

echo "✅ Health Check Passed! The monorepo is stable and ready for deployment."
