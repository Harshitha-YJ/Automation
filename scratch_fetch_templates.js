const fs = require('fs');
const path = require('path');
const https = require('https');

// Extract the last token from captured_network.json
const capturedFile = fs.readFileSync(path.join(__dirname, 'captured_network.json'), 'utf8');
const data = JSON.parse(capturedFile);

// Find the last request that had x-authorization header
let token = '';
for (let i = data.length - 1; i >= 0; i--) {
  const reqHeaders = data[i].request.headers;
  if (reqHeaders && reqHeaders['x-authorization']) {
    token = reqHeaders['x-authorization'];
    break;
  }
}

if (!token) {
  console.error('No x-authorization token found in captured_network.json');
  process.exit(1);
}

console.log('Using captured token:', token.substring(0, 30) + '...');

function makeGetRequest(urlPath) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'community.cloud.automationanywhere.digital',
      port: 443,
      path: urlPath,
      method: 'GET',
      headers: {
        'x-authorization': token,
        'Accept': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(body));
        } else {
          reject(new Error(`Status: ${res.statusCode}, Body: ${body}`));
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function run() {
  try {
    console.log('Fetching Form 33019353 content...');
    const formContent = await makeGetRequest('/v2/repository/files/33019353/content');
    fs.writeFileSync(path.join(__dirname, 'scratch_form_template.json'), JSON.stringify(formContent, null, 2), 'utf8');
    console.log('Saved form template to scratch_form_template.json');

    console.log('Fetching Form 33019353 dependencies...');
    const formDeps = await makeGetRequest('/v2/repository/files/33019353/dependencies');
    fs.writeFileSync(path.join(__dirname, 'scratch_form_deps_template.json'), JSON.stringify(formDeps, null, 2), 'utf8');
    console.log('Saved form dependencies to scratch_form_deps_template.json');

    console.log('Fetching Process 33019406 content...');
    const processContent = await makeGetRequest('/v2/repository/files/33019406/content');
    fs.writeFileSync(path.join(__dirname, 'scratch_process_template.json'), JSON.stringify(processContent, null, 2), 'utf8');
    console.log('Saved process template to scratch_process_template.json');

    console.log('Fetching Process 33019406 dependencies...');
    const processDeps = await makeGetRequest('/v2/repository/files/33019406/dependencies');
    fs.writeFileSync(path.join(__dirname, 'scratch_process_deps_template.json'), JSON.stringify(processDeps, null, 2), 'utf8');
    console.log('Saved process dependencies to scratch_process_deps_template.json');

  } catch (error) {
    console.error('Error fetching templates:', error.message);
  }
}

run();
