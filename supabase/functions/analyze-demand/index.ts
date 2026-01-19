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

    const { demand } = await req.json();

    if (!demand || typeof demand !== "string") {
      return new Response(
        JSON.stringify({ error: "请输入装修需求" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `你是一位专业的装修顾问。请分析用户的装修需求，提取出需要改造的具体项目。

要求：
1. 只返回 JSON 数组格式，如：["厨房翻新", "地板更换"]
2. 每个项目名称简洁明了，4-6个字
3. 最多提取5个项目
4. 不要返回任何解释文字，只返回JSON数组`;

    const response = await fetch("https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${ALIBABA_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "qwen-plus-2025-01-01",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: demand }
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Alibaba Cloud API error:", errorText);
      return new Response(
        JSON.stringify({ error: "AI 服务暂时不可用，请稍后重试" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "[]";
    
    // Parse the JSON array from AI response
    let keywords: string[] = [];
    try {
      // Try to extract JSON array from the response
      const jsonMatch = content.match(/\[[\s\S]*?\]/);
      if (jsonMatch) {
        keywords = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      keywords = [];
    }

    // Ensure we have valid keywords
    if (!Array.isArray(keywords) || keywords.length === 0) {
      return new Response(
        JSON.stringify({ error: "无法解析装修需求，请尝试更详细地描述" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Limit to 5 keywords and sanitize
    keywords = keywords.slice(0, 5).map(k => String(k).trim()).filter(k => k.length > 0);

    return new Response(
      JSON.stringify({ keywords }),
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