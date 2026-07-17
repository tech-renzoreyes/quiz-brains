import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Plus, Check } from "lucide-react";
import { ANSWER_COLORS } from "@/lib/gameUtils";

export default function QuestionEditor({ question, index, onChange, onDelete }) {
  const updateField = (field, value) => {
    onChange({ ...question, [field]: value });
  };

  const updateOption = (optIndex, field, value) => {
    const newOptions = [...question.options];
    if (field === "is_correct") {
      newOptions.forEach((o, i) => (o.is_correct = i === optIndex));
    } else {
      newOptions[optIndex] = { ...newOptions[optIndex], [field]: value };
    }
    onChange({ ...question, options: newOptions });
  };

  const addOption = () => {
    if (question.options.length >= 4) return;
    onChange({
      ...question,
      options: [...question.options, { text: "", is_correct: false }],
    });
  };

  const removeOption = (optIndex) => {
    if (question.options.length <= 2) return;
    const newOptions = question.options.filter((_, i) => i !== optIndex);
    if (!newOptions.some((o) => o.is_correct)) newOptions[0].is_correct = true;
    onChange({ ...question, options: newOptions });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-3 flex items-center justify-between">
        <span className="text-white font-bold text-sm">Pregunta {index + 1}</span>
        <div className="flex items-center gap-3">
          <Select
            value={String(question.time_limit || 20)}
            onValueChange={(v) => updateField("time_limit", Number(v))}
          >
            <SelectTrigger className="w-24 h-8 bg-white/20 border-0 text-white text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((t) => (
                <SelectItem key={t} value={String(t)}>{t}s</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/20 h-8 w-8 p-0" onClick={onDelete}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <Textarea
          value={question.question}
          onChange={(e) => updateField("question", e.target.value)}
          placeholder="Escribe tu pregunta aquí..."
          className="text-lg font-semibold border-0 border-b-2 border-gray-200 rounded-none px-0 focus-visible:ring-0 focus-visible:border-purple-500 resize-none min-h-[60px]"
          rows={2}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {question.options.map((opt, optIndex) => {
            const color = ANSWER_COLORS[optIndex];
            return (
              <div key={optIndex} className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${opt.is_correct ? "border-green-500 bg-green-50" : "border-gray-200"}`}>
                <button
                  onClick={() => updateOption(optIndex, "is_correct", true)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${opt.is_correct ? "bg-green-500 text-white" : "bg-gray-100 hover:bg-gray-200"}`}
                >
                  {opt.is_correct && <Check className="w-4 h-4" />}
                </button>
                <div className={`w-2 h-8 rounded-full ${color.bg}`} />
                <Textarea
                  value={opt.text}
                  onChange={(e) => updateOption(optIndex, "text", e.target.value)}
                  placeholder={`Opción ${optIndex + 1}`}
                  className="border-0 focus-visible:ring-0 flex-1 resize-none min-h-[40px] py-1"
                  rows={1}
                />
                {question.options.length > 2 && (
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-gray-400" onClick={() => removeOption(optIndex)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {question.options.length < 4 && (
          <Button variant="outline" size="sm" className="w-full border-dashed" onClick={addOption}>
            <Plus className="w-4 h-4 mr-2" /> Agregar opción
          </Button>
        )}
      </div>
    </div>
  );
}