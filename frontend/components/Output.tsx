"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface OutputData {
  story_id: string;
  story: string;
  short_story: string;
  caption: string;
  image_url: string;
  is_watermarked: boolean;
}

export default function Output({ data }: { data: OutputData }) {
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [paidImageUrl, setPaidImageUrl] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Save story to localStorage when component mounts
  useEffect(() => {
    if (data && data.story_id) {
      // Save current story to localStorage
      localStorage.setItem(`story_${data.story_id}`, JSON.stringify({
        ...data,
        savedAt: new Date().toISOString()
      }));
      
      // Also save as "latest_story" for easy access
      localStorage.setItem("latest_story", JSON.stringify(data));
      
      // Update URL with story ID without refreshing
      window.history.pushState({ storyId: data.story_id }, "", `?story=${data.story_id}`);
    }
  }, [data]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const storyId = event.state?.storyId;
      if (storyId) {
        // Try to restore story from localStorage
        const savedStory = localStorage.getItem(`story_${storyId}`);
        if (savedStory) {
          // Story exists, but we're already showing it
          console.log("Restored story from history");
        } else {
          // No story found, stay on current page
          console.log("No story found for this ID");
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const getFullImageUrl = (url: string) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:8000${url}`;
  };

  const imageUrl = paidImageUrl || getFullImageUrl(data.image_url);

  const handlePayment = async () => {
    setPaying(true);
    try {
      const orderRes = await fetch("http://localhost:8000/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ story_id: data.story_id, plan: "per_story" }),
      });
      const order = await orderRes.json();

      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        name: "LoveStory.ai",
        description: "Remove watermark & unlock premium",
        order_id: order.order_id,
        handler: async (response: any) => {
          const verifyRes = await fetch("http://localhost:8000/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              story_id: data.story_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const result = await verifyRes.json();
          if (result.success) {
            const newImageUrl = `http://localhost:8000${result.image_url}`;
            setPaidImageUrl(newImageUrl);
            
            // Update story in localStorage with new image
            const savedStory = localStorage.getItem(`story_${data.story_id}`);
            if (savedStory) {
              const storyData = JSON.parse(savedStory);
              storyData.image_url = result.image_url;
              storyData.is_watermarked = false;
              localStorage.setItem(`story_${data.story_id}`, JSON.stringify(storyData));
              localStorage.setItem("latest_story", JSON.stringify(storyData));
            }
            
            setShowPaymentModal(false);
          }
        },
        theme: { color: "#ec4899" },
        modal: {
          ondismiss: () => {
            setPaying(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (e) {
      console.error(e);
      alert("Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  const handleDownload = async () => {
    if (!imageUrl) return;
    
    // Open in new window for download
    const downloadWindow = window.open();
    if (downloadWindow) {
      downloadWindow.document.write(`
        <html>
          <head>
            <title>Downloading Love Story...</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-align: center;
              }
              .container {
                padding: 20px;
              }
              .spinner {
                border: 4px solid rgba(255,255,255,0.3);
                border-radius: 50%;
                border-top: 4px solid white;
                width: 40px;
                height: 40px;
                animation: spin 1s linear infinite;
                margin: 20px auto;
              }
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h2>⬇️ Preparing your download...</h2>
              <div class="spinner"></div>
              <p>This window will close automatically.</p>
            </div>
            <script>
              window.location.href = '${imageUrl}';
              setTimeout(() => window.close(), 3000);
            </script>
          </body>
        </html>
      `);
    }
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(
      `${data.caption}\n\n✨ Create your own love story at: https://lovestory.ai`
    );
    // Open in new tab
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const shareInstagram = () => {
    // Instagram doesn't have direct share API, so provide instructions
    const instructions = `📱 How to share to Instagram Stories:
1. Save the image to your phone
2. Open Instagram
3. Create a new Story
4. Upload this image
5. Add the caption: ${data.caption}
6. Tag @lovestory.ai 💕`;
    
    alert(instructions);
    
    // Also copy image URL to clipboard
    navigator.clipboard.writeText(imageUrl || '');
  };

  const createAnotherStory = () => {
    // Save current story before navigating away
    if (data && data.story_id) {
      localStorage.setItem(`story_${data.story_id}`, JSON.stringify(data));
    }
    // Navigate to generate page
    router.push('/generate');
  };

  const viewSavedStories = () => {
    router.push('/saved-stories');
  };

  return (
    <div className="space-y-8">
      {/* Story Image */}
      <div className="relative">
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Love Story"
            className="w-full max-w-sm mx-auto rounded-2xl shadow-2xl block"
            onError={(e) => {
              console.error("Image failed to load:", imageUrl);
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        {data.is_watermarked && !paidImageUrl && (
          <div className="absolute inset-0 flex items-end justify-center pb-8">
            <div className="bg-black/60 backdrop-blur text-center px-6 py-4 rounded-2xl max-w-xs">
              <p className="text-white text-sm mb-3">
                Remove watermark &amp; get HD version
              </p>
              <button
                onClick={() => setShowPaymentModal(true)}
                disabled={paying}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold px-6 py-2 rounded-full text-sm hover:opacity-90 transition"
              >
                {paying ? "Processing..." : "Unlock for ₹199 ✨"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Story Text */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-pink-400 font-bold mb-3">Your Love Story 💕</h3>
        <p className="text-purple-100 leading-relaxed">{data.story}</p>
      </div>

      {/* Caption */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-purple-400 font-bold mb-3">Instagram Caption 📱</h3>
        <p className="text-purple-200">{data.caption}</p>
        <button
          onClick={() => {
            navigator.clipboard.writeText(data.caption);
            alert("✅ Caption copied to clipboard!");
          }}
          className="mt-3 text-xs bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full hover:bg-purple-500/40 transition"
        >
          Copy Caption
        </button>
      </div>

      {/* Share Buttons */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-4">
          <button
            onClick={handleDownload}
            className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-full font-medium transition flex items-center justify-center gap-2"
          >
            📥 Download Image
          </button>
          <button
            onClick={shareWhatsApp}
            className="flex-1 bg-green-500/20 hover:bg-green-500/30 text-green-300 py-3 rounded-full font-medium transition flex items-center justify-center gap-2"
          >
            💬 WhatsApp
          </button>
        </div>
        
        <div className="flex gap-4">
          <button
            onClick={shareInstagram}
            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-full font-medium transition flex items-center justify-center gap-2"
          >
            📸 Instagram Story
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              alert("🔗 Link copied! Share it with your partner.");
            }}
            className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 py-3 rounded-full font-medium transition flex items-center justify-center gap-2"
          >
            🔗 Copy Link
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-4 border-t border-white/10">
        <button
          onClick={createAnotherStory}
          className="flex-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 py-3 rounded-full font-medium transition"
        >
          ✨ Create Another Story
        </button>
        <button
          onClick={viewSavedStories}
          className="flex-1 bg-white/5 hover:bg-white/10 text-white py-3 rounded-full font-medium transition"
        >
          💾 View Saved Stories
        </button>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-900 to-purple-900 rounded-2xl p-8 max-w-md w-full">
            <div className="text-center">
              <div className="text-5xl mb-4">💎</div>
              <h3 className="text-2xl font-bold mb-2">Remove Watermark</h3>
              <p className="text-purple-300 mb-6">Get the full experience</p>
              
              <div className="space-y-3 mb-6 text-left">
                <div className="flex items-center gap-3">
                  <span className="text-green-400">✓</span>
                  <span>No watermark on image</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-green-400">✓</span>
                  <span>HD quality download</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-green-400">✓</span>
                  <span>Lifetime access to this story</span>
                </div>
              </div>
              
              <button
                onClick={handlePayment}
                disabled={paying}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-3 rounded-lg mb-3"
              >
                {paying ? "Processing..." : "Pay ₹199 💎"}
              </button>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-purple-300 text-sm"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}