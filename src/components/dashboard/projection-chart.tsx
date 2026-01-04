"use client"

import type { FC } from 'react';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ProjectionPoint } from '@/lib/finance';
import { ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

interface ProjectionChartProps {
  data: ProjectionPoint[];
}

const ProjectionChart: FC<ProjectionChartProps> = ({ data }) => {
  const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 10000000) {
      return `₹${(value / 10000000).toFixed(2)} Cr`;
    }
    if (Math.abs(value) >= 100000) {
      return `₹${(value / 100000).toFixed(2)} L`;
    }
    return `₹${value.toLocaleString('en-IN')}`;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{
          top: 5,
          right: 20,
          left: 30,
          bottom: 5,
        }}
      >
        <defs>
          <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
          </linearGradient>
           <linearGradient id="colorInvestment" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.4}/>
            <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis 
          dataKey="year" 
          stroke="hsl(var(--muted-foreground))"
          tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
          tickLine={{ stroke: 'hsl(var(--muted-foreground))' }}
          label={{ value: "Years", position: "insideBottom", offset: -5, fill: 'hsl(var(--foreground))', fontSize: 12 }}
        />
        <YAxis 
          tickFormatter={formatCurrency} 
          stroke="hsl(var(--muted-foreground))"
          tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
          tickLine={{ stroke: 'hsl(var(--muted-foreground))' }}
        />
        <ChartTooltip
          cursor={{ stroke: "hsl(var(--accent))", strokeWidth: 1, strokeDasharray: "3 3" }}
          content={({ active, payload, label }) => {
            if (active && payload && payload.length) {
              return (
                <div className="rounded-lg border bg-background p-2 shadow-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col space-y-1">
                      <span className="text-[0.70rem] uppercase text-muted-foreground">
                        Year
                      </span>
                      <span className="font-bold text-muted-foreground">
                        {label}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 grid gap-1.5">
                     <div className="flex items-center gap-2">
                       <div className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-[hsl(var(--primary))]"></div>
                       <p className="text-sm text-muted-foreground">Projected Value</p>
                       <p className="ml-auto text-sm font-semibold">{formatCurrency(payload[0].value as number)}</p>
                    </div>
                     <div className="flex items-center gap-2">
                       <div className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-[hsl(var(--muted-foreground))]"></div>
                       <p className="text-sm text-muted-foreground">Total Investment</p>
                       <p className="ml-auto text-sm font-semibold">{formatCurrency(payload[1].value as number)}</p>
                    </div>
                  </div>
                </div>
              );
            }
            return null;
          }}
        />
        <Legend wrapperStyle={{fontSize: "14px"}}/>
        <Area type="monotone" dataKey="projectedValue" name="Projected Value" stroke="hsl(var(--primary))" fill="url(#colorProjected)" strokeWidth={2} />
        <Area type="monotone" dataKey="totalInvestment" name="Total Investment" stroke="hsl(var(--muted-foreground))" fill="url(#colorInvestment)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default ProjectionChart;
