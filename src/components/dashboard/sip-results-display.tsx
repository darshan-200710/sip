"use client";

import type { FC } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, PieChart, IndianRupee, FileDown, Info, Download } from 'lucide-react';
import type { CalculationResult } from "./sip-calculator";
import ProjectionChart from './projection-chart';
import AllocationPieChart from './allocation-pie-chart';
import DynamicAdjustmentTool from './dynamic-adjustment-tool';

interface SipResultsDisplayProps {
  results: CalculationResult;
}

const SipResultsDisplay: FC<SipResultsDisplayProps> = ({ results }) => {
  const { 
    monthlySip,
    maturityValue, 
    totalInvestment,
    totalGains,
    annualReturnRate,
    allocation,
    projections,
    formValues,
    riskProfile
  } = results;

  const handlePrint = () => {
    window.print();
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
    <div className="space-y-6 printable-area print-bg-white print-text-black">
      <Card className="print-card">
        <CardHeader className="pb-2">
            <CardTitle className="font-headline text-3xl print-text-black">Your Goal Plan</CardTitle>
            <CardDescription className="print-text-black">
                To achieve your goal of <strong className="font-semibold text-primary print-text-black">{formatCurrency(formValues.goalAmount)}</strong> in <strong className="font-semibold text-primary print-text-black">{formValues.timeHorizon} years</strong>.
            </CardDescription>
        </CardHeader>
        <CardContent>
             <div className="text-center bg-muted/50 rounded-lg p-6">
                <p className="text-lg text-muted-foreground print-text-black">You need to invest</p>
                <p className="font-bold text-5xl text-primary my-2 print-text-black">{formatCurrency(monthlySip)}</p>
                <p className="text-lg text-muted-foreground print-text-black">per month</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 text-center">
                <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground print-text-black">Projected Amount</p>
                    <p className="text-2xl font-bold print-text-black">{formatCurrency(maturityValue)}</p>
                </div>
                <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground print-text-black">Total Investment</p>
                    <p className="text-2xl font-bold print-text-black">{formatCurrency(totalInvestment)}</p>
                </div>
                <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground print-text-black">Wealth Gained</p>
                    <p className="text-2xl font-bold print-text-black">{formatCurrency(totalGains)}</p>
                </div>
            </div>
        </CardContent>
        <CardFooter className="flex-col items-start gap-2 text-xs text-muted-foreground">
             <div className="flex items-center gap-2">
                <Info className="h-3 w-3" />
                <span>Based on an expected annual return of {annualReturnRate}%.</span>
            </div>
             <div className="flex items-center gap-2">
                <Info className="h-3 w-3" />
                <span>This is an educational tool. Not investment advice. Returns are illustrative and not guaranteed.</span>
            </div>
        </CardFooter>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3 print-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline print-text-black"><TrendingUp /> Investment Projection</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] w-full print-p-0">
            <ProjectionChart data={projections} />
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-2 print-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline print-text-black"><PieChart /> Asset Allocation</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] w-full print-p-0">
            <AllocationPieChart data={allocation} />
          </CardContent>
        </Card>
      </div>

      <DynamicAdjustmentTool results={results} />

      <div className="text-center mt-6 no-print">
        <Button onClick={handlePrint} size="lg">
          <Download className="mr-2 h-4 w-4" />
          Download Report (PDF)
        </Button>
      </div>
    </div>
  );
};

export default SipResultsDisplay;
