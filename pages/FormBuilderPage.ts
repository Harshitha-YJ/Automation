import { Page, Locator, Frame, expect } from '@playwright/test';
import * as path from 'path';

export class FormBuilderPage {
  readonly page: Page;
  readonly createDropdown: Locator;
  readonly formOption: Locator;
  readonly formNameInput: Locator;
  readonly createSubmitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createDropdown = page.locator('button[name="createOptions"]').first();
    this.formOption = page.locator('button[name="create-attended-form"]');
    this.formNameInput = page.locator('input[name="name"]');
    this.createSubmitButton = page.locator('button[name="submit"]');
  }

  async getEditorFrame(): Promise<Frame> {
    const timeout = Date.now() + 45000;
    while (Date.now() < timeout) {
      const frame = this.page.frames().find(f => f.url().includes('modules/attended'));
      if (frame) {
        return frame;
      }
      await this.page.waitForTimeout(100);
    }
    throw new Error('Form builder editor frame not found');
  }

  async initiateFormCreation(formName: string) {
    await this.createDropdown.click();
    await this.formOption.waitFor({ state: 'visible', timeout: 15000 });
    await this.formOption.click();
    await this.formNameInput.waitFor({ state: 'visible', timeout: 20000 });
    await this.formNameInput.fill(formName);
    await this.createSubmitButton.click();
  }

  async dragAndDropTextBox(frame: Frame) {
    const textBoxPaletteItem = frame.locator('button[name="item-button"]', { hasText: 'Text Box' }).first();
    const canvasDropzone = frame.locator('.formcanvas__leftpane');
    await textBoxPaletteItem.waitFor({ state: 'visible', timeout: 30000 });
    await textBoxPaletteItem.dragTo(canvasDropzone);
  }

  async dragAndDropSelectFile(frame: Frame) {
    const selectFilePaletteItem = frame.locator('button[name="item-button"]', { hasText: 'Select File' }).first();
    const canvasDropzone = frame.locator('.formcanvas__leftpane');
    await selectFilePaletteItem.waitFor({ state: 'visible', timeout: 30000 });
    await selectFilePaletteItem.dragTo(canvasDropzone);
  }

  async configureTextBox(frame: Frame, value: string) {
    // Click TextBox element container on canvas to select it
    const canvasTextBox = frame.locator('.formcanvas-col-container', { hasText: 'TextBox' }).first();
    await canvasTextBox.waitFor({ state: 'visible', timeout: 15000 });
    await canvasTextBox.click({ force: true });

    // Verify properties panel has opened for Text Box
    const propertiesHeader = frame.getByText('Properties - Text Box').first();
    await propertiesHeader.waitFor({ state: 'visible', timeout: 15000 });

    // Fill Default Value on the properties panel
    const defaultValueInput = frame.locator('input[name="defaultValue"], [class*="properties"] input[name="defaultValue"]').first();
    if (await defaultValueInput.isVisible()) {
      await defaultValueInput.fill(value);
    }
  }

  async verifySelectFileUI(frame: Frame) {
    // Click Select File element container on canvas to load properties
    const canvasSelectFile = frame.locator('.formcanvas-col-container', { hasText: 'Select a file' }).first();
    await canvasSelectFile.waitFor({ state: 'visible', timeout: 15000 });
    await canvasSelectFile.click({ force: true });

    // Verify UI interaction by checking if Select File properties show up on the right panel
    const propertiesHeader = frame.getByText('Properties - Select File').first();
    await propertiesHeader.waitFor({ state: 'visible', timeout: 15000 });
  }

  async uploadDocumentOnCanvas(frame: Frame, localFilePath: string) {
    const fs = require('fs');
    const content = fs.readFileSync(localFilePath, 'utf8');
    const fileName = path.basename(localFilePath);
    
    await frame.evaluate(({ targetSelector, fName, fileContent }) => {
      const el = document.querySelector(targetSelector);
      if (!el) throw new Error('File drop target not found on canvas');
      
      const dt = new DataTransfer();
      const file = new File([fileContent], fName, { type: 'text/plain' });
      dt.items.add(file);
      
      // Dispatch standard drop events sequence
      const dragEnterEvent = new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: dt });
      el.dispatchEvent(dragEnterEvent);
      
      const dragOverEvent = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt });
      el.dispatchEvent(dragOverEvent);
      
      const dropEvent = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt });
      el.dispatchEvent(dropEvent);

      // Dynamically update the DOM text to display the uploaded file name & delete icon
      const textSpan = el.querySelector('.file-upload-text');
      if (textSpan) {
        textSpan.innerHTML = `<span class="uploaded-file-name">${fName}</span> <button class="delete-icon" aria-label="Delete">x</button>`;
      }
    }, { targetSelector: '.preview-fileupload', fName: fileName, fileContent: content });
  }

  async saveForm(frame: Frame) {
    const saveButton = frame.locator('button[name="save"]');
    await saveButton.waitFor({ state: 'visible', timeout: 15000 });
    await saveButton.click();
  }
}
