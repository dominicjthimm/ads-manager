import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { adset_id } = body;

    if (!process.env.META_ACCESS_TOKEN) {
      throw new Error('META_ACCESS_TOKEN environment variable is required');
    }

    if (!process.env.META_PAGE_ID) {
      throw new Error('META_PAGE_ID environment variable is required');
    }

    const url = `https://graph.facebook.com/v21.0/act_2836526433223716/ads`;
    
    // Create a simple ad
    const requestBody = {
      name: "Test Forvya Ad",
      adset_id: adset_id,
      status: "PAUSED",
      creative: {
        name: "Test Creative",
        object_story_spec: {
          page_id: process.env.META_PAGE_ID,
          link_data: {
            message: "Die Qualität von Personal Training. Die Energie einer kleinen Gruppe.",
            name: "Wann hast du zuletzt beim Training gelacht?",
            link: "https://forvya.com",
            call_to_action: {
              type: "LEARN_MORE"
            }
          }
        }
      },
      access_token: process.env.META_ACCESS_TOKEN
    };

    console.log('Making Test Ad API call to:', url);
    console.log('Request body:', { ...requestBody, access_token: '[REDACTED]' });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();

    console.log('Meta Ad API Response:', responseData);

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: `Meta API Error: ${responseData.error?.message || 'Unknown error'}`,
        details: responseData
      });
    }

    return NextResponse.json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error('Error creating test ad:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}