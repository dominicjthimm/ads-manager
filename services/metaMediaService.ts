export interface UploadMediaRequest {
  imageBuffer: Buffer;
  filename: string;
  ad_account_id: string;
}

export interface MetaMediaResponse {
  id: string;
  name: string;
  url?: string;
  image_hash?: string;
  created_time: string;
}

export async function uploadMediaToMeta(data: UploadMediaRequest): Promise<MetaMediaResponse> {
  try {
    if (!process.env.META_ACCESS_TOKEN) {
      throw new Error('META_ACCESS_TOKEN environment variable is required');
    }

    // First, upload the image as an ad image to get the hash
    const imageHash = await uploadAdImageForHash(data.imageBuffer, data.ad_account_id);
    
    // Then create a reusable ad creative using the image hash
    const creativeResponse = await createAdCreativeWithImage(imageHash, data.filename, data.ad_account_id);
    
    return {
      id: creativeResponse.id,
      name: data.filename,
      image_hash: imageHash,
      created_time: new Date().toISOString()
    };

  } catch (error) {
    console.error('Error uploading media to Meta:', error);
    if (error instanceof Error) {
      throw new Error(`Media upload failed: ${error.message}`);
    }
    throw new Error('Media upload failed: Unknown error');
  }
}

async function uploadAdImageForHash(imageBuffer: Buffer, adAccountId: string): Promise<string> {
  try {
    const url = `https://graph.facebook.com/v21.0/act_${adAccountId}/adimages`;
    
    // Create form data for image upload
    const formData = new FormData();
    formData.append('access_token', process.env.META_ACCESS_TOKEN!);
    formData.append('filename', new Blob([new Uint8Array(imageBuffer)], { type: 'image/jpeg' }), 'ad_image.jpg');

    console.log('Uploading image to Meta Ad Images API...');

    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Meta Ad Image Upload Error:', responseData);
      throw new Error(`Meta API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    console.log('Meta Ad Image Upload Response:', responseData);

    // Extract image hash from response
    const imageHash = Object.keys(responseData.images)[0];
    if (!imageHash) {
      throw new Error('No image hash received from Meta API');
    }

    return responseData.images[imageHash].hash;

  } catch (error) {
    console.error('Error uploading ad image:', error);
    throw error;
  }
}

async function createAdCreativeWithImage(imageHash: string, filename: string, adAccountId: string): Promise<{ id: string }> {
  try {
    const url = `https://graph.facebook.com/v21.0/act_${adAccountId}/adcreatives`;
    
    const requestBody = {
      name: `Creative - ${filename}`,
      object_story_spec: {
        page_id: process.env.META_PAGE_ID,
        link_data: {
          image_hash: imageHash,
          link: 'https://forvya.com',
          name: 'Forvya - Personal Training in Berlin',
          description: 'Small Group Training mit maximaler Aufmerksamkeit',
          call_to_action: {
            type: 'LEARN_MORE',
            value: {
              link: 'https://forvya.com'
            }
          }
        }
      },
      access_token: process.env.META_ACCESS_TOKEN
    };

    console.log('Creating ad creative with image hash:', imageHash);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Meta Ad Creative Creation Error:', responseData);
      throw new Error(`Meta API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    console.log('Meta Ad Creative Response:', responseData);

    return {
      id: responseData.id
    };

  } catch (error) {
    console.error('Error creating ad creative:', error);
    throw error;
  }
}

export async function getAdAccountMedia(adAccountId: string): Promise<MetaMediaResponse[]> {
  try {
    if (!process.env.META_ACCESS_TOKEN) {
      throw new Error('META_ACCESS_TOKEN environment variable is required');
    }

    const url = `https://graph.facebook.com/v21.0/act_${adAccountId}/adcreatives`;
    const params = new URLSearchParams({
      fields: 'id,name,object_story_spec,thumbnail_url',
      limit: '50',
      access_token: process.env.META_ACCESS_TOKEN
    });

    console.log('Getting ad account media from:', `${url}?${params.toString()}`);

    const response = await fetch(`${url}?${params.toString()}`);
    const responseData = await response.json();

    if (!response.ok) {
      console.error('Meta Get Media API Error:', responseData);
      throw new Error(`Meta API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    console.log('Meta Get Media Response:', responseData);

    return responseData.data.map((creative: any) => ({
      id: creative.id,
      name: creative.name,
      url: creative.thumbnail_url,
      created_time: new Date().toISOString()
    }));

  } catch (error) {
    console.error('Error getting ad account media:', error);
    if (error instanceof Error) {
      throw new Error(`Get media failed: ${error.message}`);
    }
    throw new Error('Get media failed: Unknown error');
  }
}