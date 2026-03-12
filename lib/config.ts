import fs from 'fs';
import path from 'path';

export interface CampaignTargeting {
  age_range: {
    min: number;
    max: number;
  };
  interests: string[];
  behaviors: string[];
  custom_audiences: string[];
}

export interface CampaignSettings {
  auto_publish: boolean;
  budget_optimization: boolean;
  daily_budget?: number;
  bid_strategy?: string;
  targeting: CampaignTargeting;
  placements: string[];
  optimization_goal: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  meta_api_version: string;
  settings: CampaignSettings;
  created_at: string;
  updated_at: string;
}

export interface CampaignConfig {
  active_campaign: string;
  campaigns: Record<string, Campaign>;
}

let cachedConfig: CampaignConfig | null = null;

export function loadCampaignConfig(): CampaignConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const configPath = path.join(process.cwd(), 'config', 'campaigns.json');
  
  try {
    const configData = fs.readFileSync(configPath, 'utf-8');
    cachedConfig = JSON.parse(configData);
    return cachedConfig!;
  } catch (error) {
    console.error('Failed to load campaign config:', error);
    throw new Error('Campaign configuration not found or invalid');
  }
}

export function getActiveCampaign(): Campaign {
  const config = loadCampaignConfig();
  const activeCampaignId = config.active_campaign;
  
  if (!config.campaigns[activeCampaignId]) {
    throw new Error(`Active campaign '${activeCampaignId}' not found in configuration`);
  }
  
  return config.campaigns[activeCampaignId];
}

export function getCampaignById(campaignId: string): Campaign | null {
  const config = loadCampaignConfig();
  return config.campaigns[campaignId] || null;
}

export function getAllCampaigns(): Campaign[] {
  const config = loadCampaignConfig();
  return Object.values(config.campaigns);
}

export function setActiveCampaign(campaignId: string): void {
  const config = loadCampaignConfig();
  
  if (!config.campaigns[campaignId]) {
    throw new Error(`Campaign '${campaignId}' not found in configuration`);
  }
  
  config.active_campaign = campaignId;
  cachedConfig = config;
  
  // Update the config file
  const configPath = path.join(process.cwd(), 'config', 'campaigns.json');
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

export function refreshConfig(): void {
  cachedConfig = null;
}