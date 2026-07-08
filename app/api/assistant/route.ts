import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 });
    }

    // Format messages for Gemini
    const contents = messages.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({ 
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: "You are the Nexus Assistant, a helpful AI guide for Nexusbank. You help users understand their finances, explain banking features, and provide financial insights. Keep your responses professional, concise, and friendly. You have access to user data like transactions and balances in a real banking context."
      }
    });

    const text = response.text || "I'm sorry, I couldn't generate a response.";

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Assistant Error:", error);
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 });
  }
}
