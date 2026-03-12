import { NextRequest, NextResponse } from 'next/server';
import { createMetaAd } from '@/services/metaAdService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      adset_id,
      name,
      creative,
      status
    } = body;

    // Validation
    if (!adset_id) {
      return NextResponse.json(
        { success: false, error: 'Ad set ID is required' },
        { status: 400 }
      );
    }

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Ad name is required' },
        { status: 400 }
      );
    }

    if (!creative || !creative.title || !creative.body) {
      return NextResponse.json(
        { success: false, error: 'Ad creative with title and body is required' },
        { status: 400 }
      );
    }

    const adData = {
      adset_id,
      name,
      creative,
      status
    };

    const result = await createMetaAd(adData);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error creating Meta ad:', error);
    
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