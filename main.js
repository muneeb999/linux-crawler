const { crawl } = require('./src/crawler');
const { saveToJSON } = require('./src/storage');
const logger = require('./src/logger');

async function bootstrap() {
    const TARGET = 'https://news.ycombinator.com';
    
    logger.info('--- System Job Started ---');
    
    try {
        const data = await crawl(TARGET);
        
        if (data && data.length > 0) {
            await saveToJSON(data);
            logger.info(`Job Finished. Processed ${data.length} items.`);
        } else {
            logger.warn('Crawl finished but no data was extracted.');
        }
        
    } catch (err) {
        logger.error('Critical System Failure during bootstrap.');
        process.exit(1); 
    }
}

bootstrap();