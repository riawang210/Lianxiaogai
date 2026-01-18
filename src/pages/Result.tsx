import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { usePostHog } from "posthog-js/react";
import { calculateQuote, calculateManagementFee, getLevelLabel, RenovationLevel } from "@/lib/calculator";
import { saveQuote, getQuote, FullQuote } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

declare global {
  interface Window {
    gtag?: (command: string, action: string, params?: Record<string, unknown>) => void;
  }
}

interface ProjectItem {
  name: string;
  quantity: string;
  unit: string;
  level: RenovationLevel;
}

const Result = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const posthog = usePostHog();
  const [saving, setSaving] = useState(false);
  const [loadedQuote, setLoadedQuote] = useState<FullQuote | null>(null);

  const idParam = searchParams.get("id");
  const dataParam = searchParams.get("data");
  const projectNameParam = searchParams.get("project") || "未命名项目";

  // Parse items from URL or use loaded quote items
  const items: ProjectItem[] = loadedQuote
    ? loadedQuote.items.map((item) => ({
        name: item.name,
        quantity: item.quantity.toString(),
        unit: item.unit,
        level: item.level,
      }))
    : dataParam
    ? (() => {
        try {
          return JSON.parse(dataParam);
        } catch (e) {
          console.error("Failed to parse data param:", e);
          return [];
        }
      })()
    : [];

  const projectTotal = loadedQuote
    ? loadedQuote.items.reduce((sum, item) => sum + item.amount, 0)
    : items.reduce((sum, item) => {
        const quantity = parseFloat(item.quantity);
        const quote = calculateQuote(quantity, item.level);
        return sum + quote.total;
      }, 0);

  const managementFee = calculateManagementFee(projectTotal);
  const totalQuote = projectTotal + managementFee;

  useEffect(() => {
    if (idParam) {
      const loadQuote = async () => {
        const quote = await getQuote(idParam);
        if (quote) {
          setLoadedQuote(quote);
        } else {
          toast({
            title: "加载失败",
            description: "找不到该报价记录",
            variant: "destructive",
          });
        }
      };
      loadQuote();
    }
  }, [idParam, toast]);

  const handleSave = async () => {
    if (items.length === 0) return;
    setSaving(true);
    try {
      const itemsToSave = items.map((item) => ({
        name: item.name,
        quantity: parseFloat(item.quantity),
        unit: item.unit,
        level: item.level,
        amount: calculateQuote(parseFloat(item.quantity), item.level).total,
      }));

      // Note: We are saving the GRAND TOTAL (including management fee) as the total_amount
      const savedQuote = await saveQuote(projectNameParam, totalQuote, itemsToSave);
      
      // Report GA event
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'save_quote', {
          event_category: 'engagement',
          event_label: projectNameParam,
          value: totalQuote
        });
      }

      // Report PostHog event
      posthog?.capture('save_quote', {
        project_name: projectNameParam,
        total_amount: totalQuote,
        items_count: items.length
      });

      toast({
        title: "保存成功",
        description: "报价已保存到历史记录",
      });
      
      // Update URL to include ID to prevent duplicate saves
      navigate(`/result?id=${savedQuote.id}`, { replace: true });
    } catch (error) {
      console.error(error);
      toast({
        title: "保存失败",
        description: "请稍后重试",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: "CNY",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 pb-24">
      <div className="max-w-md mx-auto space-y-6 mt-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="-ml-2">
              <ArrowLeft className="h-6 w-6" />
            </Button>
            <h1 className="text-xl font-semibold">预估报价</h1>
          </div>
          {!idParam && (
            <Button variant="ghost" size="sm" onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              {saving ? "保存中..." : "保存"}
            </Button>
          )}
        </div>

        {/* Main Result Card */}
        <Card className="border-none shadow-lg shadow-primary/5 bg-white overflow-hidden">
          <div className="bg-primary/5 p-6 text-center">
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">
              预估总价
            </div>
            <div className="text-4xl font-bold text-primary">
              {formatCurrency(totalQuote)}
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              (含项目总价 {formatCurrency(projectTotal)} + 管理费 {formatCurrency(managementFee)})
            </div>
          </div>
          <CardContent className="pt-6">
            <div className="flex justify-center items-center space-x-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <span>已包含基础施工与主材</span>
            </div>
          </CardContent>
        </Card>

        {/* Project Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground px-1">费用明细</h3>
          
          {/* Management Fee Item */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-border/50">
            <div className="flex justify-between items-center">
              <div className="font-medium text-base">工程管理费</div>
              <div className="font-semibold text-primary">{formatCurrency(managementFee)}</div>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              计费标准：每10000元项目总价收取500元
            </div>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => {
              const itemTotal = calculateQuote(parseFloat(item.quantity), item.level).total;
              return (
                <div key={index} className="bg-white rounded-xl p-4 shadow-sm border border-border/50">
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-medium text-base">{item.name}</div>
                    <div className="font-semibold text-primary">{formatCurrency(itemTotal)}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div>数量：{item.quantity} {item.unit}</div>
                    <div>档次：{getLevelLabel(item.level)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-sm border-t border-border/50">
          <div className="max-w-md mx-auto">
            <Button className="w-full h-12 text-lg shadow-lg shadow-primary/20" onClick={() => navigate("/")}>
              重新计算
            </Button>
            <p className="text-center text-xs text-muted-foreground mt-2">
              * 此报价仅供参考，最终价格以实际量房为准
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Result;
