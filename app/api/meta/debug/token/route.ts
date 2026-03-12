import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const accessToken = process.env.META_ACCESS_TOKEN;
    
    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: 'META_ACCESS_TOKEN not found in environment' },
        { status: 500 }
      );
    }

    // Validate token with Meta's debug endpoint
    const debugUrl = `https://graph.facebook.com/debug_token?input_token=${accessToken}&access_token=${accessToken}`;
    
    const response = await fetch(debugUrl);
    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: 'Token validation failed',
        details: data
      });
    }

    // Also test basic "me" endpoint
    const meUrl = `https://graph.facebook.com/me?access_token=${accessToken}`;
    const meResponse = await fetch(meUrl);
    const meData = await meResponse.json();

    return NextResponse.json({
      success: true,
      data: {
        debug_info: data,
        user_info: meData,
        token_valid: response.ok && meResponse.ok
      }
    });

  } catch (error) {
    console.error('Error validating token:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to validate token' },
      { status: 500 }
    );
  }
}