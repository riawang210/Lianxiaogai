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
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-xl font-semibold">预估报价</h1>
        </div>

        {/* Main Result Card */}
        <Card className="border-none shadow-lg bg-white">
          <CardHeader className="pb-2 text-center">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              预估总价
            </CardTitle>
            <div className="text-4xl font-bold text-primary mt-2">
              {formatCurrency(quote.total)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center items-center space-x-2 text-sm text-muted-foreground mb-6">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span>已包含基础施工与主材</span>
            </div>

            <Separator className="my-4" />

            {/* Breakdown */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">材料费 (60%)</span>
                <span className="font-medium">{formatCurrency(quote.materials)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">人工费 (30%)</span>
                <span className="font-medium">{formatCurrency(quote.labor)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">管理费 (10%)</span>
                <span className="font-medium">{formatCurrency(quote.management)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Project Info */}
        <Card className="border-none shadow-sm bg-white/50">
          <CardContent className="pt-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-4">项目信息</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground text-xs">项目名称</div>
                <div className="font-medium mt-1">{project}</div>
              </div>
              <div>
                <div className="text-muted-foreground text-xs">房号</div>
                <div className="font-medium mt-1">{unit}</div>
              </div>
              <div>
                <div className="text-muted-foreground text-xs">建筑面积</div>
                <div className="font-medium mt-1">{area} m²</div>
              </div>
              <div>
                <div className="text-muted-foreground text-xs">装修档次</div>
                <div className="font-medium mt-1">{getLevelLabel(level)}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="pt-4">
          <Button className="w-full h-12 text-lg" onClick={() => navigate("/")}>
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
