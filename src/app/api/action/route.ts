import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { action, profileData, customPrompt } = await req.json();

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    let systemInstruction = "";

    // 1. Define the strategy based on the button clicked
    if (action === "rejection_email") {
      systemInstruction = "You are an empathetic HR Assistant. Write a polite, professional rejection email. Use the Candidate's analysis to give a specific, constructive reason why they aren't a fit (e.g., mismatched work style), but praise their strengths. Keep it under 150 words.";
    } else if (action === "interview_questions") {
      systemInstruction = "You are a Hiring Manager. Generate 5 challenging, behavioral interview questions specifically designed to test this candidate's weaknesses (identified in the analysis). Do not ask generic questions. Ask about specific risks in their profile.";
    } else if (action === "custom") {
      systemInstruction = "You are an expert AI Consultant. Answer the user's specific request based on the personality profile provided.";
    }

    // 2. Build the prompt using the profile data context
    const prompt = `
      ${systemInstruction}

      CONTEXT - THE PROFILE:
      Archetype: ${profileData.profile?.archetype_name || "Unknown"}
      Summary: ${profileData.profile?.summary || "No summary"}
      Warnings: ${profileData.playbook?.warnings?.join(", ") || "None"}

      USER REQUEST: ${customPrompt || "Execute the specific action defined above."}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ result: text });

  } catch (error) {
    console.error("Action API Error:", error);
    return NextResponse.json({ error: "AI Failed" }, { status: 500 });
  }
}