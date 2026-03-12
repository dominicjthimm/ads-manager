import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const accessToken = process.env.META_ACCESS_TOKEN;
    const appId = process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;
    
    // Check environment variables
    const envCheck = {
      META_ACCESS_TOKEN: !!accessToken,
      META_APP_ID: !!appId,
      META_APP_SECRET: !!appSecret
    };

    if (!accessToken || !appId || !appSecret) {
      return NextResponse.json({
        success: false,
        error: 'Missing required environment variables',
        env_check: envCheck,
        instructions: {
          message: 'Please ensure all Meta API credentials are set in .env.local',
          required_vars: ['META_ACCESS_TOKEN', 'META_APP_ID', 'META_APP_SECRET'],
          token_generation: 'Generate a new access token from Meta Business Manager > System Users or Meta for Developers'
        }
      });
    }

    // Test basic API connectivity
    console.log('Testing Meta API connectivity...');
    
    // Test 1: Basic "me" endpoint
    const meUrl = `https://graph.facebook.com/v21.0/me?access_token=${accessToken}`;
    const meResponse = await fetch(meUrl);
    const meData = await meResponse.json();
    
    let testResults: any = {
      basic_api_call: {
        success: meResponse.ok,
        status: meResponse.status,
        data: meData
      }
    };

    // Test 2: Check ad account access
    const adAccountId = '2836526433223716';
    const adAccountUrl = `https://graph.facebook.com/v21.0/act_${adAccountId}?access_token=${accessToken}`;
    
    try {
      const adAccountResponse = await fetch(adAccountUrl);
      const adAccountData = await adAccountResponse.json();
      
      testResults.ad_account_access = {
        success: adAccountResponse.ok,
        status: adAccountResponse.status,
        data: adAccountData,
        account_id: adAccountId
      };
    } catch (error) {
      testResults.ad_account_access = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }

    // Test 3: Check permissions
    const permissionsUrl = `https://graph.facebook.com/v21.0/me/permissions?access_token=${accessToken}`;
    
    try {
      const permissionsResponse = await fetch(permissionsUrl);
      const permissionsData = await permissionsResponse.json();
      
      testResults.permissions_check = {
        success: permissionsResponse.ok,
        status: permissionsResponse.status,
        data: permissionsData
      };
    } catch (error) {
      testResults.permissions_check = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }

    // Overall success assessment
    const overallSuccess = testResults.basic_api_call.success && 
                          testResults.ad_account_access.success;

    return NextResponse.json({
      success: overallSuccess,
      env_check: envCheck,
      test_results: testResults,
      recommendations: !overallSuccess ? {
        token_issues: !testResults.basic_api_call.success ? 'Access token appears to be invalid or expired' : null,
        account_issues: !testResults.ad_account_access.success ? `Cannot access ad account ${adAccountId}. Check if token has ads management permissions and access to this account.` : null,
        next_steps: [
          'Verify the access token is valid and not expired',
          'Ensure the token has ads_management permissions',
          'Check if the user/app has access to the specified ad account',
          'Consider generating a new long-lived token'
        ]
      } : null
    });

  } catch (error) {
    console.error('Error testing Meta API connection:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to test connection',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}