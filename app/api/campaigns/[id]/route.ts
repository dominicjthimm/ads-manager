import { NextRequest, NextResponse } from 'next/server';
import { getCampaignById } from '@/lib/config';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const campaign = getCampaignById(id);
    
    if (!campaign) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Campaign not found' 
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: campaign
    });
  } catch (error) {
    console.error('Error fetching campaign:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch campaign' 
      },
      { status: 500 }
    );
  }
}