import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const RASHI_METADATA: Record<string, { name: string; hindi: string; ruler: string; element: string }> = {
  aries: { name: 'Aries', hindi: 'मेष', ruler: 'Mars', element: 'Fire' },
  taurus: { name: 'Taurus', hindi: 'वृषभ', ruler: 'Venus', element: 'Earth' },
  gemini: { name: 'Gemini', hindi: 'मिथुन', ruler: 'Mercury', element: 'Air' },
  cancer: { name: 'Cancer', hindi: 'कर्क', ruler: 'Moon', element: 'Water' },
  leo: { name: 'Leo', hindi: 'सिंह', ruler: 'Sun', element: 'Fire' },
  virgo: { name: 'Virgo', hindi: 'कन्या', ruler: 'Mercury', element: 'Earth' },
  libra: { name: 'Libra', hindi: 'तुला', ruler: 'Venus', element: 'Air' },
  scorpio: { name: 'Scorpio', hindi: 'वृश्चिक', ruler: 'Mars', element: 'Water' },
  sagittarius: { name: 'Sagittarius', hindi: 'धनु', ruler: 'Jupiter', element: 'Fire' },
  capricorn: { name: 'Capricorn', hindi: 'मकर', ruler: 'Saturn', element: 'Earth' },
  aquarius: { name: 'Aquarius', hindi: 'कुम्भ', ruler: 'Saturn', element: 'Air' },
  pisces: { name: 'Pisces', hindi: 'मीन', ruler: 'Jupiter', element: 'Water' },
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    let body: Record<string, unknown>;
    try {
      const length = Number(req.headers.get('content-length') || 0);
      if (length > 10_000) throw new Error('body too large');
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid request body' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const rashiKey = typeof body?.rashiName === 'string' ? body.rashiName.trim().toLowerCase() : '';
    const rashi = RASHI_METADATA[rashiKey];
    if (!rashi) {
      return new Response(JSON.stringify({ error: 'Valid rashi name required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check cache first using service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const today = new Date().toISOString().split('T')[0];

    const { data: cached } = await supabase
      .from('horoscope_cache')
      .select('prediction_data')
      .eq('rashi_name', rashiKey)
      .eq('prediction_date', today)
      .maybeSingle();

    if (cached?.prediction_data) {
      console.log(`Cache hit for ${rashi.name} on ${today}`);
      return new Response(JSON.stringify({ prediction: cached.prediction_data, cached: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Public readers may use an existing published prediction or a basic
    // fallback, but only a verified user can trigger metered AI generation.
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({
        prediction: generateFallbackPrediction(rashi.name, rashi.hindi, rashi.ruler, rashi.element),
        cached: false,
        requiresSignInForAI: true,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    if (!supabaseAnonKey) {
      return new Response(JSON.stringify({ error: 'Service temporarily unavailable' }), {
        status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await authClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({
        prediction: generateFallbackPrediction(rashi.name, rashi.hindi, rashi.ruler, rashi.element),
        cached: false,
        requiresSignInForAI: true,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const { data: usageCheck, error: usageError } = await supabase.rpc('check_and_increment_api_usage', {
      _user_id: user.id,
      _function_name: 'daily-horoscope',
      _daily_limit: 20,
    });
    if (usageError || !usageCheck) {
      console.error('Horoscope quota validation failed');
      return new Response(JSON.stringify({ error: 'Service temporarily unavailable' }), {
        status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!usageCheck.allowed) {
      return new Response(JSON.stringify({
        error: `Daily limit reached (${usageCheck.daily_limit ?? 20} calls/day). Please try again tomorrow or upgrade to Premium.`,
        rate_limited: true,
      }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      const fallback = generateFallbackPrediction(rashi.name, rashi.hindi, rashi.ruler, rashi.element);
      return new Response(JSON.stringify({ prediction: fallback }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const todayHindi = new Date().toLocaleDateString('hi-IN', { 
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });

    const systemPrompt = `You are "Jyotish AI Guru", a Vedic astrology expert providing daily horoscope readings.

Style:
- Warm, spiritual, guru-like tone
- Mix of Hindi and English (Hinglish)
- Positive and constructive guidance
- Use only the canonical zodiac details supplied in the user message

Return ONLY valid JSON in this exact format:
{
  "overall": "2-3 sentence overall prediction",
  "love": { "score": 75, "prediction": "...", "tip": "..." },
  "career": { "score": 80, "prediction": "...", "tip": "..." },
  "health": { "score": 70, "prediction": "...", "tip": "..." },
  "finance": { "score": 72, "prediction": "...", "tip": "..." },
  "luckyColor": "शुभ रंग",
  "luckyNumber": 7,
  "luckyTime": "Morning time window",
  "mantraOfDay": "Specific mantra",
  "doToday": ["3 things to do"],
  "avoidToday": ["2 things to avoid"],
  "cosmicMessage": "Inspirational message"
}`;

    const userPrompt = `Generate today's horoscope for:
Rashi: ${rashi.name} (${rashi.hindi})
Ruling Planet: ${rashi.ruler}
Element: ${rashi.element}
Date: ${todayHindi}

Provide specific, personalized predictions.`;

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1500,
      }),
    });

    if (!aiResponse.ok) {
      console.error('AI gateway error:', aiResponse.status);
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, please try again later." }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "Credits exhausted." }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      throw new Error('AI API error');
    }

    const aiData = await aiResponse.json();
    let prediction;
    
    try {
      const content = aiData.choices[0].message.content;
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      prediction = JSON.parse(jsonMatch[1] || content);
    } catch (parseError) {
      console.error('Parse error:', parseError);
      prediction = generateFallbackPrediction(rashi.name, rashi.hindi, rashi.ruler, rashi.element);
    }

    // Save to cache (non-blocking)
    supabase
      .from('horoscope_cache')
      .upsert({
        rashi_name: rashiKey,
        prediction_date: today,
        prediction_data: prediction,
      }, { onConflict: 'rashi_name,prediction_date' })
      .then(({ error }) => {
        if (error) console.error('Cache save error:', error);
        else console.log(`Cached prediction for ${rashi.name} on ${today}`);
      });

    return new Response(JSON.stringify({ prediction, cached: false }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in daily-horoscope:', error);
    return new Response(JSON.stringify({ 
      error: 'Service temporarily unavailable',
      prediction: generateFallbackPrediction('', '', '', '')
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function generateFallbackPrediction(rashiName: string, rashiHindi: string, ruler: string, element: string) {
  const scores = [65, 70, 75, 80, 85];
  const randomScore = () => scores[Math.floor(Math.random() * scores.length)];
  
  return {
    overall: `आज ${rashiHindi || 'आपकी'} राशि के लिए सकारात्मक दिन है। ${ruler || 'ग्रह'} का प्रभाव आपको ऊर्जा प्रदान करेगा। धैर्य रखें और अपने लक्ष्यों पर ध्यान केंद्रित करें।`,
    love: { score: randomScore(), prediction: "प्रेम जीवन में हल्की-फुल्की खुशियां मिलेंगी।", tip: "पार्टनर के साथ quality time बिताएं।" },
    career: { score: randomScore(), prediction: "करियर में नई opportunities आ सकती हैं।", tip: "नई skills सीखने पर focus करें।" },
    health: { score: randomScore(), prediction: "स्वास्थ्य सामान्य रहेगा।", tip: "सुबह व्यायाम और पर्याप्त पानी पिएं।" },
    finance: { score: randomScore(), prediction: "आर्थिक स्थिति स्थिर रहेगी।", tip: "अनावश्यक खर्चों से बचें।" },
    luckyColor: "पीला",
    luckyNumber: 7,
    luckyTime: "सुबह 9-11 बजे",
    mantraOfDay: "ॐ गं गणपतये नमः",
    doToday: ["ध्यान करें", "परिवार के साथ समय बिताएं", "नया कार्य शुरू करें"],
    avoidToday: ["जल्दबाजी में निर्णय न लें", "नकारात्मक लोगों से दूर रहें"],
    cosmicMessage: "ब्रह्मांडीय ऊर्जा आपके साथ है। आत्मविश्वास बनाए रखें और सकारात्मक रहें।"
  };
}
