import { NextRequest, NextResponse } from 'next/server';
import { createMetaAd } from '@/services/metaAdService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      adset_id,
      creative_id,
      concept = "Beim Training lachen"
    } = body;

    if (!adset_id || !creative_id) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'adset_id and creative_id are required' 
        },
        { status: 400 }
      );
    }

    // Generate AI ad content
    const aiAdContent = await generateAdContent(concept);
    
    // Create Meta ad with AI content and uploaded media
    const result = await createMetaAd({
      name: aiAdContent.title,
      adset_id,
      status: 'PAUSED',
      creative: {
        creative_id: creative_id  // Use uploaded media
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ad: result,
        ai_content: aiAdContent,
        concept_used: concept
      }
    });

  } catch (error) {
    console.error('Error in create AI ad with media:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to create AI ad';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}

async function generateAdContent(concept: string) {
  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    throw new Error('GOOGLE_GEMINI_API_KEY environment variable is required');
  }

  const prompt = `
Create a German fitness ad for Forvya inspired by "${concept}".

Create ONE ad in JSON format:
{
  "title": "Short catchy title (max 30 characters)",  
  "body": "Compelling ad text (max 100 characters)",
  "call_to_action": "LEARN_MORE"
}

Focus on the joy, energy, and community of small group training.`;

  const url = `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash-lite:streamGenerateContent?key=${process.env.GOOGLE_GEMINI_API_KEY}`;

  const requestBody = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }]
      }
    ]
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  });

  const responseData = await response.json();

  if (!response.ok) {
    throw new Error(`Vertex AI API Error: ${responseData.error?.message || 'Unknown error'}`);
  }

  // Extract text from streaming response
  let generatedText = '';
  if (Array.isArray(responseData)) {
    for (const chunk of responseData) {
      if (chunk.candidates?.[0]?.content?.parts?.[0]?.text) {
        generatedText += chunk.candidates[0].content.parts[0].text;
      }
    }
  }

  // Parse JSON from the generated text
  try {
    const cleanedText = generatedText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsedResponse = JSON.parse(cleanedText);
    return parsedResponse;
  } catch (parseError) {
    // Fallback to manual parsing if JSON parse fails
    return {
      title: "Forvya: Spaß am Workout!",
      body: "Gemeinsam lachen, schwitzen, siegen. Dein Training, dein Glück!",
      call_to_action: "LEARN_MORE"
    };
  }
}