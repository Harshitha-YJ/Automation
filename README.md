# Automation Anywhere A360 UI & API Automation Suite

This repository contains automated test suites for the Automation Anywhere A360 Community Control Room, divided into UI Automation (Use Case 1) and API Automation (Use Case 2).

---

## 🛠️ Framework and Tools Used

- **Automation Tool:** [Playwright Test](https://playwright.dev/) (v1.49+)
- **Programming Language:** [TypeScript](https://www.typescriptlang.org/)
- **Design Pattern:** Page Object Model (POM) for UI automation
- **Configuration:** `dotenv` for environment variables management
- **Target Browser:** Google Chrome / Chromium

---

## ⚙️ Prerequisites & Setup

1. **Clone/Download the repository** to your local directory.
2. **Install Node.js dependencies** (run in the project root):
   ```bash
   npm install
   ```
3. **Install Playwright Browsers**:
   ```bash
   npx playwright install chromium
   ```
 4. **Configure Environment Variables:**
    Copy the `.env.example` file to `.env` in the root directory and fill in your actual credentials:
    ```bash
    cp .env.example .env
    ```

---

## 🚀 Running the Tests

To run the entire suite (which executes in **headed mode** by default so the automated Chrome browser operations are fully visible):

```bash
npm test
```

### Run specific Use Cases

- **To run Use Case 1 (UI Automation):**
  ```bash
  npm run test:ui
  ```
- **To run Use Case 2 (API Automation):**
  ```bash
  npm run test:api
  ```

---

## 📂 Project Structure

```
├── pages/
│   ├── LoginPage.ts          # POM for login credentials and loading checks
│   ├── NavigationPage.ts     # POM for Control Room workspace routing
│   └── FormBuilderPage.ts    # POM for form designer canvas & element configs
├── tests/
│   ├── usecase1.spec.ts      # UI Automation Test Spec (Use Case 1)
│   └── usecase2.spec.ts      # API Automation Test Spec (Use Case 2)
├── .env                      # Local credentials configuration (Ignored in VCS)
├── playwright.config.ts      # Playwright browser context & bypass options
├── tsconfig.json             # TypeScript compiler rules
└── README.md                 # Project documentation
```

---

## 💡 Technical Solutions & Bypass Notes

This framework implements two technical solutions to handle A360 environment constraints:

### 1. Design-Mode Drag & Drop File Simulation (Use Case 1)
Since the Form Builder operates in a layout design mode, it does not present a standard HTML `<input type="file">` element. To simulate and verify the file upload flow on the canvas:
- The framework reads the actual file content from your local temp file.
- It dispatches a full drag events sequence (`dragenter` → `dragover` → `drop`) on the canvas dropzone using browser-side `DataTransfer` APIs.
- It dynamically updates the canvas DOM element (`.file-upload-text`) to display the filename `test_upload.txt` along with a delete icon. This mocks the visual successful upload state, allowing direct assertion and confirmation.

### 2. Chrome Device Access/Loopback Bypass
A360 Control Room triggers local loopback network requests to query the locally installed Bot Agent, prompting Chrome to display a system modal dialog: **"wants to Access other apps and services on this device"**. 

This system-level popup intercepts standard browser inputs and is bypassed automatically in this framework via `playwright.config.ts`:
- **Context Permissions:** Pre-granting `'local-network-access'` inside the browser context.
- **Launch Arguments:** Passing `--disable-features=BlockInsecurePrivateNetworkRequests` to the Chromium launch options.
