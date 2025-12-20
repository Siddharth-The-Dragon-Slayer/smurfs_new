import { useState } from 'react';

const AITherapistChat = () => {
  const [language, setLanguage] = useState('hindi');

  const agentIds = {
    hindi: 'agent_1801k7bf7xe8ekqskm61xds1nr74',
    english: 'agent_3801k7bf2ehrfwer9m592j07chdv'
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-blue-50 to-indigo-50 p-3 sm:p-4 rounded-lg border border-blue-200 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 truncate">AI Therapist</h3>
            <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">Choose your preferred language</p>
            <p className="text-xs text-gray-600 sm:hidden">Select language</p>
          </div>
        </div>

        <div className="relative w-full sm:w-auto sm:max-w-[200px] sm:min-w-[160px]">
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full appearance-none bg-white border-2 border-blue-300 rounded-lg px-3 py-2 pr-8 text-sm font-medium text-gray-700 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 cursor-pointer shadow-sm truncate"
          >
            <option value="hindi">🇮🇳 हिंदी</option>
            <option value="english">🇺🇸 English</option>
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      <div className="h-96 overflow-hidden" style={{ height: '384px' }}>
        <div style={{ height: '100%', width: '100%' }}>
          <elevenlabs-convai agent-id={agentIds[language as keyof typeof agentIds]}></elevenlabs-convai>
        </div>
        <script src="https://unpkg.com/@elevenlabs/convai-widget-embed@beta" async type="text/javascript"></script>
      </div>
    </div>
  );
};

export default AITherapistChat;
