import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const ALIBABA_API_KEY = Deno.env.get("ALIBABA_CLOUD_API_KEY");
    if (!ALIBABA_API_KEY) {
      throw new Error("ALIBABA_CLOUD_API_KEY is not configured");
    }

    const { prompt, session_id } = await req.json();
    const APP_ID = "a37ab774b7cf4e11a647615ca8dc6602";

    if (!prompt) {
      return new Response(
        JSON.stringify({ error: "请输入内容" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const response = await fetch(`https://dashscope.aliyuncs.com/api/v1/apps/${APP_ID}/completion`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${ALIBABA_API_KEY}`,
        "Content-Type": "application/json",
        "X-DashScope-SSE": "enable", // Enable SSE for streaming
      },
      body: JSON.stringify({
        input: { 
          prompt: prompt,
          session_id: session_id 
        },
        parameters: {
          incremental_output: true
        },
        debug: {}
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Alibaba Cloud API error:", errorText);
      return new Response(
        JSON.stringify({ error: "AI 服务暂时不可用" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Forward the SSE stream directly to the client
    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });

  } catch (error) {
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "服务器错误" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});