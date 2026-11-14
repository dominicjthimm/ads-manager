export interface CreateAdRequest {
  adset_id: string;
  name: string;
  creative: {
    title?: string;
    body?: string;
    image_url?: string;
    image_hash?: string;
    call_to_action_type?: string;
    link_url?: string;
    instagram_actor_id?: string;
    creative_id?: string; // For using existing creatives
  };
  status?: string;
}

export interface MetaAdResponse {
  id: string;
  name: string;
  adset_id: string;
  creative: any;
  status: string;
  created_time: string;
}

export async function createMetaAd(data: CreateAdRequest): Promise<MetaAdResponse> {
  try {
    if (!process.env.META_ACCESS_TOKEN) {
      throw new Error('META_ACCESS_TOKEN environment variable is required');
    }

    const url = `https://graph.facebook.com/v21.0/act_2836526433223716/ads`;
    
    // Prepare the request body for Meta API
    const requestBody: any = {
      name: data.name,
      adset_id: data.adset_id,
      status: data.status || 'PAUSED',
      access_token: process.env.META_ACCESS_TOKEN
    };

    // Handle creative - either use existing creative ID or create new one
    if (data.creative.creative_id) {
      // Use existing creative
      requestBody.creative = {
        creative_id: data.creative.creative_id
      };
    } else {
      // Create ad creative inline
      const adCreative: any = {
        name: `${data.name} - Creative`,
        object_story_spec: {
          page_id: process.env.META_PAGE_ID,
          link_data: {
            message: data.creative.body,
            name: data.creative.title,
            link: data.creative.link_url || 'https://forvya.com',
            call_to_action: {
              type: data.creative.call_to_action_type || 'LEARN_MORE'
            }
          }
        }
      };

      // Add image if provided
      if (data.creative.image_hash) {
        adCreative.object_story_spec.link_data.image_hash = data.creative.image_hash;
      }

      requestBody.creative = adCreative;
    }

    console.log('Making Meta Ad API call to:', url);
    console.log('Request body:', { ...requestBody, access_token: '[REDACTED]' });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Meta Ad API Error:', responseData);
      throw new Error(`Meta API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    console.log('Meta Ad API Response:', responseData);

    return {
      id: responseData.id,
      name: data.name,
      adset_id: data.adset_id,
      creative: requestBody.creative,
      status: data.status || 'PAUSED',
      created_time: new Date().toISOString()
    };

  } catch (error) {
    console.error('Error creating Meta ad:', error);
    if (error instanceof Error) {
      throw new Error(`Meta Ad creation failed: ${error.message}`);
    }
    throw new Error('Meta Ad creation failed: Unknown error');
  }
}

export async function uploadAdImage(imageBuffer: Buffer, adAccountId: string): Promise<string> {
  try {
    if (!process.env.META_ACCESS_TOKEN) {
      throw new Error('META_ACCESS_TOKEN environment variable is required');
    }

    const url = `https://graph.facebook.com/v21.0/act_${adAccountId}/adimages`;
    
    // Create form data for image upload
    const formData = new FormData();
    formData.append('access_token', process.env.META_ACCESS_TOKEN);
    formData.append('filename', new Blob([new Uint8Array(imageBuffer)]), 'ad_image.jpg');

    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Meta Ad Image Upload Error:', responseData);
      throw new Error(`Meta API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    // The response contains the image hash we need for ads
    const imageHash = Object.keys(responseData.images)[0];
    return responseData.images[imageHash].hash;

  } catch (error) {
    console.error('Error uploading ad image:', error);
    if (error instanceof Error) {
      throw new Error(`Meta Ad image upload failed: ${error.message}`);
    }
    throw new Error('Meta Ad image upload failed: Unknown error');
  }
}