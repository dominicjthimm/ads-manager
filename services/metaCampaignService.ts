import { getActiveCampaign, getCampaignById, Campaign } from '@/lib/config';

export interface CreateCampaignRequest {
  name: string;
  objective: string;
  status?: string;
  budget_amount?: number;
  budget_type?: string;
  bid_strategy?: string;
  ad_account_id: string;
  use_active_config?: boolean;
  campaign_config_id?: string;
}

export interface MetaCampaignResponse {
  id: string;
  name: string;
  objective: string;
  status: string;
  created_time: string;
  account_id: string;
  config_used: Campaign;
}

export async function createMetaCampaign(data: CreateCampaignRequest): Promise<MetaCampaignResponse> {
  try {
    // Get campaign configuration
    let campaignConfig: Campaign;
    
    if (data.use_active_config !== false) {
      campaignConfig = getActiveCampaign();
    } else if (data.campaign_config_id) {
      const config = getCampaignById(data.campaign_config_id);
      if (!config) {
        throw new Error(`Campaign configuration '${data.campaign_config_id}' not found`);
      }
      campaignConfig = config;
    } else {
      throw new Error('Either use_active_config must be true or campaign_config_id must be provided');
    }

    // Prepare Meta API payload
    const metaPayload = {
      name: data.name,
      objective: data.objective,
      status: data.status || 'PAUSED',
      access_token: process.env.META_ACCESS_TOKEN
    };

    // Add budget information if provided
    if (data.budget_amount) {
      Object.assign(metaPayload, {
        daily_budget: data.budget_type === 'DAILY' ? data.budget_amount * 100 : undefined,
        lifetime_budget: data.budget_type === 'LIFETIME' ? data.budget_amount * 100 : undefined
      });
    }

    // Add targeting based on campaign configuration
    if (campaignConfig.settings.targeting) {
      const targeting = {
        age_min: campaignConfig.settings.targeting.age_range.min,
        age_max: campaignConfig.settings.targeting.age_range.max,
        interests: campaignConfig.settings.targeting.interests,
        behaviors: campaignConfig.settings.targeting.behaviors,
        custom_audiences: campaignConfig.settings.targeting.custom_audiences
      };
      Object.assign(metaPayload, { targeting });
    }

    console.log('Creating Meta campaign with payload:', {
      ...metaPayload,
      access_token: '[REDACTED]'
    });

    // Call the real Meta API
    const metaResponse = await callMetaAPICreateCampaign(metaPayload, data.ad_account_id, data);

    return {
      ...metaResponse,
      config_used: campaignConfig
    };

  } catch (error) {
    console.error('Error in createMetaCampaign:', error);
    throw error;
  }
}

// Real Meta API call for creating campaigns
async function callMetaAPICreateCampaign(payload: any, adAccountId: string, data: CreateCampaignRequest): Promise<Omit<MetaCampaignResponse, 'config_used'>> {
  // Check if we have the required environment variables
  if (!process.env.META_ACCESS_TOKEN) {
    throw new Error('META_ACCESS_TOKEN environment variable is required');
  }

  const url = `https://graph.facebook.com/v21.0/act_${adAccountId}/campaigns`;
  
  // Prepare the request body for Meta API
  const requestBody: any = {
    name: payload.name,
    objective: payload.objective,
    status: payload.status,
    special_ad_categories: [], // Required parameter - empty array means no special categories
    access_token: process.env.META_ACCESS_TOKEN
  };

  // Add budget information if provided
  if (data.budget_amount) {
    if (data.budget_type === 'DAILY') {
      requestBody.daily_budget = data.budget_amount * 100; // Convert to cents
    } else {
      requestBody.lifetime_budget = data.budget_amount * 100; // Convert to cents
    }
  }

  // Add bid strategy if provided
  if (data.bid_strategy) {
    requestBody.bid_strategy = data.bid_strategy;
  }

  console.log('Making Meta API call to:', url);
  console.log('Request body:', { ...requestBody, access_token: '[REDACTED]' });

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('Meta API Error:', responseData);
      throw new Error(`Meta API Error: ${responseData.error?.message || 'Unknown error'}`);
    }

    console.log('Meta API Response:', responseData);

    // Transform Meta API response to our format
    return {
      id: responseData.id,
      name: payload.name,
      objective: payload.objective,
      status: payload.status,
      created_time: new Date().toISOString(),
      account_id: adAccountId
    };

  } catch (error) {
    console.error('Error calling Meta API:', error);
    if (error instanceof Error) {
      throw new Error(`Meta API call failed: ${error.message}`);
    }
    throw new Error('Meta API call failed: Unknown error');
  }
}

export async function getMetaCampaign(campaignId: string): Promise<MetaCampaignResponse | null> {
  try {
    // In a real implementation, this would call the Meta API
    // For now, we'll simulate the response
    console.log(`Fetching Meta campaign: ${campaignId}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return null; // Campaign not found simulation
    
  } catch (error) {
    console.error('Error fetching Meta campaign:', error);
    throw error;
  }
}

export async function updateMetaCampaign(
  campaignId: string, 
  updates: Partial<CreateCampaignRequest>
): Promise<MetaCampaignResponse> {
  try {
    console.log(`Updating Meta campaign ${campaignId} with:`, updates);
    
    // In a real implementation, this would call the Meta API
    // For now, we'll simulate the response
    await new Promise(resolve => setTimeout(resolve, 500));
    
    throw new Error('Campaign update functionality not implemented yet');
    
  } catch (error) {
    console.error('Error updating Meta campaign:', error);
    throw error;
  }
}

export async function deleteMetaCampaign(campaignId: string): Promise<{ success: boolean }> {
  try {
    console.log(`Deleting Meta campaign: ${campaignId}`);
    
    // In a real implementation, this would call the Meta API
    // For now, we'll simulate the response
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return { success: true };
    
  } catch (error) {
    console.error('Error deleting Meta campaign:', error);
    throw error;
  }
}