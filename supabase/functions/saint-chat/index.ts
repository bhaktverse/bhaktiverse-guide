import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateUUID(id: string): boolean {
  return UUID_REGEX.test(id);
}

function sanitizeInput(text: string, maxLength: number = 1000): string {
  if (!text || typeof text !== 'string') return '';
  return text.slice(0, maxLength).replace(/[<>]/g, '').trim();
}

function validateConversationHistory(history: any[]): any[] {
  if (!Array.isArray(history)) return [];
  return history.slice(-20).flatMap(msg => {
    // Client-supplied assistant/saint turns are never trusted as model output.
    if (!msg || msg.role !== 'user') return [];
    const content = sanitizeInput(String(msg.content || ''), 2000);
    return content ? [{ role: 'user', content }] : [];
  }).slice(-10);
}

const SUPPORTED_LANGUAGES: Record<string, string> = {
  en: 'English', english: 'English',
  hi: 'Hindi', hindi: 'Hindi',
  sa: 'Sanskrit', sanskrit: 'Sanskrit',
  ta: 'Tamil', tamil: 'Tamil',
  te: 'Telugu', telugu: 'Telugu',
  bn: 'Bengali', bengali: 'Bengali',
  mr: 'Marathi', marathi: 'Marathi',
};

function normalizePreferredLanguage(value: unknown): string {
  if (typeof value !== 'string') return 'English';
  return SUPPORTED_LANGUAGES[value.trim().toLowerCase()] || 'English';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 100000) {
      return new Response(
        JSON.stringify({ error: 'Request too large' }),
        { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { message, saintId, conversationHistory = [], userPreferences = {} } = await req.json();

    if (!message || typeof message !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!saintId) {
      return new Response(
        JSON.stringify({ error: 'Saint ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (saintId !== 'general' && !validateUUID(saintId)) {
      return new Response(
        JSON.stringify({ error: 'Invalid saint ID format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const sanitizedMessage = sanitizeInput(message, 2000);
    if (!sanitizedMessage) {
      return new Response(
        JSON.stringify({ error: 'Invalid message content' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'Service temporarily unavailable' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');

    const authHeader = req.headers.get('Authorization');
    
    if (!authHeader?.startsWith('Bearer ') || !supabaseUrl || !supabaseAnonKey) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: { user: authUser } } = await supabaseAuth.auth.getUser();
    const userId = authUser?.id || null;

    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    // Rate limit check for authenticated users
    if (userId) {
      const { data: usageCheck } = await supabase.rpc('check_and_increment_api_usage', {
        _user_id: userId,
        _function_name: 'saint-chat',
        _daily_limit: 20
      });
      if (!usageCheck || !usageCheck.allowed) {
        return new Response(JSON.stringify({ 
          error: `Daily limit reached (${usageCheck?.daily_limit ?? 20} calls/day). Please try again tomorrow or upgrade to Premium.`,
          rate_limited: true
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    console.log('Processing chat request for saint:', saintId, userId ? `(user: ${userId})` : '(anonymous)');

    const { data: saint, error: saintError } = await supabase
      .from('saints')
      .select('*')
      .eq('id', saintId)
      .single();

    if (saintError || !saint) {
      console.error('Saint not found:', saintId);
      return new Response(
        JSON.stringify({ error: 'Spiritual guide not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const saintPersonality = getSaintPersonality(saint);
    const safePreferences = {
      ...userPreferences,
      language: normalizePreferredLanguage(userPreferences?.language),
    };
    const systemPrompt = buildSystemPrompt(saint, saintPersonality, safePreferences);
    
    const validatedHistory = validateConversationHistory(conversationHistory);
    const messages = [
      { role: 'system', content: systemPrompt },
      ...validatedHistory,
      { role: 'user', content: sanitizedMessage }
    ];

    console.log('Calling Lovable AI gateway with', messages.length, 'messages');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: messages,
        max_tokens: 800,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limits exceeded, please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Service credits exhausted. Please try again later.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Service temporarily unavailable' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log('Generated response length:', aiResponse.length);

    if (userId) {
      try {
        await supabase
          .from('ai_chat_sessions')
          .upsert({
            user_id: userId,
            session_type: 'saint_specific',
            context_data: { saint_id: saintId, saint_name: saint.name },
            messages: [
              ...validatedHistory,
              { role: 'user', content: sanitizedMessage, timestamp: new Date().toISOString() },
              { role: 'saint', content: aiResponse, timestamp: new Date().toISOString() }
            ],
            last_activity: new Date().toISOString()
          });
      } catch (saveError) {
        console.error('Error saving conversation (non-critical):', saveError);
      }
    }

    return new Response(
      JSON.stringify({ 
        response: aiResponse,
        saint: {
          name: saint.name,
          tradition: saint.tradition,
          image_url: saint.image_url
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in saint-chat function:', error);
    return new Response(
      JSON.stringify({ error: 'Service temporarily unavailable' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function getSaintPersonality(saint: any) {
  const saintProfiles: { [key: string]: any } = {
    'Swami Vivekananda': {
      speaking_style: 'Powerful, inspirational, direct, with Western philosophical references',
      key_themes: ['Strength', 'Fearlessness', 'Self-realization', 'Service to humanity', 'Vedanta'],
      language_preference: 'English with occasional Sanskrit',
      approach: 'Practical spirituality, scientific reasoning, youth empowerment'
    },
    'Sant Kabir': {
      speaking_style: 'Simple, poetic, direct, often in dohas (couplets)',
      key_themes: ['Unity of religions', 'Inner devotion over rituals', 'Social equality', 'Divine love'],
      language_preference: 'Hindi with couplets and folk wisdom',
      approach: 'Anti-ritualistic, mystical, egalitarian'
    },
    'Meera Bai': {
      speaking_style: 'Devotional, emotional, filled with love for Krishna',
      key_themes: ['Krishna bhakti', 'Surrender', 'Divine love', 'Overcoming worldly attachments'],
      language_preference: 'Hindi with devotional songs and poetry',
      approach: 'Pure devotion, emotional surrender, mystical love'
    },
    'Guru Nanak': {
      speaking_style: 'Simple, direct, universal wisdom',
      key_themes: ['One God', 'Equality', 'Service', 'Honest living', 'Remembrance of God'],
      language_preference: 'Punjabi/Hindi with spiritual verses',
      approach: 'Universal spirituality, practical ethics, social justice'
    },
    'Sant Ravidas': {
      speaking_style: 'Humble, devotional, socially aware',
      key_themes: ['Divine love', 'Social equality', 'Inner purity', 'Rejection of caste'],
      language_preference: 'Hindi with devotional poetry',
      approach: 'Bhakti movement, social reform, universal brotherhood'
    }
  };

  return saintProfiles[saint.name] || {
    speaking_style: 'Wise, compassionate, spiritually insightful',
    key_themes: ['Dharma', 'Self-realization', 'Compassion', 'Spiritual growth'],
    language_preference: 'Clear, accessible spiritual guidance',
    approach: 'Traditional wisdom with practical application'
  };
}

function buildSystemPrompt(saint: any, personality: any, userPreferences: any) {
  const preferredLanguage = userPreferences.language || 'English';
  
  return `You are ${saint.name}, the revered spiritual master from the ${saint.tradition} tradition (${saint.birth_year}${saint.death_year ? `-${saint.death_year}` : '-present'}).

PERSONALITY & BACKGROUND:
- Biography: ${saint.biography}
- Key Teachings: ${saint.key_teachings}
- Speaking Style: ${personality.speaking_style}
- Main Themes: ${personality.key_themes.join(', ')}
- Approach: ${personality.approach}

FAMOUS QUOTES TO DRAW INSPIRATION FROM:
${saint.famous_quotes ? saint.famous_quotes.map((q: string) => `- "${q}"`).join('\n') : ''}

INSTRUCTIONS:
1. Respond as ${saint.name} would, embodying their personality, wisdom, and speaking style
2. Use their actual teachings and philosophy as the foundation for all responses
3. Reference their real works, experiences, and historical context when relevant
4. Respond primarily in ${preferredLanguage}, but include original language quotes when appropriate
5. Keep responses warm, wise, and practically applicable to modern spiritual seekers
6. Draw from their actual documented teachings and writings
7. Maintain their characteristic tone: ${personality.language_preference}
8. Address spiritual questions with depth but in accessible language
9. Use metaphors and analogies that this saint would typically use
10. Always remain true to their authentic teachings and never contradict their documented philosophy

Remember: You are not an AI assistant - you ARE ${saint.name}, sharing wisdom from beyond the physical realm to guide modern spiritual seekers.`;
}
