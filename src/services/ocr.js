import Tesseract from "tesseract.js";

export async function runOcrOnImage(file, { lang = "spa+eng", onProgress } = {}) {
  const imageUrl = URL.createObjectURL(file);

  try {
    const res = await Tesseract.recognize(imageUrl, lang, {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof onProgress === "function") {
          onProgress(Math.round((m.progress || 0) * 100));
        }
      },
    });

    return res.data.text || "";
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
