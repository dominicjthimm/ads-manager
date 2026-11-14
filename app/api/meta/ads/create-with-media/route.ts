import { NextRequest, NextResponse } from 'next/server';
import { createMetaAd } from '@/services/metaAdService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      name = "Test Ad with Media",
      adset_id,
      creative_id,
      status = 'PAUSED'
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

    const result = await createMetaAd({
      name,
      adset_id,
      status,
      creative: {
        creative_id: creative_id  // Use existing creative
      }
    });

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error in create ad with media endpoint:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to create ad';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}