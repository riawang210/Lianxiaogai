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

    // Use non-streaming mode for reliability
    const response = await fetch(`https://dashscope.aliyuncs.com/api/v1/apps/${APP_ID}/completion`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${ALIBABA_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: { 
          prompt: prompt,
          session_id: session_id 
        },
        parameters: {},
        debug: {}
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Alibaba Cloud API error:", errorText);
      return new Response(
        JSON.stringify({ error: "AI 服务暂时不可用", details: errorText }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    
    // Extract the response text and session_id
    const outputText = data.output?.text || "";
    const newSessionId = data.output?.session_id || session_id;

    return new Response(
      JSON.stringify({ 
        text: outputText,
        session_id: newSessionId
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "服务器错误" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});