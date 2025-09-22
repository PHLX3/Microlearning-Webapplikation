const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.badge.createMany({
    data: [
      { name: "Erster Versuch", icon: "🏁" },
      { name: "5 Versuche", icon: "📚" },
      { name: "3-Tage-Streak", icon: "🔥" }
    ],
    skipDuplicates: true
  });

  console.log("✅ Badges erfolgreich angelegt");
}

main()
  .catch(e => {
    console.error("❌ Fehler beim Anlegen der Badges:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
