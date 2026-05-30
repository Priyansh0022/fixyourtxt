'use client';

import { useState } from 'react';
import { repurposeContent, PLATFORM_INFO } from '@/utils/repurposeService';

export default function RepurposeContent() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleRepurpose = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await repurposeContent(input);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to repurpose content');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Content Repurposer</h1>
        <p className="text-gray-600 mb-8">Transform your content for 5 different social media platforms</p>

        {/* Input Section */}
        <form onSubmit={handleRepurpose} className="mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Enter your content
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your content here..."
              className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              {loading ? 'Repurposing...' : 'Repurpose Content'}
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-8">
            {error}
          </div>
        )}

        {/* Results Section */}
        {result && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Original Content</h2>
              <p className="text-gray-700">{result.original}</p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Repurposed Content</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {Object.entries(result.platforms).map(([platform, data]) => (
                  <div
                    key={platform}
                    className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-bold text-indigo-600">
                        {PLATFORM_INFO[platform].name}
                      </h3>
                      <span className="text-2xl">{PLATFORM_INFO[platform].icon}</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">
                      Max: {PLATFORM_INFO[platform].wordLimit} characters
                    </p>
                    <p className="text-gray-700 mb-4">{data.content}</p>
                    <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                      <span className="text-sm text-gray-600">
                        Characters: {data.content.length}
                      </span>
                      <span
                        className={`text-sm font-semibold ${
                          data.content.length <= PLATFORM_INFO[platform].wordLimit
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {data.content.length <= PLATFORM_INFO[platform].wordLimit ? '✓' : '✗'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
