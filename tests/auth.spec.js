import { test, expect } from '@playwright/test';

test('create profile and login', async ({ page }) => {
  const testName = `User-${Date.now()}`;
  await page.goto('/');
  
  // Überprüfen, ob wir auf der Login/Profil-Seite sind
  await expect(page.getByText('Wer spielt gerade?')).toBeVisible();
  
  // Neues Profil anlegen Modal öffnen
  await page.getByText('+ Neues Profil').click();

  // Neues Profil anlegen
  await page.getByPlaceholder('Name (z.B. Leo)').fill(testName);
  await page.getByText('👨', { exact: true }).click(); // Rolle auswählen
  await page.getByText('Speichern').click();
  
  // Profil in der Liste anklicken
  await page.getByText(testName).click();
  
  // Warten, bis der Home-Screen lädt (FamPlay Header)
  await expect(page.getByText('FamPlay')).toBeVisible();
  
  // Prüfen, ob der erstellte Nutzer oben rechts angezeigt wird
  await expect(page.getByText(testName)).toBeVisible();
});
