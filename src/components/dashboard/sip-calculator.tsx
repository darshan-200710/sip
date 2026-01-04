"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Calculator, Info, Loader2, IndianRupee, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { calculateSip, generateProjection, calculateReturnFromAllocation } from "@/lib/finance";
import type { ProjectionPoint } from "@/lib/finance";
import SipResultsDisplay from "./sip-results-display";
import { useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";

const formSchema = z.object({
  goalAmount: z.coerce.number({invalid_type_error: "Please enter a valid amount."}).positive("Goal amount must be positive.").min(1000, "Goal must be at least ₹1,000."),
  timeHorizon: z.coerce.number({invalid_type_error: "Please enter a valid number of years."}).positive("Time horizon must be at least 1 year.").max(50, "Horizon cannot exceed 50 years."),
  equityAllocation: z.coerce.number().min(0).max(100),
  expectedEquityReturn: z.coerce.number().min(0, "Return must be positive").max(50, "Return seems too high"),
  expectedDebtReturn: z.coerce.number().min(0, "Return must be positive").max(20, "Return seems too high"),
});

type FormValues = z.infer<typeof formSchema>;

const profileSchema = z.object({
  email: z.string().email(),
  monthlyIncome: z.coerce.number().min(0, "Income cannot be negative."),
  monthlyExpenses: z.coerce.number().min(0, "Expenses cannot be negative."),
});

type ProfileFormValues = z.infer<typeof profileSchema>;


export interface CalculationResult {
  formValues: FormValues & {monthlyIncome: number, monthlyExpenses: number};
  monthlySip: number;
  annualReturnRate: number;
  totalInvestment: number;
  totalGains: number;
  maturityValue: number;
  projections: ProjectionPoint[];
  allocation: { equity: number; debt: number };
}

export default function SipCalculator() {
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<ProfileFormValues>(userDocRef);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goalAmount: 10000000,
      timeHorizon: 15,
      equityAllocation: 60,
      expectedEquityReturn: 15,
      expectedDebtReturn: 7,
    },
  });
  
  const equityAllocation = form.watch('equityAllocation');
  const expectedEquityReturn = form.watch('expectedEquityReturn');
  const expectedDebtReturn = form.watch('expectedDebtReturn');
  const calculatedReturn = calculateReturnFromAllocation(equityAllocation, expectedEquityReturn, expectedDebtReturn);

  const onSubmit: SubmitHandler<FormValues> = (values) => {
    setIsCalculating(true);
    const { equityAllocation, expectedEquityReturn, expectedDebtReturn } = values;
    const annualReturnRate = calculateReturnFromAllocation(equityAllocation, expectedEquityReturn, expectedDebtReturn);
    const allocation = { equity: equityAllocation, debt: 100 - equityAllocation };
    const monthlyIncome = userProfile?.monthlyIncome || 0;
    const monthlyExpenses = userProfile?.monthlyExpenses || 0;

    const monthlySip = calculateSip(values.goalAmount, values.timeHorizon, annualReturnRate);
    const projections = generateProjection(monthlySip, values.timeHorizon, annualReturnRate);
    const finalProjection = projections[projections.length - 1];

    setTimeout(() => {
      setResults({
        formValues: { ...values, monthlyIncome, monthlyExpenses },
        monthlySip,
        annualReturnRate,
        totalInvestment: finalProjection.totalInvestment,
        totalGains: finalProjection.gains,
        maturityValue: finalProjection.projectedValue,
        projections,
        allocation,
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

  if(isProfileLoading){
    return <Loader2 className="h-8 w-8 animate-spin" />
  }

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
                        <div className="space-y-4 rounded-lg border p-6">
                           <h3 className="font-headline text-xl font-semibold">2. Your Financial Profile</h3>
                            <div className="space-y-2">
                                <p className="text-sm font-medium">Monthly Income: <span className="font-bold">₹{userProfile?.monthlyIncome.toLocaleString('en-IN') || 0}</span></p>
                                <p className="text-sm font-medium">Monthly Expenses: <span className="font-bold">₹{userProfile?.monthlyExpenses.toLocaleString('en-IN') || 0}</span></p>
                                <p className="text-sm font-medium">Disposable Income: <span className="font-bold text-green-600">₹{((userProfile?.monthlyIncome || 0) - (userProfile?.monthlyExpenses || 0)).toLocaleString('en-IN')}</span></p>
                                <Button asChild variant="link" className="p-0 h-auto">
                                  <Link href="/profile">Edit in profile</Link>
                                </Button>
                            </div>
                        </div>
                      </div>
                       <div className="space-y-4 rounded-lg border p-6">
                         <h3 className="font-headline text-xl font-semibold">3. Investment Strategy</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <FormField
                              control={form.control}
                              name="equityAllocation"
                              render={({ field }) => (
                                <FormItem>
                                  <div className="flex justify-between items-baseline">
                                      <FormLabel>Asset Allocation</FormLabel>
                                  </div>
                                  <div className="flex gap-4 items-center">
                                    <span className="text-sm font-medium text-muted-foreground">Debt</span>
                                     <FormControl>
                                        <Slider
                                            min={0}
                                            max={100}
                                            step={5}
                                            value={[field.value]}
                                            onValueChange={(value) => field.onChange(value[0])}
                                        />
                                    </FormControl>
                                    <span className="text-sm font-medium text-muted-foreground">Equity</span>
                                  </div>
                                  <div className="flex justify-between items-center text-sm font-medium mt-2">
                                     <span>Debt: {100 - field.value}%</span>
                                     <span>Equity: {field.value}%</span>
                                  </div>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <div className="space-y-4">
                               <FormField
                                control={form.control}
                                name="expectedEquityReturn"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Expected Equity Return (%)</FormLabel>
                                    <FormControl>
                                        <Input type="number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                               <FormField
                                control={form.control}
                                name="expectedDebtReturn"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Expected Debt Return (%)</FormLabel>
                                    <FormControl>
                                        <Input type="number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                          </div>
                           <div className="!mt-6 rounded-lg bg-muted p-3 text-center">
                                <p className="text-sm text-muted-foreground">Estimated Annual Return</p>
                                <p className="text-2xl font-bold text-primary">{calculatedReturn.toFixed(2)}%</p>
                           </div>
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
