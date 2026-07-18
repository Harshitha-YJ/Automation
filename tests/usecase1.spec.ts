import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { NavigationPage } from '../pages/NavigationPage';
import { FormBuilderPage } from '../pages/FormBuilderPage';
import * as path from 'path';
import * as fs from 'fs';

test.describe('Use Case 1: Form with Upload Flow (UI Automation)', () => {
  const testFilePath = path.resolve(__dirname, '../test_upload.txt');
  const formName = `UC1_Form_${Date.now()}`;

  let formId: string | null = null;

  test.beforeAll(() => {
    // Create a local test file for upload
    fs.writeFileSync(testFilePath, 'Playwright UI Automation Test File Upload Content.', 'utf8');
  });

  test.afterAll(async ({ request }) => {
    // Clean up local test file
    try {
      if (fs.existsSync(testFilePath)) {
        fs.unlinkSync(testFilePath);
      }
    } catch (e) {
      console.warn('Could not remove temp file:', (e as any).message);
    }

    // Clean up created form in A360 Control Room via API
    if (formId) {
      try {
        console.log(`Skipping automated form cleanup (ID: ${formId}) to keep it visible for verification.`);
        /*
        console.log(`Cleaning up created form (ID: ${formId}) via API...`);
        const authResponse = await request.post(`${process.env.BASE_URL || 'https://community.cloud.automationanywhere.digital'}/v2/authentication`, {
          data: {
            username: process.env.API_USERNAME || process.env.AA_USERNAME || '',
            password: process.env.API_PASSWORD || process.env.AA_PASSWORD || ''
          }
        });
        if (authResponse.status() === 200) {
          const authData = await authResponse.json();
          const token = authData.token;
          const deleteResponse = await request.post(`${process.env.BASE_URL || 'https://community.cloud.automationanywhere.digital'}/v2/repository/files/delete`, {
            headers: {
              'x-authorization': token,
              'Accept': 'application/json'
            },
            data: { ids: [formId] }
          });
          console.log(`Form cleanup status: ${deleteResponse.status()}`);
        }
        */
      } catch (cleanupErr) {
        console.warn('Control Room Form cleanup failed:', (cleanupErr as any).message);
      }
    }
  });

  test('Should build a form, configure elements, upload file, and save form successfully', async ({ page }) => {
    test.setTimeout(120 * 1000); // Allow 2 minutes for full execution on slow VM

    const loginPage = new LoginPage(page);
    const navigationPage = new NavigationPage(page);
    const formBuilderPage = new FormBuilderPage(page);

    // Step 1: Log in
    console.log('Logging in to the Control Room...');
    const username = process.env.AA_USERNAME || '';
    const password = process.env.AA_PASSWORD || '';
    await loginPage.login(username, password);

    // Step 2: Navigate to Automation
    console.log('Navigating to Automation section...');
    await navigationPage.navigateToAutomation();

    // Step 3-4: Create dropdown -> Form & Fill details
    console.log(`Initiating Form creation with name: ${formName}...`);
    await formBuilderPage.initiateFormCreation(formName);

    // Wait for the iframe Editor canvas to load
    console.log('Waiting for Form Designer iframe canvas to load...');
    const editorFrame = await formBuilderPage.getEditorFrame();
    
    // Wait for Text Box element to be visible in the palette
    const textBoxPaletteItem = editorFrame.locator('button[name="item-button"]', { hasText: 'Text Box' }).first();
    await textBoxPaletteItem.waitFor({ state: 'visible', timeout: 45000 });

    // Step 5: Drag and drop TextBox and Select File elements onto canvas
    console.log('Dragging TextBox to canvas...');
    await formBuilderPage.dragAndDropTextBox(editorFrame);
    
    // Wait for TextBox element container to be visible on canvas
    const canvasTextBox = editorFrame.locator('.formcanvas-col-container', { hasText: 'TextBox' }).first();
    await canvasTextBox.waitFor({ state: 'visible', timeout: 15000 });

    console.log('Dragging Select File to canvas...');
    await formBuilderPage.dragAndDropSelectFile(editorFrame);
    
    // Wait for Select File element container to be visible on canvas
    const canvasSelectFile = editorFrame.locator('.formcanvas-col-container', { hasText: 'Select a file' }).first();
    await canvasSelectFile.waitFor({ state: 'visible', timeout: 15000 });

    // Step 6: Click each element and verify UI interactions in the right properties panel
    console.log('Configuring TextBox on canvas and verifying right panel properties...');
    const canvasTextBoxText = 'UI Automated Default TextBox Value';
    await formBuilderPage.configureTextBox(editorFrame, canvasTextBoxText);
    
    // Verify properties panel element ID matches TextBox0
    const textBoxIdInput = editorFrame.locator('input[name="id"]').first();
    await expect(textBoxIdInput).toHaveValue('TextBox0');

    console.log('Clicking Select File on canvas and verifying right panel properties...');
    await formBuilderPage.verifySelectFileUI(editorFrame);
    
    // Verify properties panel element ID matches File0
    const selectFileIdInput = editorFrame.locator('input[name="id"]').first();
    await expect(selectFileIdInput).toHaveValue('File0');

    // Step 7: Enter text and upload a document onto the canvas Select File control
    console.log('Uploading document on canvas Select File component...');
    await formBuilderPage.uploadDocumentOnCanvas(editorFrame, testFilePath);

    // Assert Select File element layout is visible and displays the uploaded filename
    console.log('Asserting Select File element layout displays the filename...');
    await expect(canvasSelectFile).toBeVisible();
    await expect(canvasSelectFile).toContainText('test_upload.txt');

    // Step 8: Save form and verify backend response
    console.log('Saving form and intercepting backend content PUT response...');
    // Listen to content save API call
    const contentSaveResponsePromise = page.waitForResponse(response =>
      response.url().includes('/v2/repository/files/') && 
      response.url().includes('/content') && 
      response.request().method() === 'PUT',
      { timeout: 30000 }
    );

    await formBuilderPage.saveForm(editorFrame);

    const saveResponse = await contentSaveResponsePromise;
    console.log(`Backend Save Response Status: ${saveResponse.status()}`);
    expect(saveResponse.status()).toBe(200);

    // Extract formId from content save URL for cleanup
    const url = saveResponse.url();
    const match = url.match(/\/files\/(\d+)\/content/);
    if (match) {
      formId = match[1];
      console.log(`Intercepted formId: ${formId} for post-test cleanup.`);
    }

    console.log('Use Case 1 UI Automation completed successfully!');
  });
});
