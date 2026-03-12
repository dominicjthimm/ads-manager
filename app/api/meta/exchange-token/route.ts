import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();
    
    if (!code) {
      return NextResponse.json(
        { success: false, error: 'Authorization code is required' },
        { status: 400 }
      );
    }

    const appId = process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;
    const redirectUri = `${request.nextUrl.origin}/token-helper`;

    if (!appId || !appSecret) {
      return NextResponse.json(
        { success: false, error: 'Missing Meta app credentials' },
        { status: 500 }
      );
    }

    // Exchange authorization code for access token
    const tokenUrl = 'https://graph.facebook.com/v21.0/oauth/access_token';
    const params = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: redirectUri,
      code: code
    });

    console.log('Exchanging code for token with params:', {
      client_id: appId,
      redirect_uri: redirectUri,
      code: code.substring(0, 20) + '...'
    });

    const response = await fetch(`${tokenUrl}?${params.toString()}`, {
      method: 'GET'
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Token exchange failed:', data);
      return NextResponse.json({
        success: false,
        error: data.error?.message || 'Failed to exchange token',
        details: data
      });
    }

    console.log('Token exchange successful');

    // Optionally get a long-lived token
    const longLivedTokenUrl = 'https://graph.facebook.com/v21.0/oauth/access_token';
    const longLivedParams = new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: appId,
      client_secret: appSecret,
      fb_exchange_token: data.access_token
    });

    try {
      const longLivedResponse = await fetch(`${longLivedTokenUrl}?${longLivedParams.toString()}`);
      const longLivedData = await longLivedResponse.json();

      if (longLivedResponse.ok && longLivedData.access_token) {
        console.log('Long-lived token generated successfully');
        return NextResponse.json({
          success: true,
          access_token: longLivedData.access_token,
          token_type: longLivedData.token_type || 'bearer',
          expires_in: longLivedData.expires_in,
          is_long_lived: true
        });
      }
    } catch (longLivedError) {
      console.log('Long-lived token generation failed, using short-lived token');
    }

    // Return short-lived token if long-lived failed
    return NextResponse.json({
      success: true,
      access_token: data.access_token,
      token_type: data.token_type || 'bearer',
      expires_in: data.expires_in,
      is_long_lived: false
    });

  } catch (error) {
    console.error('Error in token exchange:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Token exchange failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}