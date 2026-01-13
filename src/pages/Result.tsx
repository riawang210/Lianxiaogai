import { useSearchParams, useNavigate } from "react-router-dom";
import { calculateQuote, getLevelLabel, RenovationLevel } from "@/lib/calculator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

const Result = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const project = searchParams.get("project") || "未命名项目";
  const unit = searchParams.get("unit") || "-";
  const layout = searchParams.get("layout") || "-";
  const area = parseFloat(searchParams.get("area") || "0");
  const level = (searchParams.get("level") as RenovationLevel) || "standard";

  const quote = calculateQuote(area, level);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: "CNY",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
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
              {formatCurrency(quote.total)}
            </div>
          </div>
          <CardContent className="pt-6">
            <div className="flex justify-center items-center space-x-2 text-sm text-muted-foreground mb-6">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              <span>已包含基础施工与主材</span>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                <span className="text-sm text-muted-foreground">材料费 (60%)</span>
                <span className="font-medium">{formatCurrency(quote.materials)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                <span className="text-sm text-muted-foreground">人工费 (30%)</span>
                <span className="font-medium">{formatCurrency(quote.labor)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-secondary/30 rounded-lg">
                <span className="text-sm text-muted-foreground">管理费 (10%)</span>
                <span className="font-medium">{formatCurrency(quote.management)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Project Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground px-1">项目信息</h3>
          <div className="bg-white rounded-xl p-4 grid grid-cols-2 gap-y-6 gap-x-4 text-sm shadow-sm border border-border/50">
            <div>
              <div className="text-muted-foreground text-xs mb-1">项目名称</div>
              <div className="font-medium">{project}</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs mb-1">房号</div>
              <div className="font-medium">{unit}</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs mb-1">户型</div>
              <div className="font-medium">{layout}</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs mb-1">建筑面积</div>
              <div className="font-medium">{area} m²</div>
            </div>
            <div className="col-span-2">
              <div className="text-muted-foreground text-xs mb-1">装修档次</div>
              <div className="font-medium">{getLevelLabel(level)}</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-8">
          <Button className="w-full h-12 text-lg shadow-lg shadow-primary/20" onClick={() => navigate("/")}>
            重新计算
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-4">
            * 此报价仅供参考，最终价格以实际量房为准
          </p>
        </div>
      </div>
    </div>
  );
};

export default Result;
