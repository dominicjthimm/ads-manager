import { NextRequest, NextResponse } from 'next/server';
import { createMetaCampaign } from '@/services/metaCampaignService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      objective,
      status = 'PAUSED',
      budget_amount,
      budget_type = 'DAILY',
      bid_strategy,
      ad_account_id,
      use_active_config = true,
      campaign_config_id
    } = body;

    // Validation
    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Campaign name is required' },
        { status: 400 }
      );
    }

    if (!ad_account_id) {
      return NextResponse.json(
        { success: false, error: 'Ad account ID is required' },
        { status: 400 }
      );
    }

    if (!objective) {
      return NextResponse.json(
        { success: false, error: 'Campaign objective is required' },
        { status: 400 }
      );
    }

    const campaignData = {
      name,
      objective,
      status,
      budget_amount,
      budget_type,
      bid_strategy,
      ad_account_id,
      use_active_config,
      campaign_config_id
    };

    const result = await createMetaCampaign(campaignData);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error creating Meta campaign:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to create campaign';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}