import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Bot, User, Loader2, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const Chatbot = () => {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userProfile, setUserProfile] = useState({});
  const messagesEndRef = useRef(null);

  // Voice States
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState(false);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  // Re-initialize default bot message whenever active language changes
  useEffect(() => {
    setMessages([
      { role: 'bot', content: t('bot_greeting', "Hello! I'm your AI Career Coach. How can I help you today?") }
    ]);
  }, [i18n.language, t]);

  useEffect(() => {
    // Fetch profile for context
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/me`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => setUserProfile(data))
      .catch(err => console.error(err));

    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = i18n.language === 'en' ? 'en-US' : 
                 i18n.language === 'ta' ? 'ta-IN' : 
                 i18n.language === 'hi' ? 'hi-IN' : 
                 i18n.language === 'te' ? 'te-IN' : 
                 i18n.language === 'ml' ? 'ml-IN' : 'en-US';

      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setInput(transcript);
      };

      recognitionRef.current = rec;
    }
  }, [i18n.language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Read aloud bot response
  const speakText = (text) => {
    if (!isSpeakingEnabled || !synthRef.current) return;
    synthRef.current.cancel(); // Stop any currently playing sounds

    // Strip markdown characters before speaking for clean audio
    const cleanText = text.replace(/[*#`_\-]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Choose appropriate speaking rate and voice language
    utterance.lang = i18n.language === 'en' ? 'en-US' : 
                     i18n.language === 'ta' ? 'ta-IN' : 
                     i18n.language === 'hi' ? 'hi-IN' : 
                     i18n.language === 'te' ? 'te-IN' : 
                     i18n.language === 'ml' ? 'ml-IN' : 'en-US';
    utterance.rate = 1.0;
    synthRef.current.speak(utterance);
  };

  const toggleSpeaking = () => {
    if (isSpeakingEnabled) {
      synthRef.current?.cancel();
    }
    setIsSpeakingEnabled(!isSpeakingEnabled);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please try Chrome.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          message: userMessage, 
          userProfile, 
          lang: i18n.language 
        })
      });
      
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
      
      // Auto speak response!
      speakText(data.reply);

      // Track dashboard user activity
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/activity`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ action: "chat_usage", data: { message_length: userMessage.length } })
      });
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'bot', content: t('chat_error', "Sorry, I'm having trouble connecting right now.") }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col glass-card p-0 overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="bg-white/5 border-b border-white/10 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500/20 rounded-full border border-orange-500/10">
            <Bot className="text-orange-400 w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{t('career_coach_assistant', 'Career Coach Assistant')}</h2>
            <p className="text-xs text-slate-400">{t('chatbot_subheading', 'Ask me anything about your career path')}</p>
          </div>
        </div>

        {/* Audio controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleSpeaking}
            className={`p-2 rounded-xl border transition-all ${
              isSpeakingEnabled 
                ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' 
                : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
            }`}
            title={isSpeakingEnabled ? t('disable_audio_desc', "Disable Read Aloud") : t('enable_audio_desc', "Enable Read Aloud")}
          >
            {isSpeakingEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`p-2 rounded-full h-fit shrink-0 ${msg.role === 'user' ? 'bg-orange-500/20 text-orange-400' : 'bg-orange-500/10 text-orange-500'}`}>
              {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-gradient-to-r from-orange-600/20 to-orange-500/10 text-white rounded-tr-none border border-orange-500/20' 
                : 'bg-white/5 text-slate-200 rounded-tl-none border border-white/10'
            }`}>
              {msg.role === 'user' ? (
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              ) : (
                <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-black/50">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="p-2 bg-orange-500/20 text-orange-400 rounded-full h-fit border border-orange-500/10">
              <Bot className="w-5 h-5" />
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none p-4 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-orange-400" />
              <span className="text-sm text-slate-400">{t('thinking', 'Thinking...')}</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-4 bg-white/5 border-t border-white/10">
        <form onSubmit={sendMessage} className="relative flex items-center gap-2">
          {/* Voice Input Mic */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-3 rounded-full border transition-all shrink-0 ${
              isListening 
                ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white border-orange-500 animate-pulse shadow-[0_0_15px_rgba(249,115,22,0.6)]' 
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
            }`}
            title={isListening ? t('listening_desc', "Listening... click to stop") : t('speak_desc', "Speak to AI Coach")}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? t('listening_speak_now', "Listening... speak now") : t('type_message_placeholder', "Type your message...")}
              className="w-full bg-black/40 border border-white/10 rounded-full py-3 pl-4 pr-12 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || loading}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white rounded-full transition-colors disabled:opacity-50 shadow-[0_0_10px_rgba(249,115,22,0.4)]"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chatbot;
