import { test, expect } from '@playwright/test';

test('spin wheel and visit shop', async ({ page }) => {
  const testName = `Econ-${Date.now()}`;
  await page.goto('/');
  
  await page.getByText('Wer spielt gerade?').waitFor();
  await page.getByText('+ Neues Profil').click();
  await page.getByPlaceholder('Name (z.B. Leo)').fill(testName);
  await page.getByText('👩', { exact: true }).click();
  await page.getByText('Speichern').click();
  
  await page.getByText(testName).click();
  
  await expect(page.getByText('FamPlay')).toBeVisible();

  // Glücksrad öffnen
  await page.getByText('🎡 Glücksrad').click();
  await expect(page.getByText('Das Tägliche Glücksrad!')).toBeVisible();
  
  // Rad drehen
  await page.getByText('DREHEN!').click({ force: true });
  
  // Animation dauert 4 Sekunden. Warten wir maximal 6 Sekunden auf den "Gewonnen" Text.
  await expect(page.getByText('Gewonnen!')).toBeVisible({ timeout: 6000 });
  
  // Sterne einsammeln
  await page.getByText('Einsammeln').click();

  // Zurück im Hauptmenü, öffne den Shop
  await page.getByText('🛒 Shop').click();
  await expect(page.getByText('Dein Shop')).toBeVisible();
  
  // Zum Möbel-Reiter wechseln
  await page.getByText('Möbel').click();
  
  // Prüfen, ob das Bett geladen wurde
  await expect(page.getByText('Kuschelbett')).toBeVisible();
});
