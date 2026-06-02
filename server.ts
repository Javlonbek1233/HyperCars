import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini Client safely
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      })
    : null;

  // AI advisor endpoint
  app.post("/api/ai-advisor", async (req, res) => {
    try {
      const { prompt, chatHistory } = req.body;

      if (!ai) {
        return res.status(500).json({
          error: "Gemini API key is not configured in Secrets. Please add it to Server Secrets.",
        });
      }

      // Format chat history correctly for the Google GenAI SDK
      const contents = [];
      if (chatHistory && chatHistory.length > 0) {
        for (const msg of chatHistory) {
          contents.push({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }],
          });
        }
      }
      contents.push({
        role: "user",
        parts: [{ text: prompt }],
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction:
            "You are the HyperCars AI Advisor, an elite, futuristic automotive concierge with absolute mastery over supercars, hypercars, aerodynamics, propulsion technologies (V12 hybrid, quad-turbo, quad-motor electric, hydrogen-jet thrust), racetrack physics, and racing lines. You speak with premium assurance, technical authority, and passion. Assist the customer in selecting their virtual hypercar, analyzing track aerodynamics, configuring paint/materials, simulating racing telemetry, or defining next-generation performance metrics. Use precise technical facts, structure your replies beautifully, and sound incredibly elite.",
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini Advisor Error:", error);
      res.status(500).json({ error: error.message || "Propulsion core failure. Advisor currently offline." });
    }
  });

  // Handle Vite middleware in Dev vs Static files in Prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[HyperCars Core Engine] Operational at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[HyperCars Core Error] Ignition failure:", err);
});
