# AI Worklog

## 2026-04-25 21:40 – Initiales Projekt-Setup

### Ziel
Die Grundstruktur für die Familien-Spiele-App "FamPlay" erstellen und die Dokumentations-Pflichtdateien anlegen.

### Erstellt
- Vite/React Projektstruktur
- `README.md`
- `CHANGELOG.md`
- `AI_WORKLOG.md`
- `TODO.md`

### Geändert
- -

### Gelöscht
- -

### Warum
Damit die Entwicklung beginnen kann und die vom Benutzer gewünschten Regeln zur Dokumentation von Anfang an eingehalten werden.

### Testen
Projekt mit `npm run dev` im Browser aufrufen.

### Offene Punkte
- Startmenü bauen.
- CSS/Styling für das Design-System ("Modern Playful") anlegen.

## 2026-04-25 21:42 – UI-Design und Startmenü

### Ziel
Das grundlegende "Modern Playful"-Design implementieren und ein Startmenü mit Platzhaltern für geplante Spiele bauen.

### Erstellt
- Globale CSS-Variablen für Farben, Fonts und Schatten (`src/index.css`)
- Layout-Klassen für Startmenü und Spiele-Kacheln (`src/App.css`)

### Geändert
- `index.html`: Google Fonts "Fredoka" und "Nunito" hinzugefügt. Titel auf "FamPlay" geändert.
- `src/App.jsx`: Startmenü-Mockup programmiert (Header mit Profil-Widget, Memory-Kachel, Platzhalter für "Zeichnen & Raten" und "Geräusche-Spiel").

### Gelöscht
- Standard-Vite-Inhalte in `src/App.jsx` und `src/index.css`.

### Warum
Damit die App sofort den gewünschten freundlichen und einladenden Look hat, bevor wir komplexere Spiellogik einbauen.

### Testen
Projekt mit `npm run dev` im Browser aufrufen. Es sollte ein ansprechendes Startmenü erscheinen.

### Offene Punkte
- Konten-Auswahl-Ansicht (Mockup) bauen.
- Multiplayer-Logik.
- Memory-Spiel-Logik.

## 2026-04-26 00:07 – Spiellogik und Multiplayer-Mockup

### Ziel
Die komplette Benutzeroberfläche und den Spielablauf fertigstellen. Dies beinhaltet Profilauswahl, Lobby für Symbol-Codes und das eigentliche Memory-Spiel mit Mock-Multiplayer über LocalStorage.

### Erstellt
- `src/components/ProfileSelect.jsx`: Mockup zur Auswahl der Familienmitglieder.
- `src/components/Home.jsx`: Startmenü (aus App.jsx ausgelagert).
- `src/components/Lobby.jsx`: Multiplayer-Raum-Erstellung mit Symbol-Codes (🍎🐱🚗⭐).
- `src/components/MemoryGame.jsx`: Spielfeld mit 3D-Karten-Flip, Zug-Erkennung und Sieg-Bildschirm.
- `src/lib/mockMultiplayer.js`: Ein System, das `localStorage` nutzt, um Spieldaten über zwei offene Browser-Fenster hinweg zu synchronisieren.

### Geändert
- `src/App.jsx`: Umgebaut zu einem State-basierten Router, der zwischen den Ansichten wechselt.

### Gelöscht
- -

### Warum
Um eine vollständig testbare und erlebbare Version der App (inklusive "Multiplayer"-Gefühl) zu haben, bevor das echte Backend (Supabase) angebunden wird.

### Testen
1. Projekt mit `npm run dev` starten.
2. `http://localhost:5173` im Browser öffnen.
3. Profil (z.B. Papa) auswählen, auf Memory klicken, Spiel erstellen.
4. Einen **zweiten Browser-Tab** öffnen, `http://localhost:5173` aufrufen.
5. Ein anderes Profil (z.B. Oma) wählen, Spiel beitreten, die 4 Symbole eingeben.
6. Memory gemeinsam in zwei Tabs spielen!

### Offene Punkte
- (Für später) Echtes Supabase/Firebase Backend einbauen.

## 2026-04-26 00:15 – Echte Supabase Multiplayer Logik eingebaut

