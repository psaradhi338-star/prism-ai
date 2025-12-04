import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, context } = body;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
      Analyze the text below for a "${context}" context.
      Return the result in this EXACT JSON structure. Do not change the keys.

      {
        "profile": {
          "match_score": 85, 
          "archetype_name": "The Perfectionist",
          "disc_type": "High C",
          "summary": "2 sentences on their psychology."
        },
        "playbook": {
          "warnings": ["Warning 1", "Warning 2"]
        },
        "timeline": [
          { "label": "First Meeting", "description": "What to expect..." },
          { "label": "3 Months", "description": "How trust builds..." },
          { "label": "Long Term", "description": "Long term dynamic..." }
        ],
        "predictions": [
          { "title": "Strategy 1", "subtext": "Why this works", "winningScript": "What to say" },
          { "title": "Strategy 2", "subtext": "Why this works", "winningScript": "What to say" },
          { "title": "Strategy 3", "subtext": "Why this works", "winningScript": "What to say" }
        ]
      }

      TEXT TO ANALYZE:
      "${text}"
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let jsonString = response.text();

    // 1. Clean Markdown if present (Gemini sometimes adds ```json ... ```)
    jsonString = jsonString.replace(/```json/g, "").replace(/```/g, "").trim();

    let data;
    try {
      data = JSON.parse(jsonString);
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      // Return a safe fallback so the app doesn't crash
      return NextResponse.json({
        profile: { summary: "Error parsing AI response.", match_score: 0 },
        timeline: [],
        predictions: [],
        playbook: { warnings: [] }
      });
    }

    // --- ROBUST SANITIZATION ---
    // Ensure 'timeline' is ALWAYS an array to prevent "map is not a function" errors
    let safeTimeline = [];
    if (Array.isArray(data.timeline)) {
      safeTimeline = data.timeline;
    } else if (typeof data.timeline === 'object' && data.timeline !== null) {
      // If it's an object, try to extract known keys or just convert values
      const old = data.timeline;
      safeTimeline = [
        { label: "First Meeting", description: old.firstMeeting || old.FirstMeeting || "Details in summary." },
        { label: "3 Months", description: old.threeMonths || old.ThreeMonths || "Details in summary." },
        { label: "Long Term", description: old.longTerm || old.LongTerm || "Details in summary." }
      ];
    }

    // Reconstruct the final response to ensure all expected keys exist
    const safeData = {
      profile: {
        match_score: data.profile?.match_score || 0,
        archetype_name: data.profile?.archetype_name || "Unknown",
        disc_type: data.profile?.disc_type || "Analysis Pending",
        summary: data.profile?.summary || "No summary provided."
      },
      playbook: {
        warnings: Array.isArray(data.playbook?.warnings) ? data.playbook.warnings : []
      },
      timeline: safeTimeline, // Uses our safe array
      predictions: Array.isArray(data.predictions) ? data.predictions : []
    };

    return NextResponse.json(safeData);

  } catch (error) {
    console.error("Analysis Error:", error);
    return NextResponse.json({ error: "Failed to analyze" }, { status: 500 });
  }
}