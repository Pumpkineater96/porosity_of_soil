"use client"

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from 'lucide-react';
import type { SensorData } from '@/lib/types';
import { generateSensorInsights } from '@/ai/flows/generate-sensor-insights';
import { useToast } from "@/hooks/use-toast";

type AiInsightCardProps = {
  latestData: SensorData | null;
  disabled: boolean;
};

export function AiInsightCard({ latestData, disabled }: AiInsightCardProps) {
  const [insight, setInsight] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const { toast } = useToast();

  const handleGenerateInsight = async () => {
    if (!latestData) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No data available to generate insights.",
      });
      return;
    }

    setIsGenerating(true);
    setInsight('');
    try {
      const result = await generateSensorInsights({
        temperature: latestData.temperature,
        humidity: latestData.humidity,
        soilMoisturePercent: latestData.soil_moisture_percent,
      });
      setInsight(result.insight);
    } catch (error) {
      console.error("Failed to generate AI insight:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not generate insight. Please try again later.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-primary" />
          AI-Powered Insights
        </CardTitle>
        <CardDescription>
          Get an AI-generated summary of the current sensor readings.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[6rem] flex items-center justify-center">
        {isGenerating && (
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
        )}
        {!isGenerating && !insight && (
            <p className="text-sm text-muted-foreground">Click 'Generate Insight' to analyze the latest data.</p>
        )}
        {insight && <p className="text-sm text-foreground">{insight}</p>}
      </CardContent>
      <CardFooter>
        <Button onClick={handleGenerateInsight} disabled={disabled || isGenerating || !latestData}>
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            "Generate Insight"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
