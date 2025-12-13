// helpers/saberLogin.js

/**
 * Logs into the SABER website using the given Puppeteer page.
 * You can call this from any script that has a `page` object.
 */

async function loginToSaber(page, { username, password }) {
  // 1. Go to SABER login page
  await page.goto("https://cb.saber.sa/", {
    waitUntil: "networkidle2",
  });

  await page.click('#btnLogin');

  // 2. Wait for username & password fields
  await page.waitForSelector('input[name="username"]', { visible: true });
  await page.waitForSelector('input[name="password"]', { visible: true });

  // 3. Type credentials
  await page.type('input[name="username"]', username, { delay: 50 });
  await page.type('input[name="password"]', password, { delay: 50 });

  // 4. Click login button
  // adjust selector based on the real button HTML
  await Promise.all([
    page.click('button[type="submit"]'),
    page.waitForNavigation({ waitUntil: "networkidle2" }),
  ]);

  // 5. Optional: confirm login success (simple example)
  // e.g. wait for some element that only appears after login
  // await page.waitForSelector(".dashboard", { timeout: 10000 });

  console.log("✅ Logged into SABER");
}

// export the function so other files can use it
module.exports = {
  loginToSaber,
};
