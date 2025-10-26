"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import type { SensorData } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { StatCard } from '@/components/stat-card';
import { TempHumidityChart } from '@/components/charts/temp-humidity-chart';
import { SoilMoistureChart } from '@/components/charts/soil-moisture-chart';
import { DataTable } from '@/components/data-table';
import { AiInsightCard } from '@/components/ai-insight-card';

import { Thermometer, Droplets, Sprout, Database, FileDown, Trash2, Loader2, Signal, SignalLow, Play, Square, TestTubeDiagonal } from 'lucide-react';

const CHART_DATA_POINTS = 100;

// Helper to generate sample data
const generateSampleData = (count = 50) => {
  const now = Math.floor(Date.now() / 1000);
  const data: { [key: number]: SensorData } = {};
  for (let i = 0; i < count; i++) {
    const timestamp = now - (count - i - 1) * 300; // 5 min intervals
    data[timestamp] = {
      timestamp: timestamp,
      datetime: new Date(timestamp * 1000).toISOString(),
      temperature: 20 + Math.random() * 10,
      humidity: 40 + Math.random() * 30,
      soil_moisture_percent: 30 + Math.random() * 40,
      soil_moisture_raw: 1500 + Math.floor(Math.random() * 2000),
    };
  }
  return data;
};

// Helper to export data to CSV
const exportToCsv = (data: SensorData[]) => {
  const headers = "timestamp,datetime,temperature,humidity,soil_moisture_percent,soil_moisture_raw";
  const rows = data.map(d =>
    [d.timestamp, d.datetime, d.temperature, d.humidity, d.soil_moisture_percent, d.soil_moisture_raw].join(',')
  );
  const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  const timestamp = new Date().toISOString().replace(/[:.-]/g, '').slice(0, 15);
  link.setAttribute("download", `sensor_data_${timestamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


export default function Dashboard() {
  const [host, setHost] = useState<string>('');
  const [tempHost, setTempHost] = useState<string>('');
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [data, setData] = useState<SensorData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isClearConfirmOpen, setClearConfirmOpen] = useState<boolean>(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const { toast } = useToast();

  const sortedData = useMemo(() => [...data].sort((a, b) => b.timestamp - a.timestamp), [data]);
  const latestData = useMemo(() => sortedData[0] || null, [sortedData]);
  const chartData = useMemo(() => sortedData.slice(0, CHART_DATA_POINTS).reverse(), [sortedData]);

  const handleConnect = async () => {
    if (!tempHost) {
      toast({ variant: 'destructive', title: 'Error', description: 'Firebase Host is required.' });
      return;
    }
    setIsConnecting(true);
    setIsLoading(true);

    try {
      const response = await fetch(`https://${tempHost}/sensor_logs.json`);
      if (!response.ok) throw new Error(`Connection failed: ${response.statusText}`);
      
      const responseData = await response.json();
      const parsedData = responseData ? Object.values(responseData) : [];
      setData(parsedData as SensorData[]);
      setHost(tempHost);
      setIsConnected(true);
      toast({ title: 'Success', description: 'Connected to Firebase.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Connection Failed', description: error.message });
      setIsConnected(false);
    } finally {
      setIsConnecting(false);
      setIsLoading(false);
    }
  };
  
  const handleDisconnect = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setIsConnected(false);
    setHost('');
    toast({ title: 'Disconnected', description: 'Real-time connection closed.' });
  };
  
  useEffect(() => {
    if (!isConnected || !host) return;

    eventSourceRef.current = new EventSource(`https://${host}/sensor_logs.json`);
    
    eventSourceRef.current.addEventListener('put', (e) => {
      const eventData = JSON.parse(e.data);
      const newData = eventData.data ? Object.values(eventData.data) : [];
      setData(newData as SensorData[]);
    });

    eventSourceRef.current.addEventListener('patch', (e) => {
      const eventData = JSON.parse(e.data);
      const newEntry = eventData.data as SensorData;
      setData(prev => [...prev, newEntry]);
    });

    eventSourceRef.current.onerror = () => {
      toast({ variant: 'destructive', title: 'Real-time Error', description: 'Connection lost. Please reconnect.' });
      handleDisconnect();
    };

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [isConnected, host]);

  const handleSeedData = async () => {
    if (!host) {
       toast({ variant: 'destructive', title: 'Not Connected', description: 'Please connect to Firebase first.' });
       return;
    }
    try {
      const sampleData = generateSampleData();
      const response = await fetch(`https://${host}/sensor_logs.json`, {
        method: 'PATCH',
        body: JSON.stringify(sampleData),
      });
      if (!response.ok) throw new Error('Failed to seed data.');
      toast({ title: 'Success', description: 'Sample data has been added.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleClearData = async () => {
    setClearConfirmOpen(false);
    if (!host) {
       toast({ variant: 'destructive', title: 'Not Connected', description: 'Please connect to Firebase first.' });
       return;
    }
    try {
      const response = await fetch(`https://${host}/sensor_logs.json`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to clear data.');
      setData([]);
      toast({ title: 'Success', description: 'All sensor data has been cleared.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Firebase Configuration</CardTitle>
          <CardDescription>Enter your Firebase Realtime Database host to begin.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder="your-project-id-default-rtdb.firebaseio.com"
              value={tempHost}
              onChange={(e) => setTempHost(e.target.value)}
              disabled={isConnected || isConnecting}
              className="font-code"
            />
            {!isConnected ? (
              <Button onClick={handleConnect} disabled={isConnecting || !tempHost}>
                {isConnecting ? <Loader2 className="animate-spin" /> : <Play />}
                Connect
              </Button>
            ) : (
              <Button variant="destructive" onClick={handleDisconnect}>
                <Square /> Disconnect
              </Button>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex-wrap gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            Status:
            {isConnected ? 
              <span className="flex items-center gap-1 text-green-600"><Signal /> Connected</span> : 
              <span className="flex items-center gap-1 text-red-600"><SignalLow /> Disconnected</span>
            }
          </div>
          {isConnected && (
            <div className="flex gap-2 ml-auto">
               <Button size="sm" variant="outline" onClick={handleSeedData}><TestTubeDiagonal /> Seed Data</Button>
               <Button size="sm" variant="outline" onClick={() => exportToCsv(sortedData)} disabled={!data.length}><FileDown /> Export CSV</Button>
               <Button size="sm" variant="destructive" onClick={() => setClearConfirmOpen(true)} disabled={!data.length}><Trash2 /> Clear Data</Button>
            </div>
          )}
        </CardFooter>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Latest Temperature" value={latestData?.temperature.toFixed(1) ?? 'N/A'} unit="°C" icon={Thermometer} isLoading={isLoading} />
        <StatCard title="Latest Humidity" value={latestData?.humidity.toFixed(1) ?? 'N/A'} unit="%" icon={Droplets} isLoading={isLoading} />
        <StatCard title="Latest Soil Moisture" value={latestData?.soil_moisture_percent ?? 'N/A'} unit="%" icon={Sprout} isLoading={isLoading} />
        <StatCard title="Total Readings" value={data.length} icon={Database} isLoading={isLoading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
            <TempHumidityChart data={chartData} />
        </div>
        <div className="lg:col-span-2">
           <SoilMoistureChart data={chartData} />
        </div>
      </div>
      
       <div className="grid gap-6">
         <AiInsightCard latestData={latestData} disabled={!isConnected} />
       </div>

      <DataTable data={sortedData} />

      <AlertDialog open={isClearConfirmOpen} onOpenChange={setClearConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all sensor data from your Firebase Realtime Database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Yes, clear all data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
