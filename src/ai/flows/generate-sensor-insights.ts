'use server';

/**
 * @fileOverview A flow to generate insights from sensor data.
 *
 * - generateSensorInsights - A function that generates insights from sensor data.
 * - GenerateSensorInsightsInput - The input type for the generateSensorInsights function.
 * - GenerateSensorInsightsOutput - The return type for the generateSensorInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSensorInsightsInputSchema = z.object({
  temperature: z.number().describe('The current temperature.'),
  humidity: z.number().describe('The current humidity.'),
  soilMoisturePercent: z.number().describe('The current soil moisture percentage.'),
});
export type GenerateSensorInsightsInput = z.infer<typeof GenerateSensorInsightsInputSchema>;

const GenerateSensorInsightsOutputSchema = z.object({
  insight: z.string().describe('An AI-generated insight summarizing the current sensor data.'),
});
export type GenerateSensorInsightsOutput = z.infer<typeof GenerateSensorInsightsOutputSchema>;

export async function generateSensorInsights(input: GenerateSensorInsightsInput): Promise<GenerateSensorInsightsOutput> {
  return generateSensorInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSensorInsightsPrompt',
  input: {schema: GenerateSensorInsightsInputSchema},
  output: {schema: GenerateSensorInsightsOutputSchema},
  prompt: `You are an AI assistant that analyzes sensor data and provides concise insights.

  Based on the following sensor readings, provide a brief insight highlighting any potential issues or noteworthy patterns:

  Temperature: {{temperature}}°C
  Humidity: {{humidity}}%
  Soil Moisture: {{soilMoisturePercent}}%
  `,
});

const generateSensorInsightsFlow = ai.defineFlow(
  {
    name: 'generateSensorInsightsFlow',
    inputSchema: GenerateSensorInsightsInputSchema,
    outputSchema: GenerateSensorInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
