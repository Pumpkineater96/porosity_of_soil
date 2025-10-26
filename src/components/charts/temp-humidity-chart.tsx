"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import type { SensorData } from '@/lib/types';
import { useMemo } from 'react';

type TempHumidityChartProps = {
  data: SensorData[];
};

export function TempHumidityChart({ data }: TempHumidityChartProps) {
  const chartData = useMemo(() => {
    return data.map(d => ({
      ...d,
      datetime: new Date(d.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
  }, [data]);

  const chartConfig = {
    temperature: {
      label: "Temperature",
      color: "hsl(var(--chart-1))",
    },
    humidity: {
      label: "Humidity",
      color: "hsl(var(--chart-2))",
    },
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Temperature & Humidity</CardTitle>
        <CardDescription>Last {data.length} readings</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="datetime"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
              />
              <YAxis
                yAxisId="left"
                stroke={chartConfig.temperature.color}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
                unit="°C"
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke={chartConfig.humidity.color}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
                unit="%"
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Legend content={<ChartLegendContent />} />
              <Line
                yAxisId="left"
                dataKey="temperature"
                name="Temperature"
                type="natural"
                stroke={chartConfig.temperature.color}
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="right"
                dataKey="humidity"
                name="Humidity"
                type="natural"
                stroke={chartConfig.humidity.color}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
