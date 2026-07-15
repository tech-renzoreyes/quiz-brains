import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Wand2, Loader2, FileText, X, Sparkles, Bot, Calculator } from "lucide-react";
import { getAISettings, callGeminiAPI, extractTextWithGemini, estimateTokens, estimateOutputTokens } from "@/lib/geminiApi";

export default function ImportPanel({ onQuestionsGenerated, onTitleDetected, defaultTimeLimit }) {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [difficulty, setDifficulty] = useState("medio");
  const [questionCount, setQuestionCount] = useState("10");
  const [error, setError] = useState("");
  const [aiSettings, setAiSettings] = useState(null);

  useEffect(() => {
    getAISettings().then(setAiSettings).catch(() => { });
  }, []);

  const tokenEstimate = useMemo(() => {
    if (!documents.length) return null;
    const combinedText = documents.map(d => d.extractedText || "").join("\n\n");
    const count = parseInt(questionCount);
    const promptBase = `Basado en los siguientes apuntes de clase, genera exactamente ${count} preguntas tipo quiz de opcion multiple con un nivel de dificultad. Cada pregunta debe tener exactamente 4 opciones y solo una correcta. Cubre los temas principales con preguntas variadas. Las preguntas deben estar en espanol.`;
    const schemaText = `Responde con un JSON que tenga esta estructura: { "quiz_title": "string", "questions": [{ "question": "string", "options": [{ "text": "string", "is_correct": boolean }] }] }.`;
    const inputTokens = estimateTokens(combinedText + promptBase + schemaText);
    const outputTokens = estimateOutputTokens(count);
    return { inputTokens, outputTokens, total: inputTokens + outputTokens };
  }, [documents, questionCount]);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError("");
    e.target.value = "";

    const useCustomAI = aiSettings?.ai_enabled && aiSettings?.api_key;

    for (const file of files) {
      try {
        let extractedText = "";

        if (useCustomAI) {
          try {
            const extracted = await extractTextWithGemini({
              apiKey: aiSettings.api_key,
              model: aiSettings.model || "gemini-3.5-flash",
              file,
              maxTokens: aiSettings.max_tokens || 8192,
            });
            extractedText = extracted.content || "";
            if (extracted.title) onTitleDetected?.(extracted.title);
          } catch (extractErr) {
            console.error("Extracción falló para", file.name, extractErr);
          }
          setDocuments((prev) => [...prev, { name: file.name, rawFile: file, extractedText, size: file.size }]);
        } else {
          const { file_url } = await base44.integrations.Core.UploadFile({ file });
          try {
            const extracted = await base44.integrations.Core.ExtractDataFromUploadedFile({
              file_url,
              json_schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  content: { type: "string" },
                },
              },
            });
            if (extracted.status === "success" && extracted.output) {
              extractedText = extracted.output.content || "";
              if (extracted.output.title) onTitleDetected?.(extracted.output.title);
            }
          } catch (extractErr) {
            console.error("Extracción falló para", file.name, extractErr);
          }
          setDocuments((prev) => [...prev, { name: file.name, file_url, extractedText, size: file.size }]);
        }
      } catch (err) {
        console.error("Error subiendo", file.name, err);
        const errMsg = err?.message || err?.error || String(err);
        setError(`No se pudo procesar "${file.name}": ${errMsg}`);
      }
    }
    setUploading(false);
  };

  const removeDocument = (index) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (!documents.length) return;
    setGenerating(true);
    setError("");
    try {
      const combinedText = documents
        .map((d, i) => `--- DOCUMENTO ${i + 1}: ${d.name} ---\n${d.extractedText || "(texto extraído del archivo)"}`)
        .join("\n\n");

      const hasExtractedText = documents.some((d) => d.extractedText);
      const fileUrls = hasExtractedText ? null : documents.map((d) => d.file_url).filter(Boolean);

      const difficultyMap = {
        facil: "fácil (conceptos básicos, definiciones directas, reconocimiento)",
        medio: "media (comprensión, aplicación de conceptos, razonamiento simple)",
        dificil: "difícil (análisis, aplicación avanzada, razonamiento complejo, casos)",
      };

      const count = parseInt(questionCount);

      const promptText = hasExtractedText
        ? `Basado en los siguientes apuntes de clase, genera exactamente ${count} preguntas tipo quiz de opción múltiple con un nivel de dificultad ${difficultyMap[difficulty]}. Cada pregunta debe tener exactamente 4 opciones y solo una correcta. Cubre los temas principales con preguntas variadas. Las preguntas deben estar en español.\n\nAPUNTES:\n${combinedText}`
        : `Analiza los siguientes documentos de clase y genera exactamente ${count} preguntas tipo quiz de opción múltiple con un nivel de dificultad ${difficultyMap[difficulty]}. Cada pregunta debe tener exactamente 4 opciones y solo una correcta. Las preguntas deben estar en español.`;

      const jsonSchemaDescription = `Responde con un JSON que tenga esta estructura: { "quiz_title": "string", "questions": [{ "question": "string", "options": [{ "text": "string", "is_correct": boolean }] }] }. Asegurate de que cada pregunta tenga exactamente 4 opciones y solo una correcta (is_correct: true).`;

      let result;
      const useCustomAI = aiSettings?.ai_enabled && aiSettings?.api_key;

      if (useCustomAI) {
        const inlineFiles = hasExtractedText
          ? null
          : documents.filter((d) => d.rawFile).map((d) => d.rawFile);
        result = await callGeminiAPI({
          apiKey: aiSettings.api_key,
          model: aiSettings.model || "gemini-3.5-flash",
          maxTokens: aiSettings.max_tokens || 8192,
          prompt: `${promptText}\n\n${jsonSchemaDescription}`,
          fileUrls,
          files: inlineFiles,
        });
      } else {
        result = await base44.integrations.Core.InvokeLLM({
          prompt: promptText,
          file_urls: fileUrls,
          response_json_schema: {
            type: "object",
            properties: {
              quiz_title: { type: "string" },
              questions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    question: { type: "string" },
                    options: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          text: { type: "string" },
                          is_correct: { type: "boolean" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        });
      }

      if (result.questions) {
        const newQuestions = result.questions.map((q) => ({
          id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
          question: q.question,
          options: q.options.slice(0, 4),
          time_limit: defaultTimeLimit,
          points: 1000,
        }));
        onQuestionsGenerated(newQuestions, result.quiz_title);
      }
    } catch (e) {
      console.error(e);
      setError("Error al generar preguntas. Intenta de nuevo.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5 mb-6">
      <h3 className="text-white font-bold flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-yellow-400" /> Importar Apuntes y Generar con IA
      </h3>

      {/* Upload button */}
      <label className="cursor-pointer block">
        <input
          type="file"
          accept=".pdf,.ppt,.pptx,.txt,.doc,.docx"
          className="hidden"
          onChange={handleFileUpload}
          disabled={uploading || generating}
          multiple
        />
        <div className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all border border-dashed ${uploading ? "bg-white/10 text-white/50 border-white/10" : "bg-white/10 text-white hover:bg-white/20 border-white/20"}`}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? "Subiendo documentos..." : "Seleccionar documentos (PDF, PPT, TXT, DOCX)"}
        </div>
      </label>

      {/* Document list */}
      {documents.length > 0 && (
        <div className="mt-4 space-y-2">
          {documents.map((doc, i) => (
            <div key={i} className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-2 border border-white/10">
              <FileText className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span className="text-white/80 text-sm truncate flex-1">{doc.name}</span>
              {doc.size != null && (
                <span className="text-white/30 text-xs flex-shrink-0">{(doc.size / 1024 / 1024).toFixed(1)} MB</span>
              )}
              {doc.extractedText ? (
                <span className="text-green-400 text-xs flex-shrink-0">Texto extraído</span>
              ) : (
                <span className="text-yellow-400/70 text-xs flex-shrink-0">Solo archivo</span>
              )}
              <button
                onClick={() => removeDocument(i)}
                disabled={generating}
                className="text-white/40 hover:text-red-400 disabled:opacity-30"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Options: difficulty + count + generate */}
      {documents.length > 0 && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-white/70 text-sm">Dificultad</label>
            <Select value={difficulty} onValueChange={setDifficulty} disabled={generating}>
              <SelectTrigger className="bg-white/10 border-white/20 text-white"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="facil">Fácil</SelectItem>
                <SelectItem value="medio">Medio</SelectItem>
                <SelectItem value="dificil">Difícil</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-white/70 text-sm">N° de preguntas</label>
            <Select value={questionCount} onValueChange={setQuestionCount} disabled={generating}>
              <SelectTrigger className="bg-white/10 border-white/20 text-white"><SelectValue /></SelectTrigger>
              <SelectContent>
                {[5, 10, 15, 20, 25, 30].map((n) => (
                  <SelectItem key={n} value={String(n)}>{n} preguntas</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-xl h-9"
            onClick={handleGenerate}
            disabled={generating || uploading}
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Wand2 className="w-4 h-4 mr-1" />}
            {generating ? "Generando..." : "Generar"}
          </Button>
        </div>
      )}

      {tokenEstimate && (
        <div className="mt-4 bg-white/5 rounded-xl border border-white/10 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <span className="text-white/70 text-sm font-bold">Estimacion de tokens</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-white/5 rounded-lg p-2">
              <p className="text-white/50 text-xs">Entrada</p>
              <p className="text-cyan-400 font-bold text-sm">{tokenEstimate.inputTokens.toLocaleString()}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-2">
              <p className="text-white/50 text-xs">Salida (est.)</p>
              <p className="text-green-400 font-bold text-sm">{tokenEstimate.outputTokens.toLocaleString()}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-2">
              <p className="text-white/50 text-xs">Total</p>
              <p className="text-purple-400 font-bold text-sm">{tokenEstimate.total.toLocaleString()}</p>
            </div>
          </div>
          {!documents.some(d => d.extractedText) && (
            <p className="text-yellow-400/70 text-xs mt-2">Los archivos sin texto extraido pueden consumir tokens adicionales.</p>
          )}
        </div>
      )}

      {error && <p className="text-red-400 text-sm mt-3">{error}</p>}

      {generating && (
        <div className="mt-3 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-300 text-sm font-bold">
          <Wand2 className="w-4 h-4 animate-pulse" /> La IA está creando tus preguntas...
        </div>
      )}

      <div className="mt-3 text-xs flex items-center gap-1.5">
        {aiSettings?.ai_enabled && aiSettings?.api_key ? (
          <span className="text-green-400 flex items-center gap-1">
            <Bot className="w-3.5 h-3.5" /> Usando tu API de Gemini ({aiSettings.model || "gemini-3.5-flash"})
          </span>
        ) : (
          <span className="text-white/40 flex items-center gap-1">
            <Bot className="w-3.5 h-3.5" /> Usando creditos de la plataforma. Configura tu propia API key de Gemini para ahorrar creditos.
          </span>
        )}
      </div>
    </div>
  );
}