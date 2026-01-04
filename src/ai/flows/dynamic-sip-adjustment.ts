'use server';

/**
 * @fileOverview This file defines a Genkit flow for dynamically adjusting SIP amounts based on income changes.
 *
 * adjustSipAmount - A function that handles the SIP amount adjustment process.
 * DynamicSipAdjustmentInput - The input type for the adjustSipAmount function.
 * DynamicSipAdjustmentOutput - The return type for the adjustSipAmount function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DynamicSipAdjustmentInputSchema = z.object({
  currentSip: z.number().describe('The current monthly SIP amount.'),
  incomeChangePercentage: z.number().describe('The percentage change in monthly income (e.g., 5 for a 5% increase, -3 for a 3% decrease).'),
  expenseBufferPercentage: z.number().default(0.1).describe('The percentage of income to maintain as an expense buffer (e.g., 0.1 for 10%).'),
  riskProfile: z.enum(['Low', 'Medium', 'High']).describe('The user risk profile.'),
  goalAmount: z.number().describe('The total financial goal amount.'),
  timeHorizonYears: z.number().describe('The number of years for the investment time horizon.'),
});

export type DynamicSipAdjustmentInput = z.infer<typeof DynamicSipAdjustmentInputSchema>;

const DynamicSipAdjustmentOutputSchema = z.object({
  adjustedSip: z.number().describe('The adjusted monthly SIP amount.'),
  reasoning: z.string().describe('The reasoning behind the SIP adjustment.'),
});

export type DynamicSipAdjustmentOutput = z.infer<typeof DynamicSipAdjustmentOutputSchema>;

export async function adjustSipAmount(input: DynamicSipAdjustmentInput): Promise<DynamicSipAdjustmentOutput> {
  return dynamicSipAdjustmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dynamicSipAdjustmentPrompt',
  input: {schema: DynamicSipAdjustmentInputSchema},
  output: {schema: DynamicSipAdjustmentOutputSchema},
  prompt: `You are a financial advisor. A user has experienced a change in income and wants to adjust their SIP amount to stay on track with their financial goals.

  Here's the user's current situation:
  * Current SIP amount: {{{currentSip}}}
  * Income change percentage: {{{incomeChangePercentage}}}%
  * Expense buffer percentage: {{{expenseBufferPercentage}}}%
  * Risk profile: {{{riskProfile}}}
  * Goal amount: {{{goalAmount}}}
  * Time horizon: {{{timeHorizonYears}}} years

  Consider the user's risk profile and expense buffer when recommending an adjusted SIP amount. Explain your reasoning. Return the result as a JSON object.

  Ensure the \"adjustedSip\" is a number and the \"reasoning\" is a detailed explanation.  The reasoning should state by how much the SIP was adjusted and the justification for that adjustment.

  The result MUST be a JSON object matching this schema:
  {
    "adjustedSip": number,
    "reasoning": string
  }`,
});

const dynamicSipAdjustmentFlow = ai.defineFlow(
  {
    name: 'dynamicSipAdjustmentFlow',
    inputSchema: DynamicSipAdjustmentInputSchema,
    outputSchema: DynamicSipAdjustmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