### Ziel
Die App soll direkt über das echte Internet auf verschiedenen Geräten spielbar sein. Die lokale Testlogik wurde durch echte Echtzeit-Kanäle (Supabase Realtime Broadcast) ersetzt.

### Erstellt
- `.env.example`: Zeigt, welche Schlüssel für Supabase gebraucht werden.
- `src/lib/supabaseClient.js`: Baut die Verbindung zum Supabase-Server auf.
- `src/lib/useMultiplayer.js`: Ein neuer React-Hook, der das Erstellen von und Beitreten zu Räumen ("Channels") regelt. Wenn ein Spieler eine Karte umdreht, wird dies über den Supabase-Channel gesendet.

### Geändert
- `src/App.jsx`, `src/components/Lobby.jsx` und `src/components/MemoryGame.jsx`: Alle Komponenten wurden von der alten `mockMultiplayer`-Logik auf die neuen Supabase-Echtzeit-Funktionen umgestellt.

### Gelöscht
- -

### Warum
Damit sofort nach Eingabe der echten Schlüsselgeräte auf verschiedenen Geräten und Netzwerken (WLAN, LTE) miteinander gespielt werden kann.

### Testen
Warten auf Eingabe der Supabase-Schlüssel in `.env.local`.

### Offene Punkte
- Schlüssel in die App eintragen.

## 2026-04-26 19:40 – Neues Spiel: "Mal & Rate!" hinzugefügt

### Ziel
Das von dem Nutzer eingereichte Konzept "Mal & Rate" (Multiplayer-Zeichenspiel) in einer ersten Version (MVP) direkt mit in die App integrieren.

### Erstellt
- `src/lib/words.js`: Eine Datenbank mit leichten und schweren Begriffen für das Spiel.
- `src/components/DrawingGame.jsx`: Die neue Spieloberfläche. Beinhaltet ein HTML5 Canvas für den Zeichner und einen Chat für den Rater.

### Geändert
- `src/components/Home.jsx`: "Mal & Rate" aktiviert und Klick-Event hinzugefügt.
- `src/App.jsx`: Routing-Logik angepasst, sodass nach der Lobby das korrekte Spiel geladen wird.
- `src/lib/useMultiplayer.js`: `channel` im Return-Wert freigegeben, damit das Zeichenspiel direkt High-Speed-Events (Maus-Position) über Supabase senden kann.

### Gelöscht
- -

### Warum
Der Nutzer wollte, dass das Spielkonzept direkt mit umgesetzt wird, während er die Supabase-Infrastruktur aufsetzt.

### Testen
Warten auf Supabase-Schlüssel, um den Multiplayer online zu testen.

### Offene Punkte
- Erweiterte Power-Ups für Mal & Rate (wie Timer-Freeze, Regenbogenstift) können später eingebaut werden.

## 2026-05-03 01:55 – Daily Login Bonus & Glücksrad implementiert

### Ziel
Die Langzeitmotivation der Spieler durch tägliche Belohnungen (Sterne, Avatare) erhöhen.

### Erstellt
- `src/components/SpinWheel.jsx`: Ein animiertes Glücksrad mit CSS-Rotation, das zufällig auf verschiedenen Gewinnen stehen bleibt (z.B. 100 Sterne, neuer Avatar).

### Geändert
- `src/App.jsx`: State-Management für das Glücksrad eingebaut. Zudem prüft die App nun beim Auswählen eines Profils, ob der `lastLoginDate` von heute ist. Wenn nicht, gibt es ein Pop-up mit 5 Sternen "Willkommensbonus" und das Datum wird auf heute gesetzt.
- `src/components/Home.jsx`: Ein neuer, blinkender "Glücksrad"-Button wurde neben dem Profil eingefügt. Er hört auf zu blinken, wenn das Rad für den heutigen Tag (`lastSpinDate`) bereits gedreht wurde.
- `src/components/ProfileSelect.jsx`: Die Mock-Profile um `lastLoginDate` und `lastSpinDate` erweitert.

### Gelöscht
- -

### Warum
Um eine Motivation zum täglichen Spielen zu schaffen, bevor die Shop-Funktionalität eingebaut wird.

### Testen
1. Projekt mit `npm run dev` starten.
2. Beim ersten Klick auf ein Profil erscheint der "Willkommen zurück" Bonus (+5 Sterne).
3. Im Startmenü pulsiert der Glücksrad-Button. Anklicken, Rad drehen, Gewinn abkassieren.
4. Danach ist der Button ausgegraut.

### Offene Punkte
- Inventarsystem ausbauen, damit gewonnene Avatare auch tatsächlich in der Profilauswahl dauerhaft gewechselt werden können.

## 2026-05-03 02:11 – Migration auf Supabase DB, Shop & Level-System

### Ziel
Die lokalen Profile ablösen und eine echte Persistenz sowie einen In-Game-Shop für die Langzeitmotivation implementieren.

### Erstellt
- `src/components/Shop.jsx`: Eine Benutzeroberfläche, in der gesammelte Sterne gegen neue Avatare (Drache, Roboter, Geist etc.) eingetauscht werden können. Inklusive Garderobe zum Wechseln des aktiven Avatars.

### Geändert
- `src/lib/supabaseClient.js`: Neue Funktionen `getProfiles`, `createProfile` und `updateProfile` eingebaut.
- `src/components/ProfileSelect.jsx`: Lädt nun die Profile live aus der Supabase-Datenbank. Ein neues UI zum Erstellen eines Profils (Name, Rolle, Start-Avatar) wurde ergänzt.
- `src/App.jsx`: State-Management sendet nun alle Veränderungen (Sterne, Datum, Avatar) per `updateProfile` an die Datenbank. Level wird automatisch anhand der Sterne berechnet (`Level = Sterne / 100 + 1`).
- `src/components/Home.jsx`: "Shop" Button hinzugefügt.

### Gelöscht
- Lokale `PROFILES` Mock-Variable aus `ProfileSelect.jsx`.

### Warum
Damit die gesammelten Sterne und Login-Tage nicht bei einem Seitenwechsel verloren gehen. Der Shop dient als Motivation, weiterzuspielen.

### Testen
1. Supabase SQL-Befehle ausführen, um Tabelle `profiles` anzulegen.
2. In der App ein neues Profil erstellen.
3. Im Shop einen Avatar kaufen und ausrüsten.
4. Prüfen, ob das Level nach 100 Sternen auf 2 ansteigt.

### Offene Punkte
- Quiz-Fragen in Ludo integrieren (Schmeißen erfordert Beantwortung einer Frage).
- Freundesliste.

## 2026-05-03 04:22 – Eigenes 3D-Zimmer & Möbel-Shop

### Ziel
Verwendung der hart verdienten Sterne für Langzeitmotivation durch Housing (Raum-Einrichtung).

### Erstellt
- `src/components/MyRoom.jsx`: Eine 3D React-Three-Fiber Szene. Stellt Wände, Boden und Möbel dar. Bietet UI zum Einfügen, Bewegen (⬅️➡️⬆️⬇️), Drehen und Speichern der Möbel.

### Geändert
- `src/components/Shop.jsx`: Hat nun zwei Tabs (Avatare & Möbel). Fünf neue Möbelstücke (Bett, Sofa, Pflanze, Schreibtisch, Teddy) wurden hinzugefügt.
- `src/lib/supabaseClient.js`: Neue Profile bekommen ein leeres `roomLayout: []`.
- `App.jsx` & `Home.jsx`: Neues Routing für "Mein Zimmer" (`view === 'room'`).
- `Leaderboard.jsx`: Bei jedem Spieler gibt es nun einen "🏠 Besuchen" Button, der das `MyRoom` als Besucher öffnet (read-only).

### Warum
Es gibt der Wirtschaft im Spiel (Shop, Glücksrad) einen massiven Boost. Sterne sind nun wertvoll. Die Möglichkeit, die Zimmer der anderen zu besuchen, fördert den sozialen Austausch der Familie.

## 2026-05-03 04:15 – Freunde, Online-Status & Erfolge

### Ziel
Die App soll sozialer werden, indem man sieht, wer online ist, sich gegenseitig einladen kann und für Aktivitäten mit Erfolgen/Abzeichen belohnt wird.

### Erstellt
- `src/lib/usePresence.js`: Hook für Supabase Realtime Presence, der trackt wer online ist und Einladungen (game_invite) sendet/empfängt.
- `src/components/FriendList.jsx`: UI in der Lobby, um online Familie zu sehen und direkt einzuladen.
- `src/lib/achievements.js`: Logik zum Prüfen und Freischalten von 4 Basis-Erfolgen (first_win, shopping_queen, lucky_spin, board_master).

### Geändert
- `App.jsx`: Globaler Listener für Einladungen hinzugefügt (`window.confirm`). Beim Annehmen wird direkt die Lobby gestartet.
- `Lobby.jsx`: Rendert nun die FriendList, wenn der Raum erstellt wurde.
- `Leaderboard.jsx`: Zeigt nun unter dem Namen die freigeschalteten Abzeichen an.
- `MemoryGame`, `LudoGame`, `Shop`, `SpinWheel`: Rufen nun die Achievement-Prüfung auf, wenn bestimmte Aktionen passieren.

### Warum
Es macht die Plattform viel interaktiver, wenn man nicht mehr Codes abschreiben muss, sondern direkt auf "Einladen" klickt. Die Erfolge bringen zudem langfristige Motivation, alle Features (Shop, Glücksrad, Spiele) auszuprobieren.

## 2026-05-03 03:45 – Mensch ärgere dich nicht (3D Engine)

### Ziel
Ein Brettspiel-Klassiker als drittes großes Minispiel hinzufügen, diesmal komplett in echter 3D-Grafik.

### Erstellt
- `src/lib/ludoLogic.js`: Die komplette Spiellogik (Wegfindung auf dem Brett, Startpunkte der Farben, Basis-Felder und Zielfelder).
- `src/components/LudoGame.jsx`: Ein echtes 3D-Spielfeld mittels `@react-three/fiber`. Das Spielfeld hat Beleuchtung, Schatten und eine interaktive Kamera.

### Geändert
- `npm install three @react-three/fiber @react-three/drei` ausgeführt.
- `useMultiplayer.js`: Logik für Raum-Erstellung so erweitert, dass je nach Spieltyp (`gameType`) entweder Memory-Karten oder Ludo-Status generiert werden.
- `Home.jsx` & `App.jsx`: Neues Routing für Ludo eingefügt.

### Warum
Ein Brettspiel ist der Kern von "FamPlay" und die 3D-Grafik setzt ein massives Highlight für die App. Es legt den Grundstein für weitere interaktive Mini-Elemente (z.B. Quizfragen auf bestimmten Feldern).

## 2026-05-03 03:33 – Hall of Fame, Konfetti & Prozedurale Sounds

### Ziel
Die App mit einem globalen Ranking aufwerten und durch Feinschliff (Konfetti, Sounds) ein Premium-Spielgefühl erzeugen.

### Erstellt
- `src/lib/sounds.js`: Ein Audio-Modul, das die `Web Audio API` des Browsers nutzt, um prozedurale Sounds (Chime, Coin, Klick, Tick) zu erzeugen, ohne externe MP3-Dateien laden zu müssen.
- `src/components/Leaderboard.jsx`: Eine globale Bestenliste, die alle Supabase-Profile lädt, nach Level und Sternen sortiert und die Top 3 mit Medaillen auszeichnet.

### Geändert
- Paket `canvas-confetti` via `npm install` hinzugefügt.
- `src/App.jsx`: Neues Routing für `leaderboard`. Konfetti beim Daily Login.
- `src/components/Home.jsx`: Neuer goldener Button für die Bestenliste.
- `MemoryGame.jsx` & `DrawingGame.jsx`: `useEffect` triggert Sieges-Sound und Konfetti-Regen beim Erreichen des Game-Over States.
- `SpinWheel.jsx`: Ticking-Sound während der Drehung, Sieges-Sound und Konfetti bei Gewinn.
- `Shop.jsx`: "Coin"-Sound und Konfetti beim Kauf eines Avatars.

### Warum
Die Leaderboards motivieren zum Weiterspielen, da man sich mit der Familie messen kann. Sounds und optisches Feedback (Konfetti) bei Belohnungen (Glücksrad, Shop) lösen Dopamin aus und machen das Erlebnis wertiger.

## 2026-05-03 02:56 – Kleinkind-Modus & Power-Ups

### Ziel
Die Frustration bei jüngeren Kindern in Memory senken und Mal & Rate durch witzige/nützliche Features erweitern.

### Erstellt
- Regenbogen-Stift Logik für `DrawingGame.jsx` (HSL Farbwechsel während des Zeichnens).
- Hinweis-System für `DrawingGame.jsx` (deckt einzelne zufällige Buchstaben auf).

### Geändert
- `src/components/Lobby.jsx`: Checkbox für "Kleinkind-Modus" eingefügt, wenn man einen Raum erstellt.
- `src/lib/useMultiplayer.js`: `createRoom` empfängt nun ein `settings` Objekt und speichert es ab.
- `src/components/MemoryGame.jsx`: Falls der Kleinkind-Modus an ist, bleibt die zuerst aufgedeckte Karte bei einem Fehlversuch einfach liegen, anstatt sich zurückzudrehen.
- `src/components/DrawingGame.jsx`: UI um Regenbogen-Stift und "Tipp"-Button erweitert. Die Sternkosten (5 Sterne ab dem 2. Tipp) sind an das Profil und die Datenbank angebunden.
- `src/App.jsx`: `onUpdateProfile` auch in die DrawingGame Komponente durchgereicht, damit Sterne für Tipps live abgezogen werden können.

### Warum
Beide Spiele bieten nun mehr Varianz und Motivation. Der Kleinkind-Modus macht Memory für 4-Jährige zugänglich, die sonst schnell frustriert aufgeben.

### Testen
- Einen Raum mit Checkbox "Kleinkind-Modus" erstellen. Falsches Paar in Memory aufdecken -> Erste Karte muss liegen bleiben.
- Mal & Rate spielen -> Rater klickt auf Tipp (1x gratis, dann -5 Sterne in DB), Zeichner nutzt Regenbogen-Stift.
# #   2 0 2 6 - 0 5 - 0 3      P h a s e   1 0 :   E 2 E   T e s t s   &   B u g f i x i n g 
 
 # # #   Z i e l 
 A u t o m a t i s i e r t e   T e s t s   e i n f � h r e n ,   u m   d i e   S t a b i l i t � t   d e r   A p p   z u   g e w � h r l e i s t e n   u n d   F e h l e r   i m   P r o f i l -   u n d   H o u s i n g - S y s t e m   z u   f i n d e n . 
 
 # # #   E r s t e l l t 
 -   t e s t s / a u t h . s p e c . j s ,   t e s t s / e c o n o m y . s p e c . j s ,   t e s t s / r o o m . s p e c . j s 
 -   p l a y w r i g h t . c o n f i g . j s 
 
 # # #   G e � n d e r t 
 -   A p p . j s x :   I n f i n i t e   L o o p   f i x   ( u s e C a l l b a c k )   u n d   N a v i g a t i o n   f � r   Z i m m e r   r e p a r i e r t . 
 -   s r c / l i b / s u p a b a s e C l i e n t . j s   &   M y R o o m . j s x :   S p a l t e n n a m e n   a n   K l e i n s c h r e i b u n g   d e r   D B   a n g e p a s s t   ( r o o m l a y o u t ) . 
 
 # # #   W a r u m 
 D i e   A p p   w u r d e   k o m p l e x e r .   T e s t s   h a b e n   s o f o r t   g e z e i g t ,   d a s s   d i e   D a t e n b a n k - S t r u k t u r   n i c h t   z u m   C o d e   p a s s t e   u n d   d i e   N a v i g a t i o n   z u m   Z i m m e r   d e f e k t   w a r . 
 
 # # #   T e s t e n 
 n p x   p l a y w r i g h t   t e s t   i m   T e r m i n a l   a u s f � h r e n .   A l l e   3   S u i t e n   m � s s e n   g r � n   s e i n . 
 
 # # #   O f f e n e   P u n k t e 
 -   Q u i z - F r a g e n   f � r   d a s   L u d o - S p i e l   ( P h a s e   1 1 ) .  
 