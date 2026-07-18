import { test, expect } from '@playwright/test';

test.describe('Use Case 2: Create a Process with a Form via API (API Automation)', () => {
  const apiBaseUrl = process.env.BASE_URL || 'https://community.cloud.automationanywhere.digital';
  const username = process.env.API_USERNAME || process.env.AA_USERNAME || '';
  const password = process.env.API_PASSWORD || process.env.AA_PASSWORD || '';

  let token: string = '';
  let formId: string = '';
  let processId: string = '';

  test.afterAll(async ({ request }) => {
    // Clean up created form and process files in Control Room repository
    if (token) {
      if (processId) {
        try {
          console.log(`Skipping automated process cleanup (ID: ${processId}) to keep it visible for verification.`);
          /*
          console.log(`Cleaning up created process (ID: ${processId}) via API...`);
          const deleteResponse = await request.post(`${apiBaseUrl}/v2/repository/files/delete`, {
            headers: { 'x-authorization': token, 'Accept': 'application/json' },
            data: { ids: [processId] }
          });
          console.log(`Process cleanup status: ${deleteResponse.status()}`);
          */
        } catch (err) {
          console.warn('Process cleanup failed:', (err as any).message);
        }
      }
      if (formId) {
        try {
          console.log(`Skipping automated form cleanup (ID: ${formId}) to keep it visible for verification.`);
          /*
          console.log(`Cleaning up created form (ID: ${formId}) via API...`);
          const deleteResponse = await request.post(`${apiBaseUrl}/v2/repository/files/delete`, {
            headers: { 'x-authorization': token, 'Accept': 'application/json' },
            data: { ids: [formId] }
          });
          console.log(`Form cleanup status: ${deleteResponse.status()}`);
          */
        } catch (err) {
          console.warn('Form cleanup failed:', (err as any).message);
        }
      }
    }
  });

  test('Should create form, process, and save dependencies successfully via API', async ({ request }) => {
    // Step 1: Authenticate and get token
    console.log('Authenticating with Control Room API...');
    const authResponse = await request.post(`${apiBaseUrl}/v2/authentication`, {
      data: { username, password }
    });
    expect(authResponse.status()).toBe(200);
    const authData = await authResponse.json();
    token = authData.token;
    expect(token).toBeDefined();
    console.log('Authentication successful.');

    const headers = {
      'x-authorization': token,
      'Accept': 'application/json'
    };

    // Step 2: Get private workspace folder ID
    console.log('Retrieving private workspace defaults...');
    const defaultsResponse = await request.get(`${apiBaseUrl}/v2/repository/workspace/defaults`, { headers });
    expect(defaultsResponse.status()).toBe(200);
    const defaultsData = await defaultsResponse.json();
    const parentFolderId = defaultsData.privateFolderId;
    expect(parentFolderId).toBeDefined();
    console.log(`Private workspace folder ID: ${parentFolderId}`);

    // Step 3: Create Form File metadata
    const formName = `UC2_API_Form_${Date.now()}`;
    console.log(`Creating Form File metadata: ${formName}...`);
    const createFormResponse = await request.post(`${apiBaseUrl}/v2/repository/files`, {
      headers,
      data: {
        name: formName,
        description: "Form created via API",
        parentFolderId: parentFolderId,
        contentType: "application/vnd.aa.form"
      }
    });
    if (createFormResponse.status() !== 200 && createFormResponse.status() !== 201) {
      console.error('Create Form File Error:', await createFormResponse.text());
    }
    expect([200, 201]).toContain(createFormResponse.status());
    const formData = await createFormResponse.json();
    formId = formData.id;
    expect(formId).toBeDefined();
    console.log(`Form created with ID: ${formId}`);

    // Save Form Content
    console.log('Uploading Form Content definition...');
    const formContent = {
      form: {
        properties: {
          title: "API Form Title",
          dimension: { height: 600, width: 600, displayHeight: 600 },
          font: { fontType: "System", fontSize: "MEDIUM" },
          closeOnEndMachine: false,
          minimizeOnEndMachine: false,
          hiddenElements: [],
          brandLogos: [],
          logoCount: "Zero"
        },
        position: { isFormPreviewCentered: false, startX: 650, startY: 10, formPlacement: "TOP_LEFT" },
        meta: { version: "2.1" },
        rules: [],
        documentElement: {},
        rows: [
          {
            columns: [
              {
                type: "TextBox",
                fieldType: "TextBox",
                id: "TextBox0",
                label: "TextBox Field",
                defaultValue: "",
                toolTip: "",
                hintText: "",
                mandatory: false,
                hidden: false,
                readOnly: false,
                width: 100,
                minLength: 1,
                maxLength: -1,
                masked: false,
                regex: "",
                regexErrorMessage: "",
                validationType: "standard",
                elementError: false
              }
            ]
          },
          {
            columns: [
              {
                type: "TextArea",
                fieldType: "TextArea",
                id: "TextArea0",
                label: "TextArea Field",
                defaultValue: "",
                toolTip: "",
                hintText: "",
                mandatory: false,
                hidden: false,
                readOnly: false,
                width: 100,
                minLength: 1,
                maxLength: -1,
                validationType: "standard"
              }
            ]
          },
          {
            columns: [
              {
                type: "Number",
                fieldType: "Number",
                id: "Number0",
                label: "Number Field",
                defaultValue: "",
                toolTip: "",
                hintText: "",
                mandatory: false,
                hidden: false,
                readOnly: false,
                width: 100,
                min: null,
                max: null,
                decimalPlaces: 0
              }
            ]
          }
        ],
        styles: {}
      }
    };

    const saveFormContentResponse = await request.put(`${apiBaseUrl}/v2/repository/files/${formId}/content?hasErrors=false`, {
      headers: {
        ...headers,
        'Content-Type': 'application/vnd.aa.form'
      },
      data: JSON.stringify(formContent)
    });
    expect(saveFormContentResponse.status()).toBe(200);
    console.log('Form Content saved successfully.');

    // Save Form Dependencies (empty)
    console.log('Saving Form dependencies...');
    const saveFormDepsResponse = await request.put(`${apiBaseUrl}/v2/repository/files/${formId}/dependencies`, {
      headers,
      data: { childFileIds: [] }
    });
    expect(saveFormDepsResponse.status()).toBe(200);
    console.log('Form dependencies saved.');

    // Step 4: Create Process (workflow) File metadata
    const processName = `UC2_API_Process_${Date.now()}`;
    console.log(`Creating Process File metadata: ${processName}...`);
    const createProcessResponse = await request.post(`${apiBaseUrl}/v2/repository/files`, {
      headers,
      data: {
        name: processName,
        description: "Process created via API",
        parentFolderId: parentFolderId,
        contentType: "application/vnd.aa.workflow"
      }
    });
    if (createProcessResponse.status() !== 200 && createProcessResponse.status() !== 201) {
      console.error('Create Process File Error:', await createProcessResponse.text());
    }
    expect([200, 201]).toContain(createProcessResponse.status());
    const processData = await createProcessResponse.json();
    processId = processData.id;
    expect(processId).toBeDefined();
    console.log(`Process created with ID: ${processId}`);

    // Save Process Content
    console.log('Uploading Process Content definition...');
    const processContent = {
      nodes: [
        {
          commandName: "InitialStep",
          packageName: "HBCWorkflow",
          uid: "468cf930-dbcc-4051-a0c7-720bbe21d264",
          attributes: [
            { name: "caseTitle", value: { type: "STRING", string: "API Form Request" } },
            { name: "stepTitle", value: { type: "STRING", string: "Request Creation" } },
            { name: "initMethod", value: { string: "INIT_BY_FORM" } },
            {
              name: "formFile",
              value: {
                type: "FILE",
                string: `repository:///Automation%20Anywhere/Bots/${formName}`
              }
            },
            { name: "aaFileStorage", value: { type: "STRING", string: "aari" } },
            { name: "piiTag", value: { type: "STRING", string: "" } }
          ],
          children: [
            {
              children: [],
              attributes: [
                { name: "stepId", value: { string: "2a3ea191-0af1-4328-934d-ef1e0906ad58" } }
              ],
              commandName: "schedule",
              packageName: "HBCWorkflow",
              uid: "1e3fe54e-b7b9-4419-9933-cbbdf35022b6"
            }
          ],
          layout: { x: 140, y: 140, outgoingEdgeSelfHandle: "HANDLEBOTTOM" }
        },
        {
          commandName: "FormStep",
          packageName: "HBCWorkflow",
          uid: "2a3ea191-0af1-4328-934d-ef1e0906ad58",
          attributes: [
            { name: "stepAlias", value: { type: "STRING", string: "Form" } },
            { name: "stepTitle", value: { type: "STRING", string: "" } },
            { name: "hidden", value: { type: "BOOLEAN", boolean: "false" } },
            { name: "readOnly", value: { type: "BOOLEAN", boolean: "false" } },
            {
              name: "formButtons",
              value: {
                dictionary: [
                  { value: { string: "primary" }, key: "upload" }
                ],
                type: "DICTIONARY"
              }
            },
            { name: "showInRequested", value: { type: "BOOLEAN", boolean: false } },
            {
              name: "formFile",
              value: {
                type: "FILE",
                string: `repository:///Automation%20Anywhere/Bots/${formName}`
              }
            },
            {
              name: "stepInput",
              value: {
                type: "FORM",
                formFile: {
                  type: "FILE",
                  string: `repository:///Automation%20Anywhere/Bots/${formName}`
                },
                formInput: { type: "DICTIONARY", dictionary: [] }
              }
            },
            { name: "piiTag", value: { type: "STRING", string: "" } }
          ],
          children: [
            {
              commandName: "exit",
              packageName: "HBCWorkflow",
              uid: "f96edff6-98aa-4a41-b053-2a5560247956",
              attributes: [
                { name: "caseExit", value: { string: "SUCCESS" } }
              ],
              layout: { x: 140, y: 540, incomingEdgeSelfHandle: "HANDLETOP", incomingEdgeSourceHandle: "HANDLEBOTTOM" }
            }
          ],
          layout: { x: 140, y: 340, incomingEdgeSelfHandle: "HANDLETOP", incomingEdgeSourceHandle: "HANDLEBOTTOM", outgoingEdgeSelfHandle: "HANDLEBOTTOM" }
        }
      ],
      orphans: [],
      swimlanes: [],
      swimlaneStacking: "LEFT_TO_RIGHT",
      variables: [],
      isProcessV2: true
    };

    const saveProcessContentResponse = await request.put(`${apiBaseUrl}/v2/repository/files/${processId}/content?hasErrors=false`, {
      headers: {
        ...headers,
        'Content-Type': 'application/vnd.aa.workflow'
      },
      data: JSON.stringify(processContent)
    });
    expect(saveProcessContentResponse.status()).toBe(200);
    console.log('Process Content saved successfully.');

    // Step 5: Save Process Dependencies
    console.log('Saving Process dependencies referencing the Form...');
    const saveProcessDepsResponse = await request.put(`${apiBaseUrl}/v2/repository/files/${processId}/dependencies`, {
      headers,
      data: { childFileIds: [formId] }
    });
    expect(saveProcessDepsResponse.status()).toBe(200);
    console.log('Process dependencies saved.');

    console.log('Use Case 2 API Automation completed successfully!');
  });
});
