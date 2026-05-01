"use client";
import { useState } from "react";

interface FormData {
  partner_name: string;
  how_met: string;
  what_love: string;
  timeline: string;
  style: string;
  mood: string;
}

interface FormProps {
  onSubmit: (data: FormData) => void;
  isLoading: boolean;
}

interface TextAreaProps {
  field: keyof FormData;
  label: string;
  placeholder: string;
  value: string;
  onChange: (field: keyof FormData, value: string) => void;
  onSuggest: (field: string, currentText: string) => void;
  onApply: (field: string) => void;
  suggestion: string;
  loadingSuggest: boolean;
}

const STYLES = ["romantic", "cinematic", "poetic", "humorous"];
const MOODS = ["happy", "nostalgic", "passionate", "dreamy"];

// TextArea component with improved UI
function TextArea({
  field,
  label,
  placeholder,
  value,
  onChange,
  onSuggest,
  onApply,
  suggestion,
  loadingSuggest,
}: TextAreaProps) {
  return (
    <div className="mb-6">
      <label className="block text-purple-200 font-semibold mb-2">{label}</label>
      <textarea
        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-purple-400 focus:outline-none focus:border-pink-400 transition resize-none"
        rows={4}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(field, e.target.value)}
      />
      <div className="flex gap-2 mt-2">
        <button
          type="button"
          onClick={() => onSuggest(field as string, value)}
          disabled={loadingSuggest || !value || value.length < 5}
          className={`text-xs px-3 py-1 rounded-full transition flex items-center gap-1 ${
            !value || value.length < 5
              ? "bg-gray-500/20 text-gray-400 cursor-not-allowed"
              : "bg-purple-500/20 hover:bg-purple-500/40 text-purple-300"
          }`}
        >
          {loadingSuggest ? (
            <>
              <span className="inline-block w-3 h-3 border-2 border-purple-300 border-t-transparent rounded-full animate-spin"></span>
              Enhancing...
            </>
          ) : (
            "✨ AI Enhance & Complete"
          )}
        </button>
        {value && value.length < 10 && !loadingSuggest && (
          <span className="text-xs text-purple-400/60 self-center">
            Write at least 10 characters for AI enhancement
          </span>
        )}
      </div>
      {suggestion && (
        <div className="mt-3 bg-gradient-to-r from-pink-500/10 to-purple-500/10 border border-pink-400/30 rounded-lg p-4 text-sm text-pink-200">
          <div className="flex items-start gap-2">
            <span className="text-pink-400 font-bold mt-0.5">✨ Enhanced:</span>
            <span className="flex-1">{suggestion}</span>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={() => onApply(field as string)}
              className="text-xs bg-pink-500 text-white px-3 py-1.5 rounded-full hover:bg-pink-600 transition"
            >
              Use This Enhancement ✓
            </button>
            <button
              type="button"
              onClick={() => onApply(field as string)}
              className="text-xs bg-white/10 text-purple-300 px-3 py-1.5 rounded-full hover:bg-white/20 transition"
            >
              Replace Original
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Form({ onSubmit, isLoading }: FormProps) {
  const [form, setForm] = useState<FormData>({
    partner_name: "",
    how_met: "",
    what_love: "",
    timeline: "",
    style: "romantic",
    mood: "happy",
  });
  const [suggestions, setSuggestions] = useState<{ [key: string]: string }>({});
  const [loadingSuggest, setLoadingSuggest] = useState<{ [key: string]: boolean }>({});

  const handleChange = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const getSuggestion = async (field: string, currentText: string) => {
    // Check if there's content to enhance
    if (!currentText || currentText.length < 5) {
      alert("✨ Please write at least a few words first, then AI will enhance and complete your story!");
      return;
    }

    setLoadingSuggest((prev) => ({ ...prev, [field]: true }));
    try {
      const res = await fetch("http://localhost:8000/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          field, 
          partial_text: currentText,
          context: {
            partner_name: form.partner_name,
            style: form.style,
            mood: form.mood
          }
        }),
      });
      const data = await res.json();
      setSuggestions((prev) => ({ ...prev, [field]: data.suggestion }));
    } catch (e) {
      console.error(e);
      alert("Failed to get suggestion. Please try again.");
    } finally {
      setLoadingSuggest((prev) => ({ ...prev, [field]: false }));
    }
  };

  const applySuggestion = (field: string, replace: boolean = false) => {
    const suggestion = suggestions[field];
    if (!suggestion) return;
    
    if (replace) {
      // Replace entire text with suggestion
      setForm((prev) => ({
        ...prev,
        [field]: suggestion,
      }));
    } else {
      // Append suggestion (for backward compatibility)
      setForm((prev) => ({
        ...prev,
        [field]: prev[field as keyof FormData] + " " + suggestion,
      }));
    }
    // Clear suggestion after applying
    setSuggestions((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = () => {
    if (!form.partner_name || !form.how_met || !form.what_love) {
      alert("Please fill in at least your partner's name, how you met, and what you love about them.");
      return;
    }
    onSubmit(form);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
      {/* Partner Name */}
      <div className="mb-6">
        <label className="block text-purple-200 font-semibold mb-2">
          Partner's Name 💕
        </label>
        <input
          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-purple-400 focus:outline-none focus:border-pink-400 transition"
          placeholder="e.g., Priya, Sarah, Arjun..."
          value={form.partner_name}
          onChange={(e) => handleChange("partner_name", e.target.value)}
        />
      </div>

      <TextArea
        key="how_met_field"
        field="how_met"
        label="How did you meet? 🌟"
        placeholder="We met during college fest, she spilled coffee on me..."
        value={form.how_met}
        onChange={handleChange}
        onSuggest={getSuggestion}
        onApply={(field) => applySuggestion(field, true)} // Replace mode
        suggestion={suggestions["how_met"] || ""}
        loadingSuggest={loadingSuggest["how_met"] || false}
      />

      <TextArea
        key="what_love_field"
        field="what_love"
        label="What do you love most about them? ❤️"
        placeholder="The way she laughs at my terrible jokes..."
        value={form.what_love}
        onChange={handleChange}
        onSuggest={getSuggestion}
        onApply={(field) => applySuggestion(field, true)}
        suggestion={suggestions["what_love"] || ""}
        loadingSuggest={loadingSuggest["what_love"] || false}
      />

      <TextArea
        key="timeline_field"
        field="timeline"
        label="Key moments in your relationship (optional) 📅"
        placeholder="First date at Marine Drive, trip to Goa, the proposal under stars..."
        value={form.timeline}
        onChange={handleChange}
        onSuggest={getSuggestion}
        onApply={(field) => applySuggestion(field, true)}
        suggestion={suggestions["timeline"] || ""}
        loadingSuggest={loadingSuggest["timeline"] || false}
      />

      {/* Style Selection */}
      <div className="mb-6">
        <label className="block text-purple-200 font-semibold mb-3">Story Style 🎭</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {STYLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleChange("style", s)}
              className={`py-2 px-4 rounded-full text-sm font-medium capitalize transition ${
                form.style === s
                  ? "bg-pink-500 text-white"
                  : "bg-white/5 text-purple-300 hover:bg-white/10"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Mood Selection */}
      <div className="mb-8">
        <label className="block text-purple-200 font-semibold mb-3">Mood ✨</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleChange("mood", m)}
              className={`py-2 px-4 rounded-full text-sm font-medium capitalize transition ${
                form.mood === m
                  ? "bg-purple-500 text-white"
                  : "bg-white/5 text-purple-300 hover:bg-white/10"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 disabled:opacity-50 text-white text-lg font-bold py-4 rounded-full transition transform hover:scale-105"
      >
        {isLoading ? "✨ Creating your love story..." : "Create My Love Story ✨"}
      </button>

      {/* Tips */}
      <div className="mt-6 text-center text-xs text-purple-400/70">
        💡 Tip: Use AI Enhance to make your story more romantic and fix grammar
      </div>
    </div>
  );
}