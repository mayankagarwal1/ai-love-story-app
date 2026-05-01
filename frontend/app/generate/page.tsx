"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Form from "../../components/Form";
import Output from "../../components/Output";

export default function GeneratePage() {
  const searchParams = useSearchParams();
  const storyId = searchParams.get("story");
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  // Check if we're loading a saved story
  useEffect(() => {
    if (storyId) {
      const savedStory = localStorage.getItem(`story_${storyId}`);
      if (savedStory) {
        const story = JSON.parse(savedStory);
        setResult(story);
      }
    }
  }, [storyId]);

  const handleSubmit = async (formData: any) => {
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("http://localhost:8000/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Generation failed");
      }

      const data = await res.json();
      setResult(data);
    } catch (e: any) {
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white px-6 py-12">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="text-purple-400 text-sm hover:text-purple-200 mb-8 block"
        >
          ← Back to Home
        </Link>

        <div className="text-center mb-10">
          <div className="text-5xl mb-4">💕</div>
          <h1 className="text-4xl font-bold mb-3">
            {storyId ? "Your Saved Story" : "Create Your Love Story"}
          </h1>
          <p className="text-purple-300">
            {storyId ? "Viewing your saved story" : "Answer 4 simple questions. AI does the rest."}
          </p>
        </div>

        {!result ? (
          <Form onSubmit={handleSubmit} isLoading={isLoading} />
        ) : (
          <div>
            <div className="text-center mb-8">
              <div className="text-green-400 text-lg font-bold mb-2">
                ✅ Your story is ready!
              </div>
              <p className="text-purple-300 text-sm">
                {result.is_watermarked 
                  ? "Download and share with your partner 💕"
                  : "Premium story - Enjoy watermark-free! ✨"}
              </p>
            </div>
            <Output data={result} />
            {!storyId && (
              <button
                onClick={() => setResult(null)}
                className="w-full mt-6 bg-white/5 hover:bg-white/10 text-purple-300 py-3 rounded-full transition"
              >
                Create Another Story
              </button>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-500/20 border border-red-400/30 rounded-xl p-4 text-red-300 text-center">
            {error}
          </div>
        )}
      </div>
    </main>
  );
}