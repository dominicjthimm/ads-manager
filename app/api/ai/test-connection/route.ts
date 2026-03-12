import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const hasToken = !!process.env.GOOGLE_VERTEX_AI_TOKEN;
    const hasProjectId = !!process.env.GOOGLE_PROJECT_ID;
    const hasRegion = !!process.env.GOOGLE_REGION;

    return NextResponse.json({
      success: true,
      data: {
        vertex_ai_configured: hasToken && hasProjectId && hasRegion,
        token_present: hasToken,
        project_id_present: hasProjectId,
        region_present: hasRegion,
        next_steps: !hasToken || !hasProjectId || !hasRegion ? [
          "Set up Google Cloud Project with Vertex AI API enabled",
          "Generate proper OAuth 2.0 service account credentials",
          "Update GOOGLE_PROJECT_ID and GOOGLE_REGION in .env.local",
          "Replace GOOGLE_VERTEX_AI_TOKEN with proper service account key"
        ] : [
          "Vertex AI is configured - ready to generate ads!"
        ]
      }
    });

  } catch (error) {
    console.error('Error testing AI connection:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to test AI connection' 
      },
      { status: 500 }
    );
  }
}