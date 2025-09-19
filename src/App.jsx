// App.jsx
import React, { useState } from "react";
import "./App.css";

function App() {
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  // Read API key from Vite's environment variables
  const apiKey = import.meta.env.VITE_CLIPDROP_API_KEY;
  const watermarkText = "Nazmus Sakib"; // Your name for the watermark

  const addWatermark = (originalImageUrl) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous"; // Needed if the image is from a different origin
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = img.width;
        canvas.height = img.height;

        ctx.drawImage(img, 0, 0);

        // Watermark settings
        ctx.font = "bold 24px Arial"; // Adjust font size and style as needed
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)"; // White with 50% opacity
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";

        // Position the watermark (e.g., bottom-right corner with some padding)
        const padding = 20;
        ctx.fillText(watermarkText, canvas.width - padding, canvas.height - padding);

        // Resolve with the data URL of the watermarked image
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = originalImageUrl;
    });
  };

  const generateImage = async () => {
    if (!prompt) return alert("Please enter a prompt!");
    if (loading) return;

    setLoading(true);
    setImageUrl(null);

    try {
      const formData = new FormData();
      formData.append("prompt", prompt);

      const response = await fetch("https://clipdrop-api.co/text-to-image/v1", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Image generation failed");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      // Add watermark to the generated image
      const watermarkedUrl = await addWatermark(url);
      setImageUrl(watermarkedUrl);

      // Clean up the original blob URL if no longer needed
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error(error);
      alert("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      generateImage();
    }
  };

  return (
    <div>
      <div className="app">
        <h1>AI Image Generator</h1>

        <div className="input-container">
          <input
            type="text"
            placeholder="Describe your imagination..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyPress}
            className="prompt-input"
          />

          <button
            onClick={generateImage}
            disabled={loading}
            className="generate-btn"
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>

        {loading && (
          <div className="loading-container">
            <p className="loading-text">Creating your masterpiece...</p>
          </div>
        )}

        {imageUrl && (
          <div className="image-result">
            <div className="image-wrapper">
              <img src={imageUrl} alt="AI generated result" />
            </div>
            <button
              className="download-btn"
              onClick={() => {
                const link = document.createElement("a");
                link.href = imageUrl;
                link.download = "ai-artwork.png";
                link.click();
              }}
            >
              Download Image
            </button>
          </div>
        )}
      </div>

      <footer style={{ padding: "1rem", background: "#121212", color: "white", textAlign: "center" }}>© 2025 All rights reserved. Made with ❤️ by <a href="https://nazmussakib.me" style={{ color: "#25d366", textDecoration: "none" }} target="_blank" rel="noopener noreferrer">Nazmus Sakib</a></footer>
    </div>
  );
}

export default App;