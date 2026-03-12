import { NextRequest, NextResponse } from 'next/server';
import { generateAdsWithGemini } from '@/services/vertexAiService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      business_type,
      target_audience,
      campaign_goal,
      tone,
      language,
      brand_name,
      key_benefits,
      call_to_action,
      max_title_length,
      max_body_length
    } = body;

    const generateRequest = {
      business_type,
      target_audience,
      campaign_goal,
      tone,
      language,
      brand_name,
      key_benefits,
      call_to_action,
      max_title_length,
      max_body_length
    };

    const result = await generateAdsWithGemini(generateRequest);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error in generate-ads endpoint:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate ads';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}

// GET endpoint for testing with default parameters
export async function GET() {
  try {
    const defaultRequest = {
      business_type: "Fitness Studio / Small Group Training",
      target_audience: "Fitness enthusiasts in Berlin",
      campaign_goal: "Generate leads for small group fitness training",
      tone: "Motivational, friendly, authentic",
      language: "German",
      brand_name: "Forvya",
      key_benefits: [
        "Personal Training Qualität",
        "Small Group Energy", 
        "Maximale Aufmerksamkeit",
        "CrossFit und Hyrox Training",
        "Sechs Personen, zwei Coaches"
      ],
      call_to_action: "LEARN_MORE",
      max_title_length: 40,
      max_body_length: 125
    };

    const result = await generateAdsWithGemini(defaultRequest);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error in generate-ads GET endpoint:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate ads';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}