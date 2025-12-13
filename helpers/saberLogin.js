// helpers/saberLogin.js

/**
 * Logs into the SABER OR CB.SABER website using the given Puppeteer page.
 * Pauses for manual CAPTCHA solve; press ENTER in the terminal to continue.
 */

const fs = require("fs/promises");
const path = require("path");
const { captchaDecoder } = require("./captchaDecoder");

async function loginToSaber(
  page,
  {
    username = "enter_your_username_here",
    password = "enter_your_password_here",
    clickSubmit = false,
    waitAfterLoginMs = 0,
  } = {}
) {
  await page.goto("https://noncommercial.saber.sa/account/importers-login?lang=en-US", { waitUntil: "networkidle2" });
  await page.waitForSelector("#btnChangeUiLanguage", { visible: true, timeout: 5000 }).then(() => page.$eval("#btnChangeUiLanguage", el => el.click()));

  // Wait for fields
  await page.waitForSelector("#LoginInput_EmailAddress", { visible: true });
  await page.waitForSelector("#passwordFbAf", { visible: true });


  // Fill credentials
  await page.type("#LoginInput_EmailAddress", username, { delay: 50 });
  await page.type("#passwordFbAf", password, { delay: 50 });

  // download captcha image
  await require("fs").promises.writeFile("temp/image.png", Buffer.from((await page.$eval("img.img-captcha", el => el.src)).split(",")[1], "base64"));

  // OCR the captcha
  const captchaText = await captchaDecoder();
  console.log(captchaText);

  // Fill captcha
  await page.type("#LoginInput_Captcha_CaptchaValue", captchaText, { delay: 50 });

  // Click login button
  await page.click("#loginBtn");


  if (clickSubmit && waitAfterLoginMs > 0) {
    try {
      await Promise.race([
        page.waitForNavigation({ waitUntil: "networkidle0" }),
        page.waitForTimeout(waitAfterLoginMs),
      ]);
    } catch (_) {}
  }

  console.log(`✅ Filled SABER login form with username=${username} (password masked)`);
}

module.exports = { loginToSaber };
