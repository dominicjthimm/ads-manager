export interface GenerateAdRequest {
  business_type?: string;
  target_audience?: string;
  campaign_goal?: string;
  tone?: string;
  language?: string;
  brand_name?: string;
  key_benefits?: string[];
  call_to_action?: string;
  max_title_length?: number;
  max_body_length?: number;
}

export interface GeneratedAd {
  title: string;
  body: string;
  call_to_action: string;
  reasoning?: string;
}

export interface GenerateAdResponse {
  ads: GeneratedAd[];
  prompt_used: string;
  model: string;
}

export async function generateAdsWithGemini(request: GenerateAdRequest): Promise<GenerateAdResponse> {
  try {
    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      throw new Error('GOOGLE_GEMINI_API_KEY environment variable is required');
    }

    // Set defaults based on Forvya's business
    const {
      business_type = "Fitness Studio / Small Group Training",
      target_audience = "Fitness enthusiasts in Berlin",
      campaign_goal = "Generate leads for small group fitness training",
      tone = "Motivational, friendly, authentic",
      language = "German",
      brand_name = "Forvya",
      key_benefits = [
        "Personal Training Qualität",
        "Small Group Energy", 
        "Maximale Aufmerksamkeit",
        "CrossFit und Hyrox Training",
        "Sechs Personen, zwei Coaches"
      ],
      call_to_action = "LEARN_MORE",
      max_title_length = 40,
      max_body_length = 125
    } = request;

    // Create a comprehensive prompt for ad generation
    const prompt = `
Du bist ein erfahrener Social Media Marketing-Experte für Fitness-Studios. Erstelle 3 verschiedene Facebook/Instagram Ads für "${brand_name}".

BUSINESS CONTEXT:
- Typ: ${business_type}
- Zielgruppe: ${target_audience}
- Ziel: ${campaign_goal}
- Tonalität: ${tone}
- Sprache: ${language}

BRAND BENEFITS:
${key_benefits.map(benefit => `- ${benefit}`).join('\n')}

REQUIREMENTS:
- Titel: Maximum ${max_title_length} Zeichen
- Text: Maximum ${max_body_length} Zeichen  
- Call-to-Action: ${call_to_action}
- Verwende authentische, motivierende Sprache
- Fokussiere auf emotionale Benefits
- Stelle Fragen oder verwende Power-Statements
- Berücksichtige die Berlin-Zielgruppe

ERFOLGREICHE AD EXAMPLES (als Inspiration):
- "Wann hast du zuletzt beim Training gelacht?"
- "CrossFit. Hyrox. Forvya."
- "Die Energie einer Gruppe."
- "Stärker werden. Zusammen."
- "Small Group. Große Resultate."

Erstelle 3 unterschiedliche Ads im folgenden JSON-Format:
{
  "ads": [
    {
      "title": "Kurzer, einprägsamer Titel",
      "body": "Überzeugender Anzeigentext der die Benefits kommuniziert",
      "call_to_action": "${call_to_action}",
      "reasoning": "Kurze Erklärung der Strategie hinter dieser Ad"
    }
  ]
}

Die Ads sollten verschiedene Ansätze verwenden (z.B. eine fragenbasiert, eine nutzenorientiert, eine emotionsbasiert).
`;

    // Make request to Google Vertex AI API
    const response = await callVertexAI(prompt);

    return {
      ads: response.ads || [],
      prompt_used: prompt,
      model: "gemini-pro"
    };

  } catch (error) {
    console.error('Error generating ads with Gemini:', error);
    throw error;
  }
}

async function callVertexAI(prompt: string): Promise<{ ads: GeneratedAd[] }> {
  try {
    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      throw new Error('GOOGLE_GEMINI_API_KEY environment variable is required');
    }
    
    // Google Gemini API endpoint with API key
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

    console.log('Making Gemini API call to:', url.replace(process.env.GOOGLE_GEMINI_API_KEY, '[API_KEY_REDACTED]'));
    console.log('Request body:', requestBody);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Vertex AI API Error:', responseData);
      throw new Error(`Vertex AI API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    console.log('Vertex AI API Response:', responseData);

    // Handle streaming response - responseData is an array of chunks
    let generatedText = '';
    
    if (Array.isArray(responseData)) {
      // Combine all chunks to get the full response
      for (const chunk of responseData) {
        if (chunk.candidates?.[0]?.content?.parts?.[0]?.text) {
          generatedText += chunk.candidates[0].content.parts[0].text;
        }
      }
    } else {
      // Single response format
      generatedText = responseData.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }
    
    if (!generatedText) {
      throw new Error('No generated text received from Vertex AI');
    }

    // Try to parse the JSON response
    try {
      // Clean the response text (remove markdown formatting if present)
      const cleanedText = generatedText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsedResponse = JSON.parse(cleanedText);
      
      return {
        ads: parsedResponse.ads || []
      };
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      console.log('Raw AI response:', generatedText);
      
      // Fallback: create a simple ad from the text
      return {
        ads: [
          {
            title: "AI-Generated Ad",
            body: generatedText.substring(0, 120) + (generatedText.length > 120 ? '...' : ''),
            call_to_action: "LEARN_MORE",
            reasoning: "Fallback ad created from AI response"
          }
        ]
      };
    }

  } catch (error) {
    console.error('Error calling Vertex AI:', error);
    if (error instanceof Error) {
      throw new Error(`Vertex AI call failed: ${error.message}`);
    }
    throw new Error('Vertex AI call failed: Unknown error');
  }
}