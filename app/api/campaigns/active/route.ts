import { NextRequest, NextResponse } from 'next/server';
import { getActiveCampaign, setActiveCampaign, getCampaignById } from '@/lib/config';

export async function GET() {
  try {
    const activeCampaign = getActiveCampaign();
    
    return NextResponse.json({
      success: true,
      data: activeCampaign
    });
  } catch (error) {
    console.error('Error fetching active campaign:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch active campaign' 
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { campaign_id } = await request.json();
    
    if (!campaign_id) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Campaign ID is required' 
        },
        { status: 400 }
      );
    }
    
    // Verify campaign exists
    const campaign = getCampaignById(campaign_id);
    if (!campaign) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Campaign not found' 
        },
        { status: 404 }
      );
    }
    
    setActiveCampaign(campaign_id);
    
    return NextResponse.json({
      success: true,
      data: {
        message: 'Active campaign updated successfully',
        active_campaign: campaign_id
      }
    });
  } catch (error) {
    console.error('Error setting active campaign:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to set active campaign' 
      },
      { status: 500 }
    );
  }
}