"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface SavedStory {
  story_id: string;
  story: string;
  short_story: string;
  caption: string;
  image_url: string;
  is_watermarked: boolean;
  savedAt: string;
}

export default function SavedStoriesPage() {
  const router = useRouter();
  const [stories, setStories] = useState<SavedStory[]>([]);

  useEffect(() => {
    // Load all saved stories from localStorage
    const savedStories: SavedStory[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('story_')) {
        try {
          const story = JSON.parse(localStorage.getItem(key) || '');
          savedStories.push(story);
        } catch (e) {
          console.error("Failed to parse story", e);
        }
      }
    }
    // Sort by saved date, newest first
    savedStories.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
    setStories(savedStories);
  }, []);

  const deleteStory = (storyId: string) => {
    if (confirm("Are you sure you want to delete this story?")) {
      localStorage.removeItem(`story_${storyId}`);
      setStories(stories.filter(s => s.story_id !== storyId));
      // If this was the latest story, clear it
      const latest = localStorage.getItem("latest_story");
      if (latest) {
        const latestStory = JSON.parse(latest);
        if (latestStory.story_id === storyId) {
          localStorage.removeItem("latest_story");
        }
      }
    }
  };

  if (stories.length === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white px-6 py-12">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-6xl mb-6">💔</div>
          <h1 className="text-3xl font-bold mb-4">No Saved Stories Yet</h1>
          <p className="text-purple-300 mb-8">Create your first love story to see it here!</p>
          <Link
            href="/generate"
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold px-8 py-3 rounded-full inline-block"
          >
            Create Your First Story ✨
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white px-6 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link href="/" className="text-purple-400 hover:text-purple-200 block mb-2">
              ← Back to Home
            </Link>
            <h1 className="text-3xl font-bold">Saved Stories 💾</h1>
            <p className="text-purple-300 mt-2">Your stories are saved for 30 days</p>
          </div>
          <Link
            href="/generate"
            className="bg-gradient-to-r from-pink-500 to-purple-600 px-4 py-2 rounded-full text-sm"
          >
            + New Story
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {stories.map((story) => (
            <div key={story.story_id} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="relative mb-4">
                <img
                  src={`http://localhost:8000${story.image_url}`}
                  alt="Love Story"
                  className="w-full rounded-xl"
                  onError={(e) => {
                    e.currentTarget.src = '/fallback-image.png';
                  }}
                />
                {story.is_watermarked && (
                  <div className="absolute top-2 right-2 bg-black/60 text-xs px-2 py-1 rounded-full">
                    Watermarked
                  </div>
                )}
              </div>
              
              <p className="text-purple-200 text-sm mb-4 line-clamp-3">
                {story.short_story}
              </p>
              
              <div className="flex gap-2">
                <button
                  onClick={() => router.push(`/generate?story=${story.story_id}`)}
                  className="flex-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 py-2 rounded-full text-sm"
                >
                  View Story
                </button>
                <button
                  onClick={() => deleteStory(story.story_id)}
                  className="px-4 bg-red-500/20 hover:bg-red-500/30 text-red-300 py-2 rounded-full text-sm"
                >
                  Delete
                </button>
              </div>
              
              <div className="text-xs text-purple-400 mt-3">
                Saved: {new Date(story.savedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}