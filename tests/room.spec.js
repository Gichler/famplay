import { test, expect } from '@playwright/test';

test('open 3D room and ludo lobby', async ({ page }) => {
  const testName = `Room-${Date.now()}`;
  await page.goto('/');
  
  await page.getByText('Wer spielt gerade?').waitFor();
  await page.getByText('+ Neues Profil').click();
  await page.getByPlaceholder('Name (z.B. Leo)').fill(testName);
  await page.getByText('👨', { exact: true }).click();
  await page.getByText('Speichern').click();
  
  await page.getByText(testName).click();
  
  await expect(page.getByText('FamPlay')).toBeVisible();

  // Mein Zimmer öffnen
  await page.getByRole('button', { name: '🏠 Mein Zimmer' }).click();
  
  // Prüfen, ob das Zimmer lädt (wir suchen nach dem Text 'Zimmer' in einem Header/Panel)
  await page.getByText('Zimmer').first().waitFor();
  await expect(page.getByText('Zimmer').first()).toBeVisible();
  
  // Zurück zum Hauptmenü
  await page.getByText('Zurück').click();

  // Mensch ärgere dich nicht Lobby öffnen
  await page.getByText('🎲').click();
  
  // Warten auf die Raumauswahl
  await expect(page.getByText('Möchtest du ein Spiel aufmachen oder beitreten?')).toBeVisible();
  
  // Raum erstellen
  await page.getByRole('button', { name: 'Ein Spiel aufmachen' }).click();
  
  // Prüfen, ob ein Code generiert wurde und die Freundesliste sichtbar ist
  await expect(page.getByText('Dein Raum-Code lautet:')).toBeVisible();
  await expect(page.getByText('Familie')).toBeVisible();
});
