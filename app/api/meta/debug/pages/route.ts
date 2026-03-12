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

    // Get user's pages
    const pagesUrl = `https://graph.facebook.com/v21.0/me/accounts?access_token=${accessToken}`;
    const pagesResponse = await fetch(pagesUrl);
    const pagesData = await pagesResponse.json();

    // Get ad accounts
    const adAccountsUrl = `https://graph.facebook.com/v21.0/me/adaccounts?access_token=${accessToken}`;
    const adAccountsResponse = await fetch(adAccountsUrl);
    const adAccountsData = await adAccountsResponse.json();

    // Get business accounts
    const businessUrl = `https://graph.facebook.com/v21.0/me/businesses?access_token=${accessToken}`;
    const businessResponse = await fetch(businessUrl);
    const businessData = await businessResponse.json();

    return NextResponse.json({
      success: true,
      data: {
        pages: pagesData,
        ad_accounts: adAccountsData,
        businesses: businessData
      }
    });

  } catch (error) {
    console.error('Error fetching pages:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pages' },
      { status: 500 }
    );
  }
}