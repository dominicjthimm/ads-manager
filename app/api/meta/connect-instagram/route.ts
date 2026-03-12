import { NextRequest, NextResponse } from 'next/server';
import { connectInstagramToPage, getInstagramAccountInfo, getPageInstagramAccounts } from '@/services/metaInstagramService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      page_id,
      instagram_account_id,
      instagram_username
    } = body;

    if (!page_id || !instagram_account_id) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'page_id and instagram_account_id are required' 
        },
        { status: 400 }
      );
    }

    // First, get Instagram account info to verify it exists
    const instagramInfo = await getInstagramAccountInfo(instagram_account_id);

    // Connect Instagram account to page
    const connectionResult = await connectInstagramToPage({
      page_id,
      instagram_account_id,
      instagram_username: instagram_username || instagramInfo.username
    });

    return NextResponse.json({
      success: true,
      data: {
        ...connectionResult,
        instagram_info: instagramInfo
      }
    });

  } catch (error) {
    console.error('Error in connect-instagram endpoint:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to connect Instagram account';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}

// GET endpoint to check current Instagram connections
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page_id = searchParams.get('page_id');

    if (!page_id) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'page_id parameter is required' 
        },
        { status: 400 }
      );
    }

    const instagramAccounts = await getPageInstagramAccounts(page_id);

    return NextResponse.json({
      success: true,
      data: {
        page_id,
        instagram_accounts: instagramAccounts,
        connected_count: instagramAccounts.length
      }
    });

  } catch (error) {
    console.error('Error in get Instagram connections endpoint:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to get Instagram connections';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}