#!/bin/sh
echo "📦 Führe Migration durch..."
npx prisma migrate dev --name init || true

echo "⚙️ Generiere Prisma-Client..."
npx prisma generate

echo "🏅 Führe Seed-Skript aus..."
node seedBadges.js

echo "🚀 Starte Server..."
node index.js
