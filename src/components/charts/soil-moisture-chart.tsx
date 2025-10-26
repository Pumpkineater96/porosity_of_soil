"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend as ChartLegendComponent, ChartLegendContent } from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import type { SensorData } from '@/lib/types';
import { useMemo } from 'react';

type SoilMoistureChartProps = {
  data: SensorData[];
};

export function SoilMoistureChart({ data }: SoilMoistureChartProps) {
  const chartData = useMemo(() => {
    return data.map(d => ({
      ...d,
      datetime: new Date(d.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
  }, [data]);
  
  const chartConfig = {
    soil_moisture_percent: {
      label: "Soil Moisture",
      color: "hsl(var(--chart-3))",
    },
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Soil Moisture</CardTitle>
        <CardDescription>Last {data.length} readings</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
          <ResponsiveContainer>
            <AreaChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSoil" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartConfig.soil_moisture_percent.color} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={chartConfig.soil_moisture_percent.color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="datetime"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
                unit="%"
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
               <ChartLegendComponent content={<ChartLegendContent />} />
              <Area
                dataKey="soil_moisture_percent"
                name="Soil Moisture"
                type="natural"
                fill="url(#colorSoil)"
                stroke={chartConfig.soil_moisture_percent.color}
                stackId="a"
                 strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
