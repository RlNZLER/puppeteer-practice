const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");
puppeteer.use(StealthPlugin());

async function start() {
  const browser = await puppeteer.launch({
    headless: false,
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    userDataDir: "C:/Users/ASUS/AppData/Local/Google/Chrome/User Data/Profile 2",
    args: [
      "--start-maximized",
      "--disable-blink-features=AutomationControlled",
    ],
  });

  const page = await browser.newPage();

  const XDS_DASHBOARD = "https://portal.xds-solutions.com/portal/dashboard";

  await page.goto(XDS_DASHBOARD, { waitUntil: "networkidle2" });
  await page.waitForSelector('table[class="w-100"]');

  const data = await page.evaluate(() => {
    const rows = Array.from(
      document.querySelectorAll('table[class="w-100"] tbody tr')
    );
    return rows.map((row) => {
        const columns = row.querySelectorAll("td");

        return {
            Reference: columns[1].innerText.trim(),
            Status: columns[2].innerText.trim(),
            Job_Opened: columns[3].innerText.trim(),
            Client: columns[4].innerText.trim(),
        };
    });
  });
    console.log(data);
    await browser.close();

}

start();
