const express = require("express");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const router = express.Router();

// GET /api/leaderboard
router.get("/", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);

  const top = await prisma.user.findMany({
    select: {
      id: true,
      punkte: true,
      level: true,
      _count: { select: { userBadges: true } },
    },
    orderBy: [
      { punkte: "desc" },
      { level: "desc" },
      { id: "asc" },
    ],
    take: limit,
  });

  const leaderboard = top.map((u, i) => ({
    userId: u.id,
    rank: i + 1,
    punkte: u.punkte,
    level: u.level,
    badges: u._count.userBadges,
  }));

  res.json({ leaderboard });
});

// GET /api/leaderboard/me
router.get("/me", async (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const me = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      punkte: true,
      level: true,
      _count: { select: { userBadges: true } },
    },
  });
  if (!me) return res.status(404).json({ error: "User not found" });

  const betterCount = await prisma.user.count({
    where: {
      OR: [
        { punkte: { gt: me.punkte } },
        { AND: [{ punkte: me.punkte }, { level: { gt: me.level } }] },
        { AND: [{ punkte: me.punkte }, { level: me.level }, { id: { lt: me.id } }] },
      ],
    },
  });

  const meRank = betterCount + 1;

  res.json({
    me: {
      userId: me.id,
      rank: meRank,
      punkte: me.punkte,
      level: me.level,
      badges: me._count.userBadges,
    },
  });
});

module.exports = router;
