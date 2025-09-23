# 📘 Microlearning-Webapplikation

Diese Anwendung ist eine prototypische Webapplikation für Microlearning, die im Rahmen einer Bachelorarbeit entwickelt wurde.  
Sie ermöglicht es Dozierenden, Lernmodule zu erstellen und Lerninhalte bereitzustellen.  
Studierende können diese Module abrufen, bearbeiten und ihren Lernfortschritt verfolgen.  
Erste Gamification-Elemente (Badges, Punkte, Streaks) sind ebenfalls integriert, um die Motivation zu steigern.  

---

## 🚀 Installation & Start

Um die Anwendung nutzen zu können, wird lediglich `Docker Desktop` benötigt.  
Nachdem Docker installiert und gestartet ist, kann das Projekt entweder  
von GitHub geklont, von Google Drive heruntergeladen oder von einem Datenträger entpackt werden.  

Anschließend öffnet man ein Terminal oder eine Entwicklungsumgebung  
wie **Visual Studio Code**, wechselt in den Projektordner, in dem sich  
die Datei `docker-compose.yml` befindet, und startet die Installation  
mit folgendem Befehl:
```bash
docker compose up --build
```

Danach heißt es kurz warten, bis die Services vollständig hochgefahren sind.
Sobald im Terminal die Rückmeldung erscheint, dass die Container laufen, steht die Anwendung zur Verfügung.

---
# 🌐 Nutzung
Die Webapp ist nach dem Start über den Browser erreichbar:

- Frontend: http://localhost:3000

---

# 🛠️ Tipps
- Mit CTRL + C können die Container im Terminal gestoppt werden.

- Mit docker compose down werden die Container komplett entfernt.

---

# 📜 Lizenz

Dieses Projekt wurde im Rahmen einer Bachelorarbeit erstellt und ist nicht für den produktiven Einsatz vorgesehen.
