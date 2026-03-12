'use client';

import { useState, useEffect } from 'react';

interface Campaign {
  id: string;
  name: string;
  description: string;
  meta_api_version: string;
  settings: {
    auto_publish: boolean;
    budget_optimization: boolean;
    targeting: {
      age_range: { min: number; max: number };
      interests: string[];
      behaviors: string[];
      custom_audiences: string[];
    };
    placements: string[];
    optimization_goal: string;
  };
  created_at: string;
  updated_at: string;
}

interface CreateCampaignData {
  name: string;
  objective: string;
  status: string;
  budget_amount: number;
  budget_type: string;
  bid_strategy: string;
  ad_account_id: string;
  use_active_config: boolean;
}

export default function AdminPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [activeCampaign, setActiveCampaign] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [createLoading, setCreateLoading] = useState(false);
  const [createCampaignData, setCreateCampaignData] = useState<CreateCampaignData>({
    name: '',
    objective: 'OUTCOME_LEADS',
    status: 'PAUSED',
    budget_amount: 20,
    budget_type: 'DAILY',
    bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
    ad_account_id: '2836526433223716',
    use_active_config: true
  });

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      const response = await fetch('/api/campaigns');
      const result = await response.json();
      
      if (result.success) {
        setCampaigns(result.data.campaigns);
        setActiveCampaign(result.data.active_campaign);
      }
    } catch (error) {
      console.error('Error loading campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const setActive = async (campaignId: string) => {
    try {
      const response = await fetch('/api/campaigns/active', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaign_id: campaignId })
      });

      const result = await response.json();
      
      if (result.success) {
        setActiveCampaign(campaignId);
      }
    } catch (error) {
      console.error('Error setting active campaign:', error);
    }
  };

  const createMetaCampaign = async () => {
    if (!createCampaignData.name || !createCampaignData.ad_account_id) {
      alert('Please fill in campaign name and ad account ID');
      return;
    }

    setCreateLoading(true);
    
    try {
      const response = await fetch('/api/meta/campaigns/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createCampaignData)
      });

      const result = await response.json();
      
      if (result.success) {
        alert(`Campaign created successfully! ID: ${result.data.id}`);
        setCreateCampaignData({
          name: '',
          objective: 'OUTCOME_LEADS',
          status: 'PAUSED',
          budget_amount: 20,
          budget_type: 'DAILY',
          bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
          ad_account_id: '2836526433223716',
          use_active_config: true
        });
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error('Error creating campaign:', error);
      alert('Failed to create campaign');
    } finally {
      setCreateLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Meta Admin Dashboard</h1>
      
      {/* Campaign Configurations */}
      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">Campaign Configurations</h2>
        <div className="grid gap-4">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className={`p-6 border rounded-lg ${
                campaign.id === activeCampaign
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-medium">{campaign.name}</h3>
                  <p className="text-gray-600 mb-2">{campaign.description}</p>
                  <div className="text-sm text-gray-500">
                    <p>Age Range: {campaign.settings.targeting.age_range.min}-{campaign.settings.targeting.age_range.max}</p>
                    <p>Optimization: {campaign.settings.optimization_goal}</p>
                    <p>Interests: {campaign.settings.targeting.interests.join(', ') || 'None'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {campaign.id === activeCampaign && (
                    <span className="bg-green-500 text-white px-3 py-1 rounded text-sm">
                      Active
                    </span>
                  )}
                  {campaign.id !== activeCampaign && (
                    <button
                      onClick={() => setActive(campaign.id)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                    >
                      Set Active
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Meta Campaign */}
      <div className="border-t pt-12">
        <h2 className="text-2xl font-semibold mb-4">Create Meta Campaign</h2>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Campaign Name</label>
            <input
              type="text"
              value={createCampaignData.name}
              onChange={(e) => setCreateCampaignData({
                ...createCampaignData,
                name: e.target.value
              })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="Enter campaign name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Ad Account ID</label>
            <input
              type="text"
              value={createCampaignData.ad_account_id}
              onChange={(e) => setCreateCampaignData({
                ...createCampaignData,
                ad_account_id: e.target.value
              })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="act_1234567890"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Objective</label>
            <select
              value={createCampaignData.objective}
              onChange={(e) => setCreateCampaignData({
                ...createCampaignData,
                objective: e.target.value
              })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="OUTCOME_LEADS">Leads (Recommended)</option>
              <option value="OUTCOME_AWARENESS">Awareness</option>
              <option value="OUTCOME_TRAFFIC">Traffic</option>
              <option value="OUTCOME_ENGAGEMENT">Engagement</option>
              <option value="OUTCOME_SALES">Sales</option>
              <option value="OUTCOME_APP_PROMOTION">App Promotion</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Budget Amount ($)</label>
            <input
              type="number"
              value={createCampaignData.budget_amount}
              onChange={(e) => setCreateCampaignData({
                ...createCampaignData,
                budget_amount: parseFloat(e.target.value) || 0
              })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              min="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Budget Type</label>
            <select
              value={createCampaignData.budget_type}
              onChange={(e) => setCreateCampaignData({
                ...createCampaignData,
                budget_type: e.target.value
              })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="DAILY">Daily</option>
              <option value="LIFETIME">Lifetime</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Bid Strategy</label>
            <select
              value={createCampaignData.bid_strategy}
              onChange={(e) => setCreateCampaignData({
                ...createCampaignData,
                bid_strategy: e.target.value
              })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="LOWEST_COST_WITHOUT_CAP">Highest Volume (Recommended for Leads)</option>
              <option value="LOWEST_COST_WITH_BID_CAP">Cost Cap</option>
              <option value="TARGET_COST">Target Cost</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Status</label>
            <select
              value={createCampaignData.status}
              onChange={(e) => setCreateCampaignData({
                ...createCampaignData,
                status: e.target.value
              })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="PAUSED">Paused</option>
              <option value="ACTIVE">Active</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={createCampaignData.use_active_config}
              onChange={(e) => setCreateCampaignData({
                ...createCampaignData,
                use_active_config: e.target.checked
              })}
              className="mr-2"
            />
            Use Active Campaign Configuration
          </label>
        </div>

        <button
          onClick={createMetaCampaign}
          disabled={createLoading}
          className="mt-6 bg-green-500 text-white px-6 py-3 rounded hover:bg-green-600 disabled:bg-gray-400"
        >
          {createLoading ? 'Creating...' : 'Create Meta Campaign'}
        </button>
      </div>
    </div>
  );
}