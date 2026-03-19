const fs = require('fs').promises;
const path = require('path');
const logger = require('./logger');

async function saveToJSON(data, filename = 'results.json') {
  const filePath = path.join(__dirname, '../data', filename);
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
    logger.info(`Data successfully persisted to ${filePath}`);
  } catch (error) {
    logger.error(`Storage Error: ${error.message}`);
    throw error;
  }
}

module.exports = { saveToJSON };
