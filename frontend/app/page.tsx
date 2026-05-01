import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white">
      {/* Hero */}
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <div className="text-6xl mb-6">💕</div>
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
          Turn Your Love Story Into{" "}
          <span className="text-yellow-400">Cinema</span>
        </h1>
        <p className="text-xl md:text-2xl text-purple-200 max-w-2xl mb-10">
          AI that turns real couple moments into emotional, shareable stories.
          Download. Share. Make them cry (in a good way).
        </p>
        <Link
          href="/generate"
          className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white text-xl font-bold px-12 py-5 rounded-full shadow-2xl transition-all transform hover:scale-105"
        >
          Create Your Story — Free ✨
        </Link>
        <p className="mt-4 text-purple-300 text-sm">
          No account needed. Ready in 60 seconds.
        </p>

        {/* Social proof */}
        <div className="mt-16 flex gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-yellow-400">10,000+</div>
            <div className="text-purple-300 text-sm">Stories Created</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-yellow-400">4.9 ⭐</div>
            <div className="text-purple-300 text-sm">Average Rating</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-yellow-400">50+</div>
            <div className="text-purple-300 text-sm">Countries</div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="py-24 px-6 max-w-5xl mx-auto">
        <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-10 text-center">
          {[
            {
              icon: "✍️",
              step: "1",
              title: "Tell Us Your Story",
              desc: "Answer 4 simple questions about your relationship. AI helps you along the way.",
            },
            {
              icon: "✨",
              step: "2",
              title: "AI Creates Magic",
              desc: "Our LangGraph AI pipeline crafts a cinematic love story in under 10 seconds.",
            },
            {
              icon: "📲",
              step: "3",
              title: "Share & Surprise",
              desc: "Download your story image, post to Instagram, send to your partner. Watch them react.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white/5 rounded-2xl p-8 border border-white/10"
            >
              <div className="text-5xl mb-4">{item.icon}</div>
              <div className="text-purple-400 text-sm font-bold mb-2">
                STEP {item.step}
              </div>
              <div className="text-xl font-bold mb-3">{item.title}</div>
              <div className="text-purple-300">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div className="py-24 px-6 max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold text-center mb-4">Simple Pricing</h2>
        <p className="text-center text-purple-300 mb-16">
          Start free. Pay only when you love it.
        </p>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
            <div className="text-2xl font-bold mb-2">Free</div>
            <div className="text-4xl font-bold mb-6">₹0</div>
            <ul className="space-y-3 text-purple-200 mb-8">
              <li>✅ Full story generation</li>
              <li>✅ Instagram story image</li>
              <li>✅ WhatsApp share</li>
              <li>❌ Watermark on image</li>
              <li>❌ Limited to 2 styles</li>
            </ul>
            <Link
              href="/generate"
              className="block text-center bg-white/10 hover:bg-white/20 py-3 rounded-full transition"
            >
              Start Free
            </Link>
          </div>
          <div className="bg-gradient-to-br from-pink-500/20 to-purple-600/20 border border-pink-400/30 rounded-2xl p-8 relative">
            <div className="absolute -top-4 right-6 bg-yellow-400 text-black text-xs font-bold px-4 py-1 rounded-full">
              MOST POPULAR
            </div>
            <div className="text-2xl font-bold mb-2">Premium</div>
            <div className="text-4xl font-bold mb-1">₹199</div>
            <div className="text-purple-300 text-sm mb-6">per story</div>
            <ul className="space-y-3 text-purple-200 mb-8">
              <li>✅ No watermark</li>
              <li>✅ All 4 styles unlocked</li>
              <li>✅ HD download</li>
              <li>✅ PDF Love Book export</li>
              <li>✅ Priority generation</li>
            </ul>
            <Link
              href="/generate"
              className="block text-center bg-gradient-to-r from-pink-500 to-purple-600 py-3 rounded-full font-bold transition hover:opacity-90"
            >
              Get Premium
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-10 text-purple-400 text-sm">
        Made with ❤️ by LoveStory.ai
      </footer>
    </main>
  );
}