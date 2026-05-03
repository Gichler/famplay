# Changelog

Alle wichtigen Änderungen an diesem Projekt werden in dieser Datei dokumentiert.

## [Unreleased]

### Added
- **Mein 3D-Zimmer:** Richte dir dein eigenes virtuelles Puppenhaus ein! Du kannst Möbel im Shop kaufen, sie frei in deinem Zimmer platzieren und drehen.
- **Zimmer Besuchen:** Du kannst ab sofort über die Bestenliste die Zimmer deiner Familienmitglieder besuchen und bestaunen.
- **Online-Status & Freundesliste:** In der Lobby siehst du nun live (🟢/🔴), wer aus der Familie gerade die App geöffnet hat, und kannst sie direkt einladen!
- **Erfolge & Trophäen:** Es gibt jetzt 4 Abzeichen freizuschalten (z.B. für den ersten Sieg oder das Einkaufen im Shop).
- **Mensch ärgere dich nicht (3D):** Das dritte große Spiel ist da! Der Klassiker wurde als vollwertiges 3D-Brettspiel umgesetzt (inkl. Würfeln, Figuren bewegen, Schmeißen).
- **Hall of Fame:** Globale Bestenliste, die alle Familienmitglieder nach Level und Sternen sortiert anzeigt.
- **Konfetti & Sounds:** Premium-Spielgefühl durch prozedurale Soundeffekte (Web Audio API) und Konfetti-Regen bei Siegen, Shop-Käufen und dem täglichen Login.
- **Kleinkind-Modus für Memory:** Beim Erstellen eines Raumes kann dieser optionale Modus aktiviert werden. Er sorgt dafür, dass die erste Karte bei einem falschen Versuch immer aufgedeckt bleibt (frustfrei!).
- **Power-Ups für Mal & Rate:** Der Zeichner hat nun einen "Regenbogen-Stift" zur Verfügung. Der Rater kann sich über "Tipp" einzelne Buchstaben erkaufen (1. Tipp gratis, danach 5 Sterne).
- **Echte Datenbank:** Profile, Sterne und das Inventar werden nun dauerhaft in Supabase gespeichert. Profile können direkt in der App erstellt werden.
- **Shop-System:** Neuer In-Game-Shop, um verdiente Sterne für coole Avatare auszugeben. Inklusive Garderobe zum Ausrüsten.
- **Erweitertes Level-System:** Das Level berechnet sich nun dynamisch aus der Anzahl der Sterne (1 Level pro 100 Sterne).
- **Supabase Multiplayer:** Die App nutzt nun echte Supabase-Channels (`broadcast`), um Spieldaten über das Internet zu synchronisieren.
- **Neues Spiel "Mal & Rate!":** Interaktives Zeichen- und Ratespiel mit HTML5 Canvas und Live-Chat.
- **Glücksrad & Daily Login:** Spieler erhalten täglich 5 Sterne für das erste Einloggen und können das Glücksrad für Bonus-Sterne oder Avatare drehen.
- Initiale Projektstruktur mit Vite/React erstellt.
- Dokumentationsdateien (README, CHANGELOG, AI_WORKLOG, TODO) angelegt.

### Changed
- Profilauswahl lädt nun Daten asynchron von Supabase anstatt harter Mock-Daten.
