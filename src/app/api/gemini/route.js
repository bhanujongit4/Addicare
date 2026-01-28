import { GoogleGenAI } from "@google/genai"; // New package name
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { prompt } = await request.json();

    // 1. Validation for the user input
    if (!prompt) {
      return NextResponse.json({ message: 'Prompt is required' }, { status: 400 });
    }

    // 2. Initialize with the new SDK naming
    const client = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });
    
    // 3. Robust API Key Check (The "New Key" Guard)
    // We attempt to list models to verify the key is active and valid 
    // before we waste tokens or wait for a generation timeout.
    try {
      await client.models.list(); 
    } catch (authError) {
      console.error('API Key Validation Failed:', authError.message);
      return NextResponse.json({ 
        message: 'Invalid or restricted API key. Please check your Google AI Studio credentials.',
        error: authError.message 
      }, { status: 401 });
    }

    // 4. Targeted Model: Using "gemini-2.5-flash" 
    // (You can also use "gemini-3-flash" if you want the 2026 flagship speed)
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });

    // 5. Clean text extraction
    const outputText = response.text;

    return NextResponse.json({ output: outputText });

  } catch (error) {
    console.error('System Error:', error);
    
    // Specific handling for common "New Key" issues like Quotas or Permissions
    const status = error.code === 'PERMISSION_DENIED' ? 403 : 500;
    
    return NextResponse.json({ 
      message: 'The AI system encountered an error.',
      details: error.message 
    }, { status });
  }
}
