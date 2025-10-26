"use client"

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { SensorData } from '@/lib/types';

type DataTableProps = {
  data: SensorData[];
};

const ITEMS_PER_PAGE = 10;

export function DataTable({ data }: DataTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  
  const totalPages = Math.max(1, Math.ceil(data.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentData = data.slice(startIndex, endIndex);

  const goToNextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const goToPreviousPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
  
  // Reset to page 1 if data changes and current page is out of bounds
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [data, currentPage, totalPages]);


  return (
    <Card>
      <CardHeader>
        <CardTitle>All Sensor Readings</CardTitle>
        <CardDescription>Browse through all historical sensor data.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <ScrollArea className="h-96 w-full">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                  <TableHead>Date & Time</TableHead>
                  <TableHead className="text-right">Temp (°C)</TableHead>
                  <TableHead className="text-right">Humidity (%)</TableHead>
                  <TableHead className="text-right">Soil Moisture (%)</TableHead>
                  <TableHead className="text-right">Soil Moisture (Raw)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.length > 0 ? (
                  currentData.map((d) => (
                    <TableRow key={d.timestamp}>
                      <TableCell className="font-medium">{new Date(d.timestamp * 1000).toLocaleString()}</TableCell>
                      <TableCell className="text-right">{d.temperature.toFixed(1)}</TableCell>
                      <TableCell className="text-right">{d.humidity.toFixed(1)}</TableCell>
                      <TableCell className="text-right">{d.soil_moisture_percent.toFixed(1)}</TableCell>
                      <TableCell className="text-right">{d.soil_moisture_raw}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No data available. Waiting for connection...
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
        <div className="flex items-center justify-end space-x-2 py-4">
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousPage}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextPage}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
