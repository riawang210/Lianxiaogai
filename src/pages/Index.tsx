import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Calculator, Plus, Trash2, History, Sparkles, Loader2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { analyzeDemand } from "@/lib/api";

const projectItemSchema = z.object({
  name: z.string().min(1, "请输入项目名称"),
  quantity: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "请输入有效的数量",
  }),
  unit: z.string().min(1, "请选择单位"),
  level: z.enum(["economy", "standard", "premium"], {
    required_error: "请选择装修档次",
  }),
});

const formSchema = z.object({
  project: z.string().min(1, "请输入项目名称"),
  items: z.array(projectItemSchema).min(1, "至少添加一个项目"),
});

const Index = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [demand, setDemand] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [keywords, setKeywords] = useState<string[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      project: "",
      items: [
        {
          name: "",
          quantity: "",
          unit: "m²",
          level: "standard",
        },
      ],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const handleAnalyzeDemand = async () => {
    if (!demand.trim()) {
      toast({
        title: "请输入需求",
        description: "请描述您的装修需求",
        variant: "destructive",
      });
      return;
    }

    setAnalyzing(true);
    setKeywords([]);

    try {
      const result = await analyzeDemand(demand);
      setKeywords(result.keywords);
      toast({
        title: "解析成功",
        description: `已识别 ${result.keywords.length} 个装修项目`,
      });
    } catch (error) {
      toast({
        title: "解析失败",
        description: error instanceof Error ? error.message : "请稍后重试",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApplyKeywords = () => {
    if (keywords.length === 0) return;

    // Replace all items with new ones based on keywords
    const newItems = keywords.map((keyword) => ({
      name: keyword,
      quantity: "",
      unit: "m²",
      level: "standard" as const,
    }));

    replace(newItems);
    setKeywords([]);
    
    toast({
      title: "已应用",
      description: `已生成 ${keywords.length} 个项目模块`,
    });
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    const params = new URLSearchParams();
    params.append("project", values.project);
    params.append("data", JSON.stringify(values.items));
    navigate(`/result?${params.toString()}`);
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 flex flex-col">
      <div className="w-full max-w-md mx-auto space-y-8 mt-8 pb-20 relative">
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0"
          onClick={() => navigate("/history")}
        >
          <History className="w-6 h-6 text-muted-foreground" />
        </Button>

        <div className="space-y-2 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-2">
            <Calculator className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">链小改</h1>
          <p className="text-sm text-muted-foreground">专业装修报价计算器</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="project"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>项目名称</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：瑞虹新城二期5号1901" className="bg-white border-0 h-12 shadow-sm" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* AI 需求解析模块 */}
            <Card className="border-none shadow-sm bg-gradient-to-br from-primary/5 to-primary/10 overflow-hidden">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-medium text-primary">AI 需求解析</h3>
                </div>
                
                <Textarea
                  placeholder="请描述您的装修需求，例如：我厨房装修比较老了，地板有几块破损，需要局部改造。"
                  className="bg-white/80 border-0 min-h-[80px] resize-none"
                  value={demand}
                  onChange={(e) => setDemand(e.target.value)}
                />
                
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={handleAnalyzeDemand}
                  disabled={analyzing || !demand.trim()}
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      解析中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      AI 解析需求
                    </>
                  )}
                </Button>

                {/* 解析结果展示 */}
                {keywords.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <div className="text-xs text-muted-foreground">已识别的装修项目：</div>
                    <div className="flex flex-wrap gap-2">
                      {keywords.map((keyword, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                    <Button
                      type="button"
                      className="w-full"
                      onClick={handleApplyKeywords}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      应用到项目
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="space-y-4">
              {fields.map((field, index) => (
                <Card key={field.id} className="border-none shadow-sm bg-white overflow-hidden">
                  <CardContent className="p-4 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-medium text-muted-foreground">项目 {index + 1}</h3>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive/90"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <FormField
                      control={form.control}
                      name={`items.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>项目名称</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="例如：厨房、卫生间、地板..." 
                              className="bg-secondary/50 border-0 h-10" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name={`items.${index}.quantity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>数量</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="0" 
                                className="bg-secondary/50 border-0 h-10" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`items.${index}.unit`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>单位</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-secondary/50 border-0 h-10">
                                  <SelectValue placeholder="选择单位" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="m²">平方米 (m²)</SelectItem>
                                <SelectItem value="m">米 (m)</SelectItem>
                                <SelectItem value="个">个</SelectItem>
                                <SelectItem value="项">项</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name={`items.${index}.level`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>装修档次</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-secondary/50 border-0 h-10">
                                <SelectValue placeholder="选择档次" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="economy">经济型</SelectItem>
                              <SelectItem value="standard">舒适型</SelectItem>
                              <SelectItem value="premium">豪华型</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full h-12 border-dashed border-2 text-muted-foreground hover:text-primary hover:border-primary/50"
              onClick={() => append({ name: "", quantity: "", unit: "m²", level: "standard" })}
            >
              <Plus className="w-4 h-4 mr-2" />
              新增项目
            </Button>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-sm border-t border-border/50">
              <div className="max-w-md mx-auto">
                <Button type="submit" className="w-full h-12 text-lg font-medium shadow-lg shadow-primary/20">
                  生成报价
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default Index;
