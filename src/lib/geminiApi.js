import { api } from "@/api/apiClient";

export const GEMINI_MODELS = [
  { value: "gemini-3.5-flash", label: "Gemini 3.5 Flash", maxTokens: 65536 },
  { value: "gemini-3.1-pro", label: "Gemini 3.1 Pro", maxTokens: 65536 },
  { value: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash Lite", maxTokens: 65536, recommended: true },
  { value: "gemini-3.0-flash", label: "Gemini 3 Flash", maxTokens: 65536 },
  { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro", maxTokens: 65536 },
  { value: "gemini-2.5-flash", label: "Gemini 2.5 Flash", maxTokens: 65536 },
  { value: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite", maxTokens: 65536 },
  { value: "gemini-2.0-flash", label: "Gemini 2 Flash", maxTokens: 8192 },
  { value: "gemini-2.0-flash-lite", label: "Gemini 2 Flash Lite", maxTokens: 8192 },
];

export function estimateTokens(text) {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

export function estimateOutputTokens(questionCount) {
  return questionCount * 100 + 10;
}

export async function getAISettings() {
  try {
    const settings = await api.entities.Settings.list();
    return settings && settings.length > 0 ? settings[0] : null;
  } catch {
    return null;
  }
}

export async function saveAISettings(data) {
  const existing = await getAISettings();
  if (existing) {
    return await api.entities.Settings.update(existing.id, data);
  }
  return await api.entities.Settings.create(data);
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(/** @type {string} */ (reader.result).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function extractTextWithGemini({ apiKey, model, file, maxTokens }) {
  const base64Data = await fileToBase64(file);
  const mimeType = file.type || "application/pdf";
  const body = {
    contents: [{
      parts: [
        { text: 'Extrae todo el texto de este documento. Devuelve un JSON con el titulo y el contenido completo: {"title": "string", "content": "string"}' },
        { inline_data: { mime_type: mimeType, data: base64Data } },
      ]
    }],
    generationConfig: {
      maxOutputTokens: maxTokens || 8192,
      temperature: 0.1,
      responseMimeType: "application/json",
    },
  };
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Error de API: ${response.status}`);
  }
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Respuesta vacia de la API de Gemini");
  return JSON.parse(text);
}

/** @param {any} params */
export async function callGeminiAPI({ apiKey, model, prompt, maxTokens, fileUrls, files }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  /** @type {any[]} */
  const parts = [{ text: prompt }];
  if (files && files.length > 0) {
    for (const file of files) {
      const base64 = await fileToBase64(file);
      parts.push({ inline_data: { mime_type: file.type || "application/pdf", data: base64 } });
    }
  }
  if (fileUrls && fileUrls.length > 0) {
    for (const fileUrl of fileUrls) {
      const isImage = fileUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i);
      if (isImage) {
        parts.push({ file_data: { file_uri: fileUrl } });
      }
    }
  }

  const body = {
    contents: [{ parts }],
    generationConfig: {
      maxOutputTokens: maxTokens || 8192,
      temperature: 0.7,
      responseMimeType: "application/json",
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Error de API: ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Respuesta vacia de la API de Gemini");
  return JSON.parse(text);
}