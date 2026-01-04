"use client";

import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Calculator, Info, Loader2, IndianRupee, Calendar, Briefcase, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { calculateSip, generateProjection, riskProfiles, type ProjectionPoint, type RiskProfile } from "@/lib/finance";
import SipResultsDisplay from "./sip-results-display";

const formSchema = z.object({
  goalAmount: z.coerce.number({invalid_type_error: "Please enter a valid amount."}).positive("Goal amount must be positive.").min(1000, "Goal must be at least ₹1,000."),
  timeHorizon: z.coerce.number({invalid_type_error: "Please enter a valid number of years."}).positive("Time horizon must be at least 1 year.").max(50, "Horizon cannot exceed 50 years."),
  monthlyIncome: z.coerce.number({invalid_type_error: "Please enter a valid amount."}).min(0, "Income cannot be negative."),
  monthlyExpenses: z.coerce.number({invalid_type_error: "Please enter a valid amount."}).min(0, "Expenses cannot be negative."),
  riskProfile: z.enum(["Low", "Medium", "High"], {
    required_error: "Please select your risk profile.",
  }),
}).refine(data => data.monthlyIncome >= data.monthlyExpenses, {
  message: "Income must be greater than or equal to expenses.",
  path: ["monthlyExpenses"],
});

type FormValues = z.infer<typeof formSchema>;

export interface CalculationResult {
  formValues: FormValues;
  monthlySip: number;
  annualReturnRate: number;
  totalInvestment: number;
  totalGains: number;
  maturityValue: number;
  projections: ProjectionPoint[];
  riskProfile: RiskProfile;
  allocation: { equity: number; debt: number };
}

export default function SipCalculator() {
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      riskProfile: "Medium",
      goalAmount: 10000000,
      timeHorizon: 15,
      monthlyIncome: 100000,
      monthlyExpenses: 60000,
    },
  });

  const onSubmit: SubmitHandler<FormValues> = (values) => {
    setIsCalculating(true);
    const { returnRate, equity, debt } = riskProfiles[values.riskProfile as RiskProfile];

    const monthlySip = calculateSip(values.goalAmount, values.timeHorizon, returnRate);
    const projections = generateProjection(monthlySip, values.timeHorizon, returnRate);
    const finalProjection = projections[projections.length - 1];

    setTimeout(() => {
      setResults({
        formValues: values,
        monthlySip,
        annualReturnRate: returnRate,
        totalInvestment: finalProjection.totalInvestment,
        totalGains: finalProjection.gains,
        maturityValue: finalProjection.projectedValue,
        projections,
        riskProfile: values.riskProfile as RiskProfile,
        allocation: { equity, debt },
      });
      setIsCalculating(false);
    }, 500); // Simulate calculation time
  };
  
  const handleGoBack = () => {
    setResults(null);
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
  };

  return (
    <TooltipProvider>
      <div className="w-full max-w-5xl">
        <AnimatePresence mode="wait">
          {results ? (
            <motion.div
              key="results"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={cardVariants}
            >
              <Button onClick={handleGoBack} variant="ghost" className="mb-4 no-print">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Calculator
              </Button>
              <SipResultsDisplay results={results} />
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={cardVariants}
            >
              <Card className="w-full">
                <CardHeader>
                  <CardTitle className="font-headline text-3xl">Plan Your Future</CardTitle>
                  <CardDescription>
                    Define your financial goal and we'll calculate the required monthly investment (SIP).
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                        {/* Goal Section */}
                        <div className="space-y-4 rounded-lg border p-6">
                           <h3 className="font-headline text-xl font-semibold">1. Your Financial Goal</h3>
                           <FormField
                              control={form.control}
                              name="goalAmount"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>I want to achieve (₹)</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <Input type="number" placeholder="e.g., 10,000,000" {...field} className="pl-8"/>
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="timeHorizon"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>In how many years?</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <Input type="number" placeholder="e.g., 15" {...field} className="pl-8"/>
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                        </div>

                        {/* Financials & Risk */}
                        <div className="space-y-4 rounded-lg border p-6">
                           <h3 className="font-headline text-xl font-semibold">2. Your Financial Profile</h3>
                           <FormField
                              control={form.control}
                              name="monthlyIncome"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Current Monthly Income (₹)</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Plus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <Input type="number" placeholder="e.g., 100,000" {...field} className="pl-8" />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="monthlyExpenses"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Current Monthly Expenses (₹)</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Minus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <Input type="number" placeholder="e.g., 60,000" {...field} className="pl-8" />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                        </div>
                      </div>
                       <div className="space-y-4 rounded-lg border p-6">
                         <h3 className="font-headline text-xl font-semibold">3. Your Risk Appetite</h3>
                          <FormField
                            control={form.control}
                            name="riskProfile"
                            render={({ field }) => (
                              <FormItem className="space-y-3">
                                <FormLabel className="flex items-center gap-2">
                                  How much risk are you willing to take?
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>This determines the assumed annual return.</p>
                                      <p>Low: 8%, Medium: 10%, High: 12%</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </FormLabel>
                                <FormControl>
                                  <RadioGroup
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                                  >
                                    {Object.entries(riskProfiles).map(([key, { label }]) => (
                                      <FormItem key={key}>
                                        <FormControl>
                                          <RadioGroupItem value={key} id={key} className="sr-only peer" />
                                        </FormControl>
                                        <FormLabel
                                          htmlFor={key}
                                          className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                        >
                                          {label}
                                        </FormLabel>
                                      </FormItem>
                                    ))}
                                  </RadioGroup>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      <Button type="submit" className="w-full text-lg" size="lg" disabled={isCalculating}>
                        {isCalculating ? (
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        ) : (
                          <Calculator className="mr-2 h-5 w-5" />
                        )}
                        Calculate My SIP
                      </Button>
                      <p className="text-center text-xs text-muted-foreground">
                        <Info className="inline h-3 w-3 mr-1" />
                        This is an educational tool. Not investment advice. Returns are illustrative and not guaranteed.
                      </p>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </TooltipProvider>
  );
}
