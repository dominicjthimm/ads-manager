import { NextRequest, NextResponse } from 'next/server';
import { createMetaAdSet } from '@/services/metaAdSetService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      campaign_id,
      name,
      targeting,
      daily_budget,
      bid_strategy,
      optimization_goal,
      billing_event,
      status
    } = body;

    // Validation
    if (!campaign_id) {
      return NextResponse.json(
        { success: false, error: 'Campaign ID is required' },
        { status: 400 }
      );
    }

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Ad set name is required' },
        { status: 400 }
      );
    }

    const adSetData = {
      campaign_id,
      name,
      targeting,
      daily_budget,
      bid_strategy,
      optimization_goal,
      billing_event,
      status
    };

    const result = await createMetaAdSet(adSetData);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error creating Meta ad set:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to create ad set';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}