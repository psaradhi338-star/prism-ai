const { GoogleGenerativeAI } = require("@google/generative-ai");

// PASTE YOUR KEY HERE
const API_KEY = "AIzaSyCExTz6s9VFQt-XbZa9y_TLWtQvKaTM784"; 

const genAI = new GoogleGenerativeAI(API_KEY);

async function listModels() {
  try {
    console.log("🔍 Checking available models...");
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
    const data = await response.json();

    if (data.error) {
      console.error("❌ API Error:", data.error.message);
      return;
    }

    console.log("\n✅ AVAILABLE MODELS:");
    (data.models || []).forEach(m => {
       if (m.supportedGenerationMethods.includes("generateContent")) {
         console.log(`- ${m.name.replace("models/", "")}`);
       }
    });

  } catch (error) {
    console.error("❌ Script Failed:", error);
  }
}

listModels();