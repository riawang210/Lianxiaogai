import { supabase } from "@/integrations/supabase/client";
import { RenovationLevel } from "./calculator";

export interface SavedQuote {
  id: string;
  created_at: string;
  project_name: string;
  total_amount: number;
}

export interface SavedQuoteItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  level: RenovationLevel;
  amount: number;
}

export interface FullQuote extends SavedQuote {
  items: SavedQuoteItem[];
}

export const saveQuote = async (
  projectName: string,
  totalAmount: number,
  items: { name: string; quantity: number; unit: string; level: string; amount: number }[]
) => {
  const { data: quote, error: quoteError } = await supabase
    .from("quotes")
    .insert({
      project_name: projectName,
      total_amount: totalAmount,
    })
    .select()
    .single();

  if (quoteError) throw quoteError;

  const itemsWithQuoteId = items.map((item) => ({
    quote_id: quote.id,
    name: item.name,
    quantity: item.quantity,
    unit: item.unit,
    level: item.level,
    amount: item.amount,
  }));

  const { error: itemsError } = await supabase.from("quote_items").insert(itemsWithQuoteId);

  if (itemsError) throw itemsError;

  return quote;
};

export const getQuote = async (id: string): Promise<FullQuote | null> => {
  const { data: quote, error: quoteError } = await supabase
    .from("quotes")
    .select("*")
    .eq("id", id)
    .single();

  if (quoteError) return null;

  const { data: items, error: itemsError } = await supabase
    .from("quote_items")
    .select("*")
    .eq("quote_id", id);

  if (itemsError) return null;

  return {
    ...quote,
    items: items.map(item => ({
      ...item,
      level: item.level as RenovationLevel
    })),
  };
};

export const getHistory = async (): Promise<SavedQuote[]> => {
  const { data, error } = await supabase
    .from("quotes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
};

export interface AnalyzeDemandResult {
  keywords: string[];
}

export const analyzeDemand = async (demand: string): Promise<AnalyzeDemandResult> => {
  const { data, error } = await supabase.functions.invoke("analyze-demand", {
    body: { demand },
  });

  if (error) {
    throw new Error(error.message || "需求解析失败");
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data as AnalyzeDemandResult;
};
