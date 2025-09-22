const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function berechneLevel(punkte) {
  return Math.floor(Math.sqrt(punkte / 10));
}

async function checkQuestCompletion(userId, typ) {
  const heute = new Date().toISOString().split("T")[0];

  const offeneQuests = await prisma.userQuest.findMany({
    where: {
      userId,
      abgeschlossen: false,
      quest: {
        typ,
        createdAt: {
          gte: new Date(`${heute}T00:00:00.000Z`),
          lte: new Date(`${heute}T23:59:59.999Z`)
        }
      }
    },
    include: {
      quest: true
    }
  });

  for (const uq of offeneQuests) {
    const neuerFortschritt = uq.fortschritt + 1;

    const sollwert = uq.quest.ziel;
    const istFertig = neuerFortschritt >= sollwert;

    await prisma.userQuest.update({
      where: { id: uq.id },
      data: {
        fortschritt: neuerFortschritt,
        ...(istFertig
          ? {
              abgeschlossen: true,
              abgeschlossenAm: new Date()
            }
          : {})
      }
    });

    if (istFertig) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      const neuePunkte = user.punkte + uq.quest.points;
      const neuesLevel = berechneLevel(neuePunkte);

      await prisma.user.update({
        where: { id: userId },
        data: {
          punkte: neuePunkte,
          level: neuesLevel
        }
      });

      console.log(`✅ Quest abgeschlossen: "${uq.quest.text}" (User ${userId})`);
    } else {
      console.log(`🔄 Quest Fortschritt +1: "${uq.quest.text}" (User ${userId})`);
    }
  }
}

module.exports = {
  checkQuestCompletion
};