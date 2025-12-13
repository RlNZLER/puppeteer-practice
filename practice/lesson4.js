const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");

puppeteer.use(StealthPlugin());

async function start() {

    // 1. Launch a new browser instance
    const browser = await puppeteer.launch({ 
        headless: false,
        args: ["--start-maximized"] 
    });
    const page = await browser.newPage(); // Open a new tab
    await page.setViewport({ width: 1920, height: 1080 });

    // 2. Go to Google
    await page.goto("https://www.google.com", { waitUntil: "domcontentloaded" });

    // Try to accept cookies / consent if it shows
    try {
    const acceptButton = await page.waitForSelector(
        'button[aria-label="Accept all"], button#L2AGLb',
        { timeout: 5000 }
    );
    await acceptButton.click();
    await page.waitForTimeout(2000);
    } catch (e) {
    // No consent popup – that's fine, continue
    }


    // // 3. Type into the search box
    await page.type('textarea[name="q"]', 'Puppeteer tutorial');

    // 4. Press Enter to search
    await page.keyboard.press('Enter');

    // 5. Wait for the results to load
    await page.waitForSelector('h3');

    // 6. Take a screenshot of the results page
    await page.screenshot({ path: 'google_search_results.png'});

    // 7. Close the browser
    await browser.close();
}

start();