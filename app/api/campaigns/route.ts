import { NextRequest, NextResponse } from 'next/server';
import { getAllCampaigns, getActiveCampaign } from '@/lib/config';

export async function GET() {
  try {
    const campaigns = getAllCampaigns();
    const activeCampaign = getActiveCampaign();
    
    return NextResponse.json({
      success: true,
      data: {
        campaigns,
        active_campaign: activeCampaign.id
      }
    });
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch campaigns' 
      },
      { status: 500 }
    );
  }
}