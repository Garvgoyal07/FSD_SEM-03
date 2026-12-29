'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

const filePath = path.join(__dirname, 'sample.txt');

async function runFileCrud() {
  const originalContent = 'This file was created by the file CRUD experiment.\n';
  const updatedContent = 'The file has been updated successfully.\n';

  await fs.writeFile(filePath, originalContent, 'utf8');
  console.log(`CREATE: ${filePath}`);

  const createdContent = await fs.readFile(filePath, 'utf8');
  console.log(`READ: ${createdContent.trim()}`);

  await fs.writeFile(filePath, updatedContent, 'utf8');
  console.log('UPDATE: replaced the file contents.');

  const updatedFileContent = await fs.readFile(filePath, 'utf8');
  console.log(`READ AFTER UPDATE: ${updatedFileContent.trim()}`);

  await fs.unlink(filePath);
  console.log('DELETE: removed sample.txt.');
}

runFileCrud().catch((error) => {
  console.error('File CRUD experiment failed:', error);
  process.exitCode = 1;
});
