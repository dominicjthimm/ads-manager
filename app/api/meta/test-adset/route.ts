import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { campaign_id } = body;

    if (!process.env.META_ACCESS_TOKEN) {
      throw new Error('META_ACCESS_TOKEN environment variable is required');
    }

    const url = `https://graph.facebook.com/v21.0/act_2836526433223716/adsets`;
    
    // Minimal ad set parameters - no budget since campaign has one
    const requestBody = {
      name: "Test Berlin Ad Set",
      campaign_id: campaign_id,
      billing_event: "IMPRESSIONS",
      optimization_goal: "REACH",
      status: "PAUSED",
      targeting: {
        geo_locations: {
          cities: [
            {
              key: "2950159",
              name: "Berlin",
              country_code: "DE"
            }
          ]
        }
      },
      access_token: process.env.META_ACCESS_TOKEN
    };

    console.log('Making Test Ad Set API call to:', url);
    console.log('Request body:', { ...requestBody, access_token: '[REDACTED]' });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();

    console.log('Meta Ad Set API Response:', responseData);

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
    console.error('Error creating test ad set:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}