const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { checkQuestCompletion } = require('./questHandlers');

const app = express();
const prisma = new PrismaClient();
const PORT = 5000;
const SECRET = 'mein-geheimes-token';
// 📍 DAILY_QUESTS
const DAILY_QUESTS = require('./dailyQuests');
const leaderboardRoutes = require("./leaderboard");
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Kein Token' });
  try {
    const data = jwt.verify(token, SECRET);
    req.user = data;
    next();
  } catch {
    res.status(403).json({ error: 'Ungültiges Token' });
  }
}

app.use("/api/leaderboard", authMiddleware, leaderboardRoutes);

function berechneLevel(punkte) {
  return Math.floor(Math.sqrt(punkte / 100)) + 1;
}

// Auth
app.post('/api/register', async (req, res) => {
  const { email, password, role } = req.body;
  
  // Vorher prüfen, ob E-Mail schon existiert
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(400).json({ error: 'E-Mail bereits registriert' });
  
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, password: hashed, role } });
  res.json(user);
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ error: 'Login fehlgeschlagen' });

  const token = jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '1h' });
  await checkQuestCompletion(user.id, "login");
  const refreshed = await prisma.user.findUnique({ where: { id: user.id } });
  res.json({ token, role: user.role, punkte: refreshed.punkte, level: refreshed.level});
});

app.get('/api/me', authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).send("Benutzer nicht gefunden");

  const heute = new Date();
  const zuletzt = user.lastActiveDate ? new Date(user.lastActiveDate) : null;
  const istNeuerTag = !zuletzt || heute.toDateString() !== zuletzt.toDateString();

  let neueStreak = user.streak;

  if (istNeuerTag) {
    const differenzInTagen = zuletzt
      ? Math.floor((heute - zuletzt) / (1000 * 60 * 60 * 24))
      : 0;

    if (differenzInTagen === 1 || zuletzt === null) {
      neueStreak += 1;
    } else {
      neueStreak = 1;
    }

    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        streak: neueStreak,
        lastActiveDate: heute
      }
    });
  }

  //mit aktualisierten Daten weiterarbeiten
  const updatedUser = await prisma.user.findUnique({ where: { id: user.id } });
  await checkQuestCompletion(updatedUser.id, "login");

  const vergebeneBadges = [];

  const vorhandene = await prisma.userBadge.findMany({
    where: { userId: updatedUser.id },
    include: { badge: true }
  });

  const hatBadge = (name) =>
    vorhandene.some(ub => ub.badge.name === name);

  // ✅ Erster Versuch
  const versuche = await prisma.versuch.findMany({
    where: { userId: updatedUser.id, abgeschlossen: true }
  });
  if (versuche.length >= 1 && !hatBadge("Erster Versuch")) {
    const badge = await prisma.badge.findFirst({ where: { name: "Erster Versuch" } });
    await prisma.userBadge.create({ data: { userId: updatedUser.id, badgeId: badge.id } });
    vergebeneBadges.push(badge);
  }

  // ✅ 5 Versuche
  if (versuche.length >= 5 && !hatBadge("5 Versuche")) {
    const badge = await prisma.badge.findFirst({ where: { name: "5 Versuche" } });
    await prisma.userBadge.create({ data: { userId: updatedUser.id, badgeId: badge.id } });
    vergebeneBadges.push(badge);
  }

  // ✅ 3-Tage-Streak
  if ((updatedUser.streak ?? 0) >= 3 && !hatBadge("3-Tage-Streak")) {
    const badge = await prisma.badge.findFirst({ where: { name: "3-Tage-Streak" } });
    await prisma.userBadge.create({ data: { userId: updatedUser.id, badgeId: badge.id } });
    vergebeneBadges.push(badge);
  }
  const totalBadges = await prisma.badge.count();

  res.json({
    id: updatedUser.id,
    email: updatedUser.email,
    role: updatedUser.role,
    punkte: updatedUser.punkte,
    level: updatedUser.level,
    streak: updatedUser.streak,
    badges: vorhandene.map(ub => ub.badge).concat(vergebeneBadges),
    newBadges: vergebeneBadges,
    totalBadges
  });
});

app.listen(PORT, () => console.log(`Backend läuft auf Port ${PORT}`));


app.post('/api/modules', async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).send('Kein Token');

  const token = auth.split(' ')[1];
  let payload;
  try {
    payload = jwt.verify(token, SECRET);
  } catch (e) {
    return res.status(401).send('Ungültiger Token');
  }

  if (payload.role !== 'dozent') {
    return res.status(403).send('Nur Dozenten dürfen Module erstellen');
  }

  const { title, description, department } = req.body;
  if (!title || !description || !department) {
    return res.status(400).send('Fehlende Felder');
  }

  const module = await prisma.module.create({
    data: {
      title,
      description,
      department,
      author: { connect: { id: payload.id } }
    }
  });

  res.status(201).json(module);
});

app.get('/api/modules', authMiddleware, async (req, res) => {
  if (req.user.role !== 'dozent') return res.status(403).send('Zugriff verweigert');

  const modules = await prisma.module.findMany({
    where: { authorId: req.user.id },
    orderBy: { createdAt: 'desc' }
  });

  res.json(modules);
});

app.get('/api/modules/all', authMiddleware, async (req, res) => {
  const modules = await prisma.module.findMany({
    orderBy: { createdAt: 'desc' }
  });

  res.json(modules);
});

app.get('/api/modules/:id', authMiddleware, async (req, res) => {
  console.log('Modul-ID aus URL:', req.params.id);

  const id = Number(req.params.id);
  console.log('Konvertierte Modul-ID:', id); // ← Zeigt dir, ob Number funktioniert hat

  if (!id) return res.status(400).json({ error: 'Ungültige Modul-ID' });

  const module = await prisma.module.findUnique({ where: { id } });

  if (!module) return res.status(404).json({ error: 'Modul nicht gefunden' });

  res.json(module);
});

app.post('/api/learning', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { moduleId } = req.body;

  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Nur Studierende dürfen Module speichern' });
  }

  try {
    const exists = await prisma.learningModule.findUnique({
      where: {
        studentId_moduleId: {
          studentId: userId,
          moduleId: moduleId,
        }
      }
    });

    if (exists) {
      return res.status(400).json({ error: 'Modul bereits im Lernbereich' });
    }

    const learning = await prisma.learningModule.create({
      data: {
        studentId: userId,
        moduleId: moduleId,
      }
    });
     // 👉 Quest prüfen
    await checkQuestCompletion(userId, "saved_modules");
    res.status(201).json(learning);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Fehler beim Hinzufügen' });
  }
});

app.get('/api/learning', authMiddleware, async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Nur Studierende haben einen Lernbereich' });
  }

  try {
    const modules = await prisma.learningModule.findMany({
      where: { studentId: req.user.id },
      take: 3, // Nur max. 3 anzeigen
      include: { module: true }
    });

    res.json(modules.map(entry => entry.module));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Fehler beim Abrufen der Lernmodule' });
  }
});

app.delete('/api/learning/:moduleId', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const moduleId = parseInt(req.params.moduleId);

  if (isNaN(moduleId)) {
    return res.status(400).json({ error: 'Ungültige Modul-ID' });
  }

  try {
    const deleted = await prisma.learningModule.delete({
      where: {
        studentId_moduleId: {
          studentId: userId,
          moduleId: moduleId
        }
      }
    });

    res.json({ success: true, deleted });
  } catch (err) {
    console.error('Fehler beim Entfernen:', err);
    res.status(500).json({ error: 'Fehler beim Entfernen des Moduls' });
  }
});

//Abschnitt Modul aufrufen
app.get('/api/module/:modulId/abschnitte', authMiddleware, async (req, res) => {
  const modulId = parseInt(req.params.modulId);

  if (isNaN(modulId)) return res.status(400).json({ error: 'Ungültige Modul-ID' });

  try {
    const abschnitte = await prisma.abschnitt.findMany({
      where: { modulId: modulId }
    });
    res.json(abschnitte);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Fehler beim Abrufen der Abschnitte' });
  }
});

//Abschnitt Anlegen
app.post('/api/module/:modulId/abschnitt', authMiddleware, async (req, res) => {
  const modulId = parseInt(req.params.modulId);
  const { titel } = req.body;

  if (req.user.role !== 'dozent') {
    return res.status(403).json({ error: 'Nur Dozenten dürfen Abschnitte erstellen' });
  }

  if (!titel || !titel.trim()) {
    return res.status(400).json({ error: 'Titel fehlt' });
  }

  try {
    const abschnitt = await prisma.abschnitt.create({
      data: {
        titel,
        modulId: modulId
      }
    });
    res.status(201).json(abschnitt);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Fehler beim Anlegen des Abschnitts' });
  }
});


// Lerninhalte in Abschnitte Abrufen
app.get('/api/abschnitt/:abschnittId/lerninhalte', authMiddleware, async (req, res) => {
  const abschnittId = parseInt(req.params.abschnittId);

  try {
    const lerninhalte = await prisma.lerninhalt.findMany({
      where: { abschnittId: abschnittId }
    });
    res.json(lerninhalte);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Fehler beim Abrufen der Lerninhalte' });
  }
});

// Lerninhalte im abschnitt hinzufügen
app.post('/api/abschnitt/:abschnittId/lerninhalte', authMiddleware, async (req, res) => {
  const abschnittId = parseInt(req.params.abschnittId);
  const { titel, typ, beschreibung } = req.body;

  if (!titel || !typ || !beschreibung) {
    return res.status(400).json({ error: 'Titel, Typ oder Beschreibung fehlen' });
  }

  try {
    const lerninhalt = await prisma.lerninhalt.create({
      data: {
        titel,
        typ,
        beschreibung,
        inhalt: JSON.stringify([]), // Start leer für Editor
        abschnittId
      }
    });
    res.status(201).json(lerninhalt);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Fehler beim Anlegen des Lerninhalts' });
  }
});

//Reihenfolge ändern der Lerninhalte
app.patch('/api/lerninhalte/:id/reihenfolge', authMiddleware, async (req, res) => {
  const id = parseInt(req.params.id);
  const { reihenfolge } = req.body;

  if (req.user.role !== 'dozent') {
    return res.status(403).json({ error: 'Nur Dozenten dürfen sortieren' });
  }

  try {
    const updated = await prisma.lerninhalt.update({
      where: { id },
      data: { reihenfolge }
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Fehler beim Aktualisieren der Reihenfolge' });
  }
});

//Einzelner Inhalt Abrufen nach ID
app.get('/api/lerninhalte/:id', authMiddleware, async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const lerninhalt = await prisma.lerninhalt.findUnique({
      where: { id }
    });
    res.json(lerninhalt);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Fehler beim Abrufen des Lerninhalts' });
  }
});

