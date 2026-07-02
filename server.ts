import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { PaperEdition, PaperSummary, PapersApiResponse } from "./src/types.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory cache
let cachedData: PapersApiResponse | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

// Helper to get formatted local date (YYYY-MM-DD)
function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Format raw string date into clean readable display
function formatReadableDate(rawDateStr: string, dayNum?: number, monthNum?: number, yearNum?: number): { formatted: string, iso: string } {
  try {
    let d: Date;
    if (dayNum && monthNum && yearNum) {
      d = new Date(yearNum, monthNum - 1, dayNum);
    } else {
      d = new Date(rawDateStr);
    }
    if (isNaN(d.getTime())) {
      return { formatted: rawDateStr, iso: getTodayIso() };
    }
    const formatted = d.toLocaleDateString("en-US", {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { formatted, iso };
  } catch {
    return { formatted: rawDateStr, iso: getTodayIso() };
  }
}

// Scrape Business Standard
async function scrapeBusinessStandard(): Promise<PaperSummary> {
  const sourceUrl = "https://www.careerswave.in/business-standard-epaper-pdf/";
  try {
    const res = await fetch(sourceUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      }
    });

    if (!res.ok) {
      throw new Error(`HTTP Error ${res.status}`);
    }

    const html = await res.text();
    const editionsMap = new Map<string, PaperEdition>();

    // 1. Table rows: <td>02-07-2026</td><td>https://drive.google.com/file/d/FILE_ID/view...</td>
    const trRegex = /<tr[^>]*>(.*?)<\/tr>/gis;
    let trMatch;
    while ((trMatch = trRegex.exec(html)) !== null) {
      const rowHtml = trMatch[1];
      const dateMatch = rowHtml.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
      const driveMatch = rowHtml.match(/https?:\/\/(?:drive\.google\.com|docs\.google\.com)\/file\/d\/([a-zA-Z0-9_-]+)/);

      if (dateMatch && driveMatch) {
        const rawDate = dateMatch[0];
        const day = parseInt(dateMatch[1], 10);
        const month = parseInt(dateMatch[2], 10);
        const year = parseInt(dateMatch[3], 10);
        const fileId = driveMatch[1];

        const { formatted, iso } = formatReadableDate(rawDate, day, month, year);

        if (!editionsMap.has(iso)) {
          editionsMap.set(iso, {
            id: `bs_${fileId}`,
            paperName: "Business Standard",
            paperSlug: "business-standard",
            rawDate,
            formattedDate: formatted,
            isoDate: iso,
            fileId,
            driveUrl: `https://drive.google.com/file/d/${fileId}/view?usp=drive_link`,
            previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
            downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
            isToday: false
          });
        }
      }
    }

    const editions = Array.from(editionsMap.values()).sort((a, b) => b.isoDate.localeCompare(a.isoDate));
    const todayIso = getTodayIso();

    if (editions.length > 0) {
      // Mark today or the most recent as isToday
      const todayMatch = editions.find(e => e.isoDate === todayIso);
      if (todayMatch) {
        todayMatch.isToday = true;
      } else {
        editions[0].isToday = true;
      }
    }

    return {
      paperSlug: "business-standard",
      paperName: "Business Standard",
      sourceUrl,
      latestEdition: editions[0] || null,
      archives: editions,
      status: "ok",
      lastFetched: new Date().toISOString()
    };
  } catch (err: any) {
    console.error("Error scraping Business Standard:", err);
    return {
      paperSlug: "business-standard",
      paperName: "Business Standard",
      sourceUrl,
      latestEdition: null,
      archives: [],
      status: "error",
      errorMessage: err.message || "Failed to fetch Business Standard editions",
      lastFetched: new Date().toISOString()
    };
  }
}

// Scrape Economic Times
async function scrapeEconomicTimes(): Promise<PaperSummary> {
  const sourceUrl = "https://www.careerswave.in/economic-times-epaper-pdf-free-download/";
  try {
    const res = await fetch(sourceUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      }
    });

    if (!res.ok) {
      throw new Error(`HTTP Error ${res.status}`);
    }

    const html = await res.text();
    const editionsMap = new Map<string, PaperEdition>();

    // Pattern: 02 July 2026 or 02-07-2026 near drive.google.com/file/d/FILE_ID
    const monthNames: Record<string, string> = {
      jan: '01', january: '01',
      feb: '02', february: '02',
      mar: '03', march: '03',
      apr: '04', april: '04',
      may: '05',
      jun: '06', june: '06',
      jul: '07', july: '07',
      aug: '08', august: '08',
      sep: '09', september: '09',
      oct: '10', october: '10',
      nov: '11', november: '11',
      dec: '12', december: '12'
    };

    // Regex matching "02 July 2026: Download ..." with link
    const blockRegex = /([0-9]{1,2})\s+([A-Za-z]{3,9})\s+([0-9]{4})[\s\S]{0,180}?https?:\/\/(?:drive\.google\.com|docs\.google\.com)\/file\/d\/([a-zA-Z0-9_-]+)/gi;

    let match;
    while ((match = blockRegex.exec(html)) !== null) {
      const day = parseInt(match[1], 10);
      const monthStr = match[2].toLowerCase();
      const year = parseInt(match[3], 10);
      const fileId = match[4];

      const monthNum = monthNames[monthStr] ? parseInt(monthNames[monthStr], 10) : 1;
      const rawDate = `${day} ${match[2]} ${year}`;

      const { formatted, iso } = formatReadableDate(rawDate, day, monthNum, year);

      if (!editionsMap.has(iso)) {
        editionsMap.set(iso, {
          id: `et_${fileId}`,
          paperName: "Economic Times",
          paperSlug: "economic-times",
          rawDate,
          formattedDate: formatted,
          isoDate: iso,
          fileId,
          driveUrl: `https://drive.google.com/file/d/${fileId}/view?usp=drive_link`,
          previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
          downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
          isToday: false
        });
      }
    }

    const editions = Array.from(editionsMap.values()).sort((a, b) => b.isoDate.localeCompare(a.isoDate));
    const todayIso = getTodayIso();

    if (editions.length > 0) {
      const todayMatch = editions.find(e => e.isoDate === todayIso);
      if (todayMatch) {
        todayMatch.isToday = true;
      } else {
        editions[0].isToday = true;
      }
    }

    return {
      paperSlug: "economic-times",
      paperName: "Economic Times",
      sourceUrl,
      latestEdition: editions[0] || null,
      archives: editions,
      status: "ok",
      lastFetched: new Date().toISOString()
    };
  } catch (err: any) {
    console.error("Error scraping Economic Times:", err);
    return {
      paperSlug: "economic-times",
      paperName: "Economic Times",
      sourceUrl,
      latestEdition: null,
      archives: [],
      status: "error",
      errorMessage: err.message || "Failed to fetch Economic Times editions",
      lastFetched: new Date().toISOString()
    };
  }
}

// Fetch all papers with cache
async function getAllPapers(forceRefresh = false): Promise<PapersApiResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedData && (now - lastFetchTime < CACHE_TTL_MS)) {
    return cachedData;
  }

  console.log("Fetching fresh newspaper data from CareersWave...");
  const [bs, et] = await Promise.all([
    scrapeBusinessStandard(),
    scrapeEconomicTimes()
  ]);

  cachedData = {
    lastUpdated: new Date().toISOString(),
    papers: {
      "business-standard": bs,
      "economic-times": et
    },
    todayIsoDate: getTodayIso()
  };

  lastFetchTime = now;
  return cachedData;
}

// API Endpoints
app.get("/api/papers", async (req, res) => {
  try {
    const force = req.query.refresh === 'true';
    const data = await getAllPapers(force);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to load papers" });
  }
});

app.get("/api/papers/refresh", async (req, res) => {
  try {
    const data = await getAllPapers(true);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to refresh papers" });
  }
});

// 1-Click direct redirect endpoint!
// Allows user to visit /api/redirect/business-standard or /api/redirect/economic-times
// and instantly get redirected to today's Google Drive ePaper PDF!
app.get("/api/redirect/:paper", async (req, res) => {
  try {
    const paperSlug = req.params.paper as 'business-standard' | 'economic-times';
    const data = await getAllPapers(false);
    const paper = data.papers[paperSlug];

    if (paper && paper.latestEdition && paper.latestEdition.driveUrl) {
      console.log(`Direct 1-click redirecting user to ${paper.paperName}: ${paper.latestEdition.driveUrl}`);
      return res.redirect(paper.latestEdition.driveUrl);
    }

    // Fallback to source URL if scraping failed
    const fallbackUrl = paperSlug === 'business-standard'
      ? "https://www.careerswave.in/business-standard-epaper-pdf/"
      : "https://www.careerswave.in/economic-times-epaper-pdf-free-download/";

    res.redirect(fallbackUrl);
  } catch (err) {
    res.redirect("https://www.careerswave.in");
  }
});

// Optional Gemini AI Briefing endpoint
app.post("/api/ai-briefing", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({ error: "Gemini API key not configured" });
    }

    const { paperName, date } = req.body;

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const prompt = `Provide a concise, motivating 3-bullet morning reading briefing for a business reader opening today's edition of ${paperName || 'the financial newspaper'} (${date || 'Today'}). Focus on key Indian economy topics to look out for in ${paperName} (such as Corporate Earnings, RBI & Monetary Policy, Markets, Startup Tech & Global Macro factors). Keep it crisp, inspiring, and professional.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ briefing: response.text });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "AI briefing failed" });
  }
});

// Start Server & Vite Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Morning Reader server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
