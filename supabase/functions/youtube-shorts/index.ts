import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 8_000) {
      return new Response(JSON.stringify({ error: "Request too large" }), {
        status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return new Response(JSON.stringify({ error: "Invalid request" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const rawQuery = body.query;
    if (rawQuery !== undefined && rawQuery !== null && typeof rawQuery !== "string") {
      return new Response(JSON.stringify({ error: "Invalid query" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const query = (rawQuery || "").trim() || "krishna bhajan shorts";
    const pageToken = body.pageToken;
    if (query.length > 100 || (pageToken !== undefined && pageToken !== null &&
      (typeof pageToken !== "string" || pageToken.length > 512 || !/^[A-Za-z0-9_\-.]+$/.test(pageToken)))) {
      return new Response(JSON.stringify({ error: "Invalid search parameters" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
    if (!YOUTUBE_API_KEY) {
      throw new Error("YOUTUBE_API_KEY not configured");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check cache (6 hour TTL)
    const { data: cached } = await supabase
      .from("youtube_shorts_cache")
      .select("results, fetched_at")
      .eq("query", query.toLowerCase().trim())
      .maybeSingle();

    if (cached) {
      const age = Date.now() - new Date(cached.fetched_at).getTime();
      if (age < 6 * 60 * 60 * 1000) {
        return new Response(JSON.stringify({ results: cached.results, cached: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Public cached videos remain browseable; only authenticated visitors may
    // cause a new metered YouTube API request or write shared cache entries.
    const authHeader = req.headers.get("Authorization");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!authHeader?.startsWith("Bearer ") || !supabaseAnonKey) {
      return new Response(JSON.stringify({ error: "Sign in to refresh video results" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await authClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Authentication required" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: usageCheck, error: usageError } = await supabase.rpc("check_and_increment_api_usage", {
      _user_id: user.id,
      _function_name: "youtube-shorts",
      _daily_limit: 20,
    });
    if (usageError || !usageCheck) {
      console.error("Video search quota check failed");
      return new Response(JSON.stringify({ error: "Video discovery is temporarily unavailable" }), {
        status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!usageCheck.allowed) {
      return new Response(JSON.stringify({ error: "Daily video search limit reached" }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch from YouTube Data API v3
    const params = new URLSearchParams({
      part: "snippet",
      q: query,
      type: "video",
      videoDuration: "short",
      maxResults: "12",
      order: "relevance",
      key: YOUTUBE_API_KEY,
    });
    if (pageToken) params.set("pageToken", pageToken);

    const ytRes = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params.toString()}`
    );
    if (!ytRes.ok) {
      const err = await ytRes.text();
      throw new Error(`YouTube API error [${ytRes.status}]: ${err}`);
    }

    const ytData = await ytRes.json();
    const results = (ytData.items || []).map((item: any) => ({
      videoId: item.id?.videoId,
      title: item.snippet?.title,
      thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.default?.url,
      channelTitle: item.snippet?.channelTitle,
      publishedAt: item.snippet?.publishedAt,
    }));

    // Upsert cache
    await supabase.from("youtube_shorts_cache").upsert(
      { query: query.toLowerCase().trim(), results, fetched_at: new Date().toISOString() },
      { onConflict: "query" }
    );

    return new Response(
      JSON.stringify({ results, nextPageToken: ytData.nextPageToken || null, cached: false }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("youtube-shorts error:", error);
    return new Response(
      JSON.stringify({ error: "Video discovery is temporarily unavailable" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