//Einzelnen Inhalt aktualisieren nach ID
app.patch('/api/lerninhalte/:id', authMiddleware, async (req, res) => {
  const id = parseInt(req.params.id);
  const { titel, typ, inhalt } = req.body;

  try {
    const updated = await prisma.lerninhalt.update({
      where: { id },
      data: { titel, typ, inhalt }
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Fehler beim Aktualisieren des Inhalts' });
  }
});

//neuen Versuch starten
app.post('/api/versuche', authMiddleware, async (req, res) => {
  const lerninhaltId = parseInt(req.body.lerninhaltId);
  const userId = req.user.id;

  if (isNaN(lerninhaltId)) {
    return res.status(400).json({ error: 'Ungültige Lerninhalt-ID' });
  }

  try {
    //  Prüfe, ob ein unvollendeter Versuch existiert
    const bestehend = await prisma.versuch.findFirst({
      where: {
        userId,
        lerninhaltId,
        abgeschlossen: false
      },
      orderBy: { createdAt: 'desc' }
    });

    if (bestehend) {
      return res.json(bestehend); // ➤ weiterleiten zum bestehenden Versuch
    }

    // Inhalt laden & neuen Versuch erstellen
    const lerninhalt = await prisma.lerninhalt.findUnique({
      where: { id: lerninhaltId }
    });

    const blocks = lerninhalt?.inhalt
      ? typeof lerninhalt.inhalt === 'string'
        ? JSON.parse(lerninhalt.inhalt)
        : lerninhalt.inhalt
      : [];

    const neuerVersuch = await prisma.versuch.create({
      data: {
        userId,
        lerninhaltId,
        blocks,
        abgeschlossen: false
      }
    });

    res.json(neuerVersuch);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Fehler beim Starten eines neuen Versuchs' });
  }
});

// Fortschritt speichern oder abschließen
app.patch('/api/versuche/:id', authMiddleware, async (req, res) => {
  const id = parseInt(req.params.id);
  const { blocks, abgeschlossen } = req.body;

  if (isNaN(id)) return res.status(400).json({ error: 'Ungültige ID' });

  try {
    const versuch = await prisma.versuch.findUnique({
      where: { id }
    });

    const updated = await prisma.versuch.update({
      where: { id },
      data: {
        ...(blocks ? { blocks } : {}),
        ...(typeof abgeschlossen === 'boolean' ? { abgeschlossen } : {})
      }
    });

    // Punkteberechnung (nur wenn abgeschlossen)
    if (abgeschlossen && Array.isArray(blocks)) {
      const korrekte = blocks.filter(b => {
        if (b.solution !== undefined) {
          return b.userAnswer === b.solution;
        } else if (b.correctAnswers) {
          return Array.isArray(b.userAnswers)
            && JSON.stringify(b.userAnswers.sort()) === JSON.stringify(b.correctAnswers.sort());
        } else if (b.type === 'fillInTheBlank') {
          if (!Array.isArray(b.userAnswers) || !Array.isArray(b.blanks)) return false;
          return b.userAnswers.every((ans, i) =>
            ans.trim().toLowerCase() === b.blanks[i].trim().toLowerCase()
          );
        }
        return false;
      });

      const punkteDazu = korrekte.length * 10;

      // User aktualisieren: Punkte addieren & Level berechnen
      const user = await prisma.user.findUnique({ where: { id: req.user.id } });
      const neuePunkte = user.punkte + punkteDazu;
      const neuesLevel = berechneLevel(neuePunkte);

      await prisma.user.update({
        where: { id: req.user.id },
        data: {
          punkte: neuePunkte,
          level: neuesLevel
        }
      });
      await checkQuestCompletion(req.user.id, "versuche");
    }

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Fehler beim Aktualisieren des Versuchs' });
  }
});


//alle Versuche für einen Lerninhalt (aktueller + alte)
app.get('/api/lerninhalte/:id/versuche', authMiddleware, async (req, res) => {
  const lerninhaltId = parseInt(req.params.id);
  const userId = req.user.id;

  try {
    const versuche = await prisma.versuch.findMany({
      where: {
        lerninhaltId,
        userId
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(versuche);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Fehler beim Abrufen der Versuche' });
  }
});

app.get('/api/versuche/:id', authMiddleware, async (req, res) => {
  const id = parseInt(req.params.id);
  const versuch = await prisma.versuch.findUnique({
    where: { id }
  });
  res.json(versuch);
});

//Nur Flasche Antorten Lernen
app.post('/api/versuche/only-wrong', authMiddleware, async (req, res) => {
  const lerninhaltId = parseInt(req.body.lerninhaltId);
  const userId = req.user.id;

  if (isNaN(lerninhaltId)) {
    return res.status(400).json({ error: 'Ungültige Lerninhalt-ID' });
  }

  try {
    // Letzten abgeschlossenen Versuch holen
    const letzter = await prisma.versuch.findFirst({
      where: {
        userId,
        lerninhaltId,
        abgeschlossen: true
      },
      orderBy: { updatedAt: 'desc' }
    });

    if (!letzter) {
      return res.status(404).json({ error: 'Kein abgeschlossener Versuch gefunden.' });
    }

    const blocks = Array.isArray(letzter.blocks) ? letzter.blocks : JSON.parse(letzter.blocks);

    const falschBeantwortete = blocks.filter(b => {
      if (!b.submitted) return false;

      if (b.solution !== undefined) {
        return b.userAnswer !== b.solution;
      }

      if (b.correctAnswers) {
        return JSON.stringify(b.userAnswers?.sort()) !== JSON.stringify(b.correctAnswers.sort());
      }

      if (b.type === 'fillInTheBlank') {
        return !b.userAnswers?.every((ans, i) =>
          ans?.trim()?.toLowerCase() === b.blanks[i]?.trim()?.toLowerCase()
        );
      }

      return false;
    });

    if (falschBeantwortete.length === 0) {
      return res.status(400).json({ error: 'Alle Aufgaben wurden richtig beantwortet!' });
    }

    const cleanBlocks = falschBeantwortete.map(b => ({
      ...b,
      userAnswer: undefined,
      userAnswers: undefined,
      submitted: false
    }));

    const neuerVersuch = await prisma.versuch.create({
      data: {
        userId,
        lerninhaltId,
        blocks: cleanBlocks,
        abgeschlossen: false,
        wiederholung: true
      }
    });

    res.json(neuerVersuch);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Fehler beim Erstellen des Wiederholungsversuchs' });
  }
});

app.get('/api/badges/overview', authMiddleware, async (req, res) => {
  const alleBadges = await prisma.badge.findMany();
  const userBadges = await prisma.userBadge.findMany({
    where: { userId: req.user.id }
  });

  const erhalteneIds = userBadges.map(b => b.badgeId);

  const mitStatus = alleBadges.map(b => ({
    ...b,
    erhalten: erhalteneIds.includes(b.id)
  }));

  res.json(mitStatus);
});

//Daily Quest 
// 📌 Tägliche Quests abrufen oder anlegen
app.get('/api/quests/today', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const heute = new Date().toISOString().split("T")[0];

  const heuteQuests = await prisma.userQuest.findMany({
    where: {
      userId,
      quest: {
        createdAt: {
          gte: new Date(heute + "T00:00:00.000Z"),
          lte: new Date(heute + "T23:59:59.999Z"),
        }
      }
    },
    include: { quest: true }
  });

  if (heuteQuests.length === 0) {
    for (const q of DAILY_QUESTS) {
      const quest = await prisma.quest.create({ data: { ...q } });
      await prisma.userQuest.create({ data: { userId, questId: quest.id } });
    }

    // Nach Erstellung nochmal laden
    const neueQuests = await prisma.userQuest.findMany({
      where: {
        userId,
        quest: {
          createdAt: {
            gte: new Date(heute + "T00:00:00.000Z"),
            lte: new Date(heute + "T23:59:59.999Z"),
          }
        }
      },
      include: { quest: true }
    });

    return res.json(neueQuests);
  }

  res.json(heuteQuests);
});