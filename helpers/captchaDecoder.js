const fs = require("fs/promises");
const path = require("path");
const sharp = require("sharp");
const { createWorker } = require("tesseract.js");

/**
 * Reads temp/image.png, preprocesses it, OCRs it, deletes it, returns text.
 * Default is digits-only OCR (good for codes like 775897).
 */
async function captchaDecoder(options = {}) {
  const {
    imagePath = path.join(process.cwd(), "temp", "image.png"),
    whitelist = "0123456789",
    // Try 170-220 depending on how clean/noisy your screenshot is
    threshold = 190,
    resizeWidth = 900,
    digitsOnly = true, // if true, return only digits
  } = options;

  let worker;
  try {
    // 1) Read image
    const inputBuffer = await fs.readFile(imagePath);

    // 2) Preprocess for OCR
    const cleanedBuffer = await sharp(inputBuffer)
      .ensureAlpha()
      .flatten({ background: "#ffffff" }) // normalize background
      .grayscale()
      .threshold(threshold)              // binarize (key step)
      .resize({ width: resizeWidth, withoutEnlargement: false })
      .png()
      .toBuffer();

    // 3) OCR
    worker = await createWorker("eng");
    await worker.setParameters({
      tessedit_char_whitelist: whitelist,
      tessedit_pageseg_mode: "7", // PSM.SINGLE_LINE (good for one number)
    });

    const { data } = await worker.recognize(cleanedBuffer);
    const raw = (data?.text || "").trim();

    // 4) Return text
    return digitsOnly ? raw.replace(/\D+/g, "") : raw;
  } finally {
    // Always cleanup
    try {
      // Delete temp image even if OCR fails
      await fs.unlink(imagePath);
    } catch (_) {}

    // Terminate worker if it exists
    try {
      if (worker) await worker.terminate();
    } catch (_) {}
  }
}

module.exports = { captchaDecoder };
