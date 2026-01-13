import { useSearchParams, useNavigate } from "react-router-dom";
import { calculateQuote, getLevelLabel, RenovationLevel } from "@/lib/calculator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

interface ProjectItem {
  name: string;
  quantity: string;
  unit: string;
  level: RenovationLevel;
}

const Result = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const dataParam = searchParams.get("data");
  const items: ProjectItem[] = dataParam ? JSON.parse(dataParam) : [];

  const totalQuote = items.reduce((sum, item) => {
    const quantity = parseFloat(item.quantity);
    const quote = calculateQuote(quantity, item.level);
    return sum + quote.total;
  }, 0);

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
        <div className="flex items-center space-x-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="-ml-2">
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-xl font-semibold">预估报价</h1>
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
          <h3 className="text-sm font-medium text-muted-foreground px-1">项目明细</h3>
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
