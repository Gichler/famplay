export const WORDS = {
  einfach: [
    "Sonne", "Mond", "Baum", "Auto", "Haus", "Katze", "Hund", "Maus",
    "Fisch", "Vogel", "Blume", "Apfel", "Banane", "Buch", "Ball", "Herz",
    "Stern", "Regen", "Schnee", "Boot", "Flugzeug", "Zug", "Uhr", "Tisch",
    "Stuhl", "Bett", "Auge", "Nase", "Ohr", "Hand", "Fuß", "Messer",
    "Gabel", "Löffel", "Teller", "Tasse", "Glas", "Schuh", "Hose", "Hut"
  ],
  schwer: [
    "Eiffelturm", "Astronaut", "Taschenrechner", "Mikroskop", "Zahnbürste",
    "Staubsauger", "Hubschrauber", "Feuerwehr", "Polizei", "Krankenwagen",
    "Dinosaurier", "Ritterburg", "Piratenschiff", "Schatzkarte", "Teleskop",
    "Kühlschrank", "Waschmaschine", "Fernseher", "Computer", "Smartphone"
  ]
};

export const getRandomWord = (difficulty = 'einfach') => {
  const list = WORDS[difficulty] || WORDS.einfach;
  return list[Math.floor(Math.random() * list.length)];
};
