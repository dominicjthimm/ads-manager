export interface CreateAdSetRequest {
  campaign_id: string;
  name: string;
  targeting?: {
    geo_locations?: {
      cities?: Array<{
        key: string;
        name: string;
        country_code: string;
      }>;
    };
    age_min?: number;
    age_max?: number;
    genders?: number[];
  };
  daily_budget?: number;
  bid_strategy?: string;
  optimization_goal?: string;
  billing_event?: string;
  status?: string;
}

export interface MetaAdSetResponse {
  id: string;
  name: string;
  campaign_id: string;
  daily_budget: number;
  targeting: any;
  status: string;
  created_time: string;
}

export async function createMetaAdSet(data: CreateAdSetRequest): Promise<MetaAdSetResponse> {
  try {
    if (!process.env.META_ACCESS_TOKEN) {
      throw new Error('META_ACCESS_TOKEN environment variable is required');
    }

    const url = `https://graph.facebook.com/v21.0/act_2836526433223716/adsets`;
    
    // Prepare the request body for Meta API - no budget since campaign has one
    const requestBody: any = {
      name: data.name,
      campaign_id: data.campaign_id,
      bid_strategy: data.bid_strategy || 'LOWEST_COST_WITHOUT_CAP',
      optimization_goal: data.optimization_goal || 'OUTCOME_CONVERSIONS',
      billing_event: data.billing_event || 'IMPRESSIONS',
      status: data.status || 'PAUSED',
      access_token: process.env.META_ACCESS_TOKEN
    };

    // Add Berlin targeting
    if (data.targeting?.geo_locations?.cities) {
      requestBody.targeting = {
        geo_locations: {
          cities: data.targeting.geo_locations.cities
        }
      };
    } else {
      // Default Berlin targeting
      requestBody.targeting = {
        geo_locations: {
          cities: [
            {
              key: "2950159",
              name: "Berlin",
              country_code: "DE"
            }
          ]
        }
      };
    }

    // Add age and gender targeting if provided
    if (data.targeting?.age_min) {
      requestBody.targeting.age_min = data.targeting.age_min;
    }
    if (data.targeting?.age_max) {
      requestBody.targeting.age_max = data.targeting.age_max;
    }
    if (data.targeting?.genders) {
      requestBody.targeting.genders = data.targeting.genders;
    }

    console.log('Making Meta Ad Set API call to:', url);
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
      console.error('Meta Ad Set API Error:', responseData);
      throw new Error(`Meta API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    console.log('Meta Ad Set API Response:', responseData);

    return {
      id: responseData.id,
      name: data.name,
      campaign_id: data.campaign_id,
      daily_budget: data.daily_budget || 20,
      targeting: requestBody.targeting,
      status: data.status || 'PAUSED',
      created_time: new Date().toISOString()
    };

  } catch (error) {
    console.error('Error creating Meta ad set:', error);
    if (error instanceof Error) {
      throw new Error(`Meta Ad Set creation failed: ${error.message}`);
    }
    throw new Error('Meta Ad Set creation failed: Unknown error');
  }
}