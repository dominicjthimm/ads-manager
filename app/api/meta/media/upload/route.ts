import { NextRequest, NextResponse } from 'next/server';
import { uploadMediaToMeta, getAdAccountMedia } from '@/services/metaMediaService';
import * as fs from 'fs';
import * as path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      image_path,
      filename,
      ad_account_id = '2836526433223716'
    } = body;

    if (!image_path) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'image_path is required' 
        },
        { status: 400 }
      );
    }

    // Read the image file
    const fullPath = path.resolve(image_path);
    
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Image file not found: ${image_path}` 
        },
        { status: 404 }
      );
    }

    const imageBuffer = fs.readFileSync(fullPath);
    const imageFilename = filename || path.basename(image_path);

    const result = await uploadMediaToMeta({
      imageBuffer,
      filename: imageFilename,
      ad_account_id
    });

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error in upload media endpoint:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to upload media';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ad_account_id = searchParams.get('ad_account_id') || '2836526433223716';

    const media = await getAdAccountMedia(ad_account_id);

    return NextResponse.json({
      success: true,
      data: media
    });

  } catch (error) {
    console.error('Error in get media endpoint:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to get media';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage 
      },
      { status: 500 }
    );
  }
}