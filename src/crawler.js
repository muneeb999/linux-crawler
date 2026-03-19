const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const logger = require('./logger');

async function crawl(url) {

    
    let browser;
    try {
        logger.info(`Initializing browser for ${url}`);
        
        // Inside src/crawler.js -> crawl function
        const findLocalChrome = () => {
            const root = path.resolve(process.cwd(), 'chrome');
            if (!fs.existsSync(root)) return null;
            const found = [];
            const walk = (dir) => {
                for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                    const full = path.join(dir, entry.name);
                    if (entry.isDirectory()) {
                        walk(full);
                    } else if (entry.isFile() && entry.name === 'chrome') {
                        found.push(full);
                    }
                }
            };
            walk(root);
            return found[0] || null;
        };

        const candidates = [
            process.env.CHROME_PATH,
            process.env.PUPPETEER_EXECUTABLE_PATH,
            puppeteer.executablePath(),
            findLocalChrome(),
            '/usr/bin/chromium-browser',
            '/usr/bin/chromium',
            '/usr/bin/google-chrome-stable'
        ].filter(Boolean);

        const chromePath = candidates.find((p) => fs.existsSync(p));
        const launchOptions = {
            headless: "new",
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage'
            ]
        };

        if (chromePath) {
            launchOptions.executablePath = chromePath;
            logger.info(`Using Chromium executable at ${chromePath}`);
        } else {
            logger.info('No explicit Chromium executable found; launching via Puppeteer defaults.');
        }

        browser = await puppeteer.launch(launchOptions);

        const page = await browser.newPage();
        
        // Optimization: Block heavy assets
        await page.setRequestInterception(true);
        page.on('request', (req) => {
            if (['image', 'stylesheet', 'font', 'media'].includes(req.resourceType())) {
                req.abort();
            } else {
                req.continue();
            }
        });

        // Resilience: Set a realistic User-Agent
        await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });

        // Scrape logic: Targeting Hacker News as a stable example
        const results = await page.evaluate(() => {
            const items = document.querySelectorAll('.titleline > a');
            return Array.from(items).slice(0, 10).map(item => ({
                title: item.innerText,
                link: item.href,
                scrapedAt: new Date().toISOString()
            }));
        });

        return results;

    } catch (error) {
        logger.error(`Crawling Error: ${error.message}`);
        throw error;
    } finally {
        if (browser) await browser.close();
    }
}

module.exports = { crawl };