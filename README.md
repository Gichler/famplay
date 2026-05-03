# FamPlay

FamPlay ist eine familiengerechte Spielesammlung für Kinder (ab ca. 4 Jahren) und Erwachsene (Eltern, Oma, Opa).
Der Fokus liegt auf einer einfachen Bedienung, einem klaren, warmen Design und der Möglichkeit, gemeinsam auf verschiedenen Geräten spielen zu können.

## Aktuelle Funktionen
- **Cloud-Profile**: Echte Benutzerprofile, die samt Sternen, Level und Avataren sicher in einer Supabase-Datenbank gespeichert werden.
- **Startmenü**: Übersichtliche Spieleauswahl mit Memory, Mal & Rate und dem neuen Shop.
- **In-Game Shop**: Sammle Sterne und kaufe dir neue, coole Avatare.
- **Glücksrad & Daily Login:** Tägliche Belohnungen zur Langzeitmotivation.
- **Multiplayer (Supabase)**: Einfaches Spielen über das Internet mit Symbol-Raum-Codes.
- **Memory**: Das erste voll spielbare Spiel. Optionaler "Kleinkind-Modus" macht es frustfrei.
- **Mal & Rate!**: Das zweite voll spielbare Spiel (mit Zeichenfläche, Chat und Power-Ups wie Regenbogenstift und Hinweis-Tipps).

## Starten & Testen
Um das Projekt lokal zu starten:
1. Terminal im Projektordner öffnen.
2. Umgebungsvariablen (`.env.local`) mit Supabase Schlüsseln anlegen (siehe `.env.example`).
3. `npm install` (falls noch nicht passiert) ausführen.
4. `npm run dev -- --host` ausführen.
5. Am PC den angezeigten Link (meist `http://localhost:5173`) im Browser öffnen. Am Handy die Netzwerk-IP (`http://192.168.x.x:5173`) aufrufen.

## Wichtige Konzepte
- **Benutzer:** "Erwachsene" Accounts (E-Mail/Passwort) und "virtuelle" Kinderprofile (ohne Passwort).
- **Symbol-Codes:** Anstelle von PINs werden Symbole zur Raum-Erstellung genutzt.
