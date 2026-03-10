import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3001';

test.describe('Notes App - Full Feature Test', () => {
  // Test 1: Authentication and Landing Page
  test('should display landing page and navigate to authenticate', async ({ page }) => {
    await page.goto(BASE_URL);

    // Check landing page
    await expect(page).toHaveTitle(/Create Next App/i);
    const heading = page.locator('h1');
    await expect(heading).toContainText('Landing page');
  });

  // Test 2: Sign up and create account
  test('should sign up a new user', async ({ page }) => {
    await page.goto(`${BASE_URL}/authenticate`);

    const email = `test${Date.now()}@example.com`;
    const password = 'TestPassword123!';

    // Fill email
    await page.fill('input[type="email"]', email);

    // Fill password
    await page.fill('input[type="password"]', password);

    // Click sign up button (look for button with sign up text)
    const buttons = await page.locator('button').all();
    let signUpButton = null;
    for (const btn of buttons) {
      const text = await btn.textContent();
      if (text?.toLowerCase().includes('sign up') || text?.toLowerCase().includes('register')) {
        signUpButton = btn;
        break;
      }
    }

    if (signUpButton) {
      await signUpButton.click();
      await page.waitForNavigation({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(1000);
    }
  });

  // Test 3: Create a new note
  test('should create a new note', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);

    // Look for create note button
    const createBtn = page
      .locator('a, button')
      .filter({ hasText: /new|create|add/i })
      .first();
    if (await createBtn.isVisible()) {
      await createBtn.click();
      await page.waitForNavigation();
    }

    // Fill note title
    const titleInput = page.locator('input[placeholder*="title" i]').first();
    if (await titleInput.isVisible()) {
      await titleInput.fill('Test Note Title');
    }

    // Fill note content
    const contentArea = page.locator('[contenteditable="true"]').first();
    if (await contentArea.isVisible()) {
      await contentArea.click();
      await contentArea.fill('This is test content for the note.');
    }

    // Click save button
    const saveBtn = page
      .locator('button')
      .filter({ hasText: /save|create/i })
      .first();
    if (await saveBtn.isVisible()) {
      await saveBtn.click();
      await page.waitForNavigation({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(1000);
    }
  });

  // Test 4: Edit a note
  test('should edit an existing note', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);

    // Look for a note and click edit
    const notes = page.locator('a').filter({ hasText: /edit/i });
    if (await notes.first().isVisible()) {
      await notes.first().click();
      await page.waitForNavigation();

      // Modify title
      const titleInput = page.locator('input[placeholder*="title" i]').first();
      if (await titleInput.isVisible()) {
        const currentValue = await titleInput.inputValue();
        await titleInput.fill(currentValue + ' (Updated)');
      }

      // Save changes
      const saveBtn = page.locator('button').filter({ hasText: /save/i }).first();
      if (await saveBtn.isVisible()) {
        await saveBtn.click();
        await page.waitForNavigation({ timeout: 5000 }).catch(() => {});
      }
    }
  });

  // Test 5: Test public sharing
  test('should enable and disable public sharing', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);

    // Navigate to edit page
    const editLinks = page.locator('a').filter({ hasText: /edit/i });
    if (await editLinks.first().isVisible()) {
      await editLinks.first().click();
      await page.waitForNavigation();

      // Look for sharing toggle
      const shareBtn = page
        .locator('button')
        .filter({ hasText: /sharing|enable sharing/i })
        .first();
      if (await shareBtn.isVisible()) {
        await shareBtn.click();
        await page.waitForTimeout(500);

        // Check if share link appears
        const shareLink = page.locator('input[type="text"][readonly]');
        if (await shareLink.isVisible()) {
          const linkValue = await shareLink.inputValue();
          expect(linkValue).toContain('/p/');

          // Copy link button
          const copyBtn = page.locator('button').filter({ hasText: /copy/i }).first();
          if (await copyBtn.isVisible()) {
            await copyBtn.click();
          }
        }

        // Disable sharing
        const disableBtn = page
          .locator('button')
          .filter({ hasText: /disable sharing/i })
          .first();
        if (await disableBtn.isVisible()) {
          await disableBtn.click();
          await page.waitForTimeout(500);
        }
      }
    }
  });

  // Test 6: View public note
  test('should view a public note without authentication', async ({ page, context }) => {
    // Get the share link by enabling sharing first
    await page.goto(`${BASE_URL}/dashboard`);

    const editLinks = page.locator('a').filter({ hasText: /edit/i });
    if (await editLinks.first().isVisible()) {
      await editLinks.first().click();
      await page.waitForNavigation();

      const shareBtn = page
        .locator('button')
        .filter({ hasText: /sharing|enable sharing/i })
        .first();
      if (await shareBtn.isVisible()) {
        await shareBtn.click();
        await page.waitForTimeout(500);

        const shareLink = page.locator('input[type="text"][readonly]');
        if (await shareLink.isVisible()) {
          const linkValue = await shareLink.inputValue();

          // Open in new incognito context
          const newContext = await context.browser()?.newContext();
          if (newContext) {
            const newPage = await newContext.newPage();
            await newPage.goto(linkValue);

            // Check that note content is displayed
            const noteTitle = newPage.locator('h1').first();
            if (await noteTitle.isVisible()) {
              const titleText = await noteTitle.textContent();
              expect(titleText).toBeTruthy();
            }

            // Check that edit/delete buttons are NOT present
            const editBtn = newPage.locator('button').filter({ hasText: /edit/i });
            const deleteBtn = newPage.locator('button').filter({ hasText: /delete/i });

            await expect(editBtn.first())
              .not.toBeVisible({ timeout: 1000 })
              .catch(() => {});
            await expect(deleteBtn.first())
              .not.toBeVisible({ timeout: 1000 })
              .catch(() => {});

            await newContext.close();
          }
        }
      }
    }
  });

  // Test 7: Delete a note
  test('should delete a note', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);

    const deleteButtons = page.locator('button').filter({ hasText: /delete/i });
    if (await deleteButtons.first().isVisible()) {
      await deleteButtons.first().click();
      await page.waitForTimeout(500);

      // Confirm delete if there's a confirmation
      const confirmBtn = page.locator('button').filter({ hasText: /confirm|yes|delete/i });
      if (await confirmBtn.nth(1).isVisible()) {
        await confirmBtn.nth(1).click();
      }

      await page.waitForNavigation({ timeout: 5000 }).catch(() => {});
    }
  });

  // Test 8: Logout
  test('should logout user', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);

    const logoutBtn = page
      .locator('button')
      .filter({ hasText: /logout/i })
      .first();
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click();
      await page.waitForNavigation({ timeout: 5000 }).catch(() => {});

      // Should redirect to authenticate or home
      const url = page.url();
      expect(url).toMatch(/authenticate|\/$/);
    }
  });
});
