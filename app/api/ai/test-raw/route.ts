import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      throw new Error('GOOGLE_GEMINI_API_KEY environment variable is required');
    }

    const prompt = `
Create a German fitness ad for Forvya similar to "Beim Training lachen" (laughing during training).

Create ONE ad in JSON format:
{
  "title": "Short catchy title (max 30 characters)",  
  "body": "Compelling ad text (max 100 characters)",
  "call_to_action": "LEARN_MORE"
}

Focus on the joy and fun of group training.`;

    const url = `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash-lite:streamGenerateContent?key=${process.env.GOOGLE_GEMINI_API_KEY}`;

    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: prompt
            }
          ]
        }
      ]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(`Vertex AI API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    // Extract raw text from streaming response
    let generatedText = '';
    if (Array.isArray(responseData)) {
      for (const chunk of responseData) {
        if (chunk.candidates?.[0]?.content?.parts?.[0]?.text) {
          generatedText += chunk.candidates[0].content.parts[0].text;
        }
      }
    }

    return NextResponse.json({
      success: true,
      raw_response: responseData,
      generated_text: generatedText,
      text_length: generatedText.length
    });

  } catch (error) {
    console.error('Error in test raw AI:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to test AI';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}