'use client';

import { useState, useEffect } from 'react';

export default function TokenHelper() {
  const [step, setStep] = useState(1);
  const [authCode, setAuthCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  const appId = '890337967464761'; // Candoro ODASIA/IG app (legacy ads app: 1258821209561486)

  useEffect(() => {
    setIsClient(true);
    
    // Check if we're returning from Facebook OAuth
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const errorParam = urlParams.get('error');
    
    setAuthCode(code);
    setError(errorParam);
  }, []);

  const generateAuthUrl = () => {
    if (!isClient) return '#';
    
    const redirectUri = encodeURIComponent(`${window.location.origin}/token-helper`);
    const scope = encodeURIComponent('ads_management,ads_read,business_management,pages_show_list,pages_read_engagement,instagram_basic,instagram_content_publish,instagram_manage_insights,instagram_manage_comments');
    const state = encodeURIComponent('meta_token_generation');
    
    return `https://www.facebook.com/v21.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code&state=${state}`;
  };

  const exchangeCodeForToken = async (code: string) => {
    const response = await fetch('/api/meta/exchange-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    
    return await response.json();
  };

  if (!isClient) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <h2 className="font-bold text-lg mb-2">Authorization Error</h2>
          <p>Error: {error}</p>
          <p>Description: {new URLSearchParams(window.location.search).get('error_description')}</p>
        </div>
        <button 
          onClick={() => { if (typeof window !== 'undefined') window.location.href = '/token-helper'; }}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (authCode) {
    return <TokenExchange code={authCode} />;
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Meta Access Token Generator</h1>
      
      <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-8">
        <p className="font-bold">Current Issue:</p>
        <p>You have a client token, but we need a User Access Token with ads management permissions to create campaigns.</p>
      </div>

      <div className="space-y-8">
        {/* Step 1: Explanation */}
        <div className={`p-6 border rounded-lg ${step >= 1 ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}>
          <h2 className="text-xl font-semibold mb-4">Step 1: Understanding Token Types</h2>
          <div className="space-y-4 text-sm">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-red-50 p-4 rounded border border-red-200">
                <h3 className="font-medium text-red-800">❌ Client Token (What you have)</h3>
                <p className="text-red-600 mt-1">Limited to public data only. Cannot create campaigns.</p>
                <code className="text-xs bg-red-100 p-1 rounded block mt-2">eb67571e0a77a517480aee0e1fbb2f0a</code>
              </div>
              <div className="bg-green-50 p-4 rounded border border-green-200">
                <h3 className="font-medium text-green-800">✅ User Access Token (What we need)</h3>
                <p className="text-green-600 mt-1">Has ads_management permissions. Can create campaigns.</p>
                <p className="text-xs mt-1">Format: Much longer token string</p>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Generate Token */}
        <div className={`p-6 border rounded-lg ${step >= 2 ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}>
          <h2 className="text-xl font-semibold mb-4">Step 2: Generate User Access Token</h2>
          <p className="mb-4">Click the button below to authorize our app and generate a proper access token:</p>
          
          <div className="space-y-4">
            <div className="bg-white p-4 rounded border">
              <h3 className="font-medium mb-2">Required Permissions:</h3>
              <ul className="list-disc list-inside text-sm space-y-1">
                <li><code>ads_management</code> - Create and manage ad campaigns</li>
                <li><code>ads_read</code> - Read advertising data</li>
                <li><code>business_management</code> - Access business accounts</li>
              </ul>
            </div>
            
            <a
              href={generateAuthUrl()}
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              🔐 Authorize with Facebook
            </a>
            
            <p className="text-sm text-gray-600">
              You'll be redirected to Facebook to grant permissions, then back here with your access token.
            </p>
          </div>
        </div>

        {/* Alternative Method */}
        <div className="p-6 border rounded-lg border-gray-300">
          <h2 className="text-xl font-semibold mb-4">Alternative: Manual Token Generation</h2>
          <div className="space-y-4">
            <p>You can also generate a token manually:</p>
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>Go to <a href="https://developers.facebook.com/tools/explorer" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Meta Graph API Explorer</a></li>
              <li>Select your app: <strong>App ID {appId}</strong></li>
              <li>Click "Generate Access Token" → "Get User Access Token"</li>
              <li>Select permissions: <code>ads_management</code>, <code>ads_read</code>, <code>business_management</code></li>
              <li>Copy the generated token and update your .env.local file</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function TokenExchange({ code }: { code: string }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleExchange = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/meta/exchange-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({ success: false, error: 'Failed to exchange token' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Token Exchange</h1>
      
      <div className="space-y-6">
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          <p>✅ Authorization successful! Now let's exchange your code for an access token.</p>
          <p className="text-sm mt-1">Code: <code className="bg-green-200 px-1 rounded">{code.substring(0, 20)}...</code></p>
        </div>

        {!result && (
          <button
            onClick={handleExchange}
            disabled={loading}
            className="bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-600 disabled:bg-gray-400"
          >
            {loading ? 'Exchanging Token...' : 'Exchange for Access Token'}
          </button>
        )}

        {result && (
          <div className={`p-4 rounded border ${
            result.success ? 'bg-green-50 border-green-400' : 'bg-red-50 border-red-400'
          }`}>
            {result.success ? (
              <div>
                <h2 className="text-lg font-semibold text-green-800 mb-4">🎉 Success!</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Your new access token:</label>
                    <textarea
                      value={result.access_token}
                      readOnly
                      className="w-full p-2 border rounded text-sm font-mono bg-white"
                      rows={3}
                    />
                  </div>
                  
                  <div className="bg-white p-4 rounded border">
                    <h3 className="font-medium mb-2">Next Steps:</h3>
                    <ol className="list-decimal list-inside text-sm space-y-1">
                      <li>Copy the access token above</li>
                      <li>Update your <code>.env.local</code> file:</li>
                      <li className="ml-4">
                        <code className="bg-gray-100 p-1 rounded">META_ACCESS_TOKEN={result.access_token.substring(0, 20)}...</code>
                      </li>
                      <li>Test the connection: <a href="/api/meta/test-connection" target="_blank" className="text-blue-600 hover:underline">Test API</a></li>
                      <li>Create campaigns: <a href="/admin" className="text-blue-600 hover:underline">Admin Dashboard</a></li>
                    </ol>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-semibold text-red-800 mb-2">❌ Exchange Failed</h2>
                <p className="text-red-600">{result.error}</p>
                <button 
                  onClick={() => { if (typeof window !== 'undefined') window.location.href = '/token-helper'; }}
                  className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}