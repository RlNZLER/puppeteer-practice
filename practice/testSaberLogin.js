const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");
puppeteer.use(StealthPlugin());

const { loginToSaber } = require("../helpers/saberLogin");

async function test() {
  const browser = await puppeteer.launch({
    headless: false,
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: [
      "--start-maximized",
      "--disable-blink-features=AutomationControlled"
    ],
  });

  // ✅ HANDLE MANUAL BROWSER CLOSE
  browser.on("disconnected", () => {
    console.warn("⚠️ Browser was closed manually!");
    process.exit(0); // clean exit
  });

  const page = await browser.newPage();

  try {
    await loginToSaber(page, {
        username: "enter_your_username_here",
        password: "enter_your_password_here",
        clickSubmit: false,
        pauseForCaptcha: false,
        saveCaptchaImage: false,
    });
    console.log("✅ loginToSaber() executed");
  } catch (err) {
    console.error("❌ Error while testing login:", err);
  }

  // ❌ keep commented during debugging
  // await browser.close();
}

test();
