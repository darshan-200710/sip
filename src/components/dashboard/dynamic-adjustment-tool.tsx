"use client";

import { useState, useTransition } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wand2, Loader2, IndianRupee, Bot } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from "@/hooks/use-toast";
import { getDynamicSipAdjustment } from '@/app/actions';
import type { CalculationResult } from './sip-calculator';

const adjustmentSchema = z.object({
  incomeChange: z.coerce.number({invalid_type_error: 'Must be a number'}).min(-50, 'Decrease cannot be more than 50%').max(200, 'Increase cannot be more than 200%'),
});
type AdjustmentFormValues = z.infer<typeof adjustmentSchema>;

interface DynamicAdjustmentToolProps {
  results: CalculationResult;
}

export default function DynamicAdjustmentTool({ results }: DynamicAdjustmentToolProps) {
  const [isPending, startTransition] = useTransition();
  const [adjustmentResult, setAdjustmentResult] = useState<{ adjustedSip: number; reasoning: string } | null>(null);
  const { toast } = useToast();

  const form = useForm<AdjustmentFormValues>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: { incomeChange: 10 },
  });

  const getRiskProfileFromAllocation = (equityAllocation: number): 'Low' | 'Medium' | 'High' => {
      if (equityAllocation <= 40) return 'Low';
      if (equityAllocation <= 70) return 'Medium';
      return 'High';
  }

  const onSubmit: SubmitHandler<AdjustmentFormValues> = (values) => {
    startTransition(async () => {
      setAdjustmentResult(null);
      const res = await getDynamicSipAdjustment({
        currentSip: results.monthlySip,
        incomeChangePercentage: values.incomeChange,
        riskProfile: getRiskProfileFromAllocation(results.allocation.equity),
        goalAmount: results.formValues.goalAmount,
        timeHorizonYears: results.formValues.timeHorizon,
        expenseBufferPercentage: 0.1, // Default 10% buffer
      });

      if (res.success && res.data) {
        setAdjustmentResult(res.data);
      } else {
        toast({
          variant: "destructive",
          title: "AI Adjustment Failed",
          description: res.error || "Could not get a recommendation. Please try again.",
        });
      }
    });
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };


  return (
    <Card className="no-print print-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline print-text-black"><Wand2 /> Dynamic SIP Adjustment (AI)</CardTitle>
        <CardDescription className="print-text-black">
          Income changed? Use our AI tool to get a recommendation for your new SIP amount.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col sm:flex-row items-start gap-4">
            <FormField
              control={form.control}
              name="incomeChange"
              render={({ field }) => (
                <FormItem className="w-full sm:w-auto flex-grow">
                  <FormLabel>Percentage change in income (%)</FormLabel>
                  <FormControl>
                     <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground font-bold">%</span>
                        <Input type="number" placeholder="e.g. 10 for 10% increase" {...field} className="pl-8" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="w-full sm:w-auto">
              <FormLabel className="opacity-0 hidden sm:block">Adjust</FormLabel>
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Get AI Advice
              </Button>
            </div>
          </form>
        </Form>
        {adjustmentResult && (
          <Alert className="mt-6 border-primary/50">
            <Bot className="h-4 w-4" />
            <AlertTitle className="font-headline text-lg text-primary">AI Recommendation</AlertTitle>
            <AlertDescription className="space-y-2">
              <p>{adjustmentResult.reasoning}</p>
              <div className="flex items-baseline gap-2 rounded-lg bg-muted p-3">
                 <p className="text-sm">New recommended monthly SIP:</p>
                 <p className="text-xl font-bold text-primary">{formatCurrency(adjustmentResult.adjustedSip)}</p>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
