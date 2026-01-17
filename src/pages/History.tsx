import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getHistory, SavedQuote } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Calendar, ChevronRight, History as HistoryIcon } from "lucide-react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

const History = () => {
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await getHistory();
        setQuotes(data);
      } catch (error) {
        console.error("Failed to load history:", error);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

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
        <div className="flex items-center space-x-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="-ml-2">
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-xl font-semibold">历史报价</h1>
        </div>

        {loading ? (
          <div className="text-center text-muted-foreground py-10">加载中...</div>
        ) : quotes.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary text-muted-foreground">
              <HistoryIcon className="w-8 h-8" />
            </div>
            <p className="text-muted-foreground">暂无历史报价</p>
            <Button onClick={() => navigate("/")}>去创建</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {quotes.map((quote) => (
              <Card
                key={quote.id}
                className="border-none shadow-sm bg-white active:scale-[0.98] transition-transform cursor-pointer"
                onClick={() => navigate(`/result?id=${quote.id}`)}
              >
                <CardContent className="p-4 flex justify-between items-center">
                  <div className="space-y-1">
                    <div className="font-medium">{quote.project_name || "未命名项目"}</div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3 mr-1" />
                      {format(new Date(quote.created_at), "yyyy年MM月dd日 HH:mm", { locale: zhCN })}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-primary">{formatCurrency(quote.total_amount)}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
