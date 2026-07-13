import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz5KAWq5xhhtCZz748LN7sqa4P40u1NS_iZjlRzcVbNl2sOGtYJ6WWQb2i9tVOo8PoNug/exec";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set higher body size limit for base64 image uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Proxy Endpoint to route requests to Google Apps Script safely bypassing CORS
  app.post("/api/proxy", async (req, res) => {
    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req.body),
      });

      const text = await response.text();
      try {
        const data = JSON.parse(text);
        res.json(data);
      } catch {
        res.send(text);
      }
    } catch (error: any) {
      console.error("Express proxy error:", error);
      res.status(500).json({ status: "error", message: error.message });
    }
  });

  app.get("/api/proxy", async (req, res) => {
    try {
      const url = new URL(GOOGLE_SCRIPT_URL);
      Object.keys(req.query).forEach((key) => {
        url.searchParams.append(key, req.query[key] as string);
      });

      const response = await fetch(url.toString(), {
        method: "GET",
      });

      const text = await response.text();
      try {
        const data = JSON.parse(text);
        res.json(data);
      } catch {
        res.send(text);
      }
    } catch (error: any) {
      console.error("Express proxy GET error:", error);
      res.status(500).json({ status: "error", message: error.message });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite integration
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
