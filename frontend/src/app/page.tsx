"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpRight,
  BadgeCheck,
  BadgeDollarSign,
  Banknote,
  BarChart3,
  Building2,
  Download,
  FileSpreadsheet,
  Gauge,
  Info,
  LayoutDashboard,
  Percent,
  Settings2,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
  SimulatorInputs,
} from "@/lib/simulator";
import { useRbfSimulator } from "@/hooks/use-rbf-simulator";

type SliderSpec = {
  key: keyof SimulatorInputs;
  testId: string;
  label: string;
  icon: typeof BadgeDollarSign;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  note?: string;
};

type ChartRow = {
  month: number;
  revenue: number;
  payment: number;
  cumulativePaid: number;
  remainingCap: number;
};

const sliderSpecs: SliderSpec[] = [
  {
    key: "investmentAmount",
    testId: "investment-amount",
    label: "Investment Amount",
    icon: BadgeDollarSign,
    min: 250_000,
    max: 2_000_000,
    step: 25_000,
    format: formatCompactCurrency,
  },
  {
    key: "monthlyRevenue",
    testId: "monthly-revenue",
    label: "Monthly Revenue",
    icon: Banknote,
    min: 50_000,
    max: 500_000,
    step: 10_000,
    format: formatCompactCurrency,
  },
  {
    key: "monthlyGrowthRate",
    testId: "monthly-growth-rate",
    label: "Growth Rate",
    icon: TrendingUp,
    min: -0.05,
    max: 0.2,
    step: 0.005,
    format: formatPercent,
    note: "Benchmarked against World Bank GDP growth.",
  },
  {
    key: "repaymentCapMultiple",
    testId: "repayment-cap",
    label: "Repayment Cap",
    icon: Percent,
    min: 1.2,
    max: 3,
    step: 0.05,
    format: (value) => `${value.toFixed(2)}x`,
  },
  {
    key: "revenueSharePercent",
    testId: "revenue-share",
    label: "Revenue Share",
    icon: BarChart3,
    min: 0.03,
    max: 0.15,
    step: 0.005,
    format: formatPercent,
    note: "Defines the monthly take from topline revenue.",
  },
  {
    key: "postMoneyValuation",
    testId: "post-money-valuation",
    label: "Post-Money Valuation",
    icon: Building2,
    min: 1_000_000,
    max: 20_000_000,
    step: 250_000,
    format: formatCompactCurrency,
  },
  {
    key: "exitValue",
    testId: "exit-value",
    label: "Exit Value",
    icon: ArrowUpRight,
    min: 5_000_000,
    max: 100_000_000,
    step: 1_000_000,
    format: formatCompactCurrency,
  },
];

const shellVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
  hover: {
    y: -4,
    scale: 1.01,
    transition: { duration: 0.18, ease: "easeOut" },
  },
} as const;

const microVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" },
  },
} as const;

function toChartRows(
  scenario: ReturnType<typeof useRbfSimulator>["scenario"],
): ChartRow[] {
  return (
    scenario?.amortization.map((point) => ({
      month: point.month,
      revenue: point.revenue,
      payment: point.payment,
      cumulativePaid: point.cumulative_paid,
      remainingCap: point.remaining_cap,
    })) ?? []
  );
}

function compactTick(value: number) {
  return formatCompactCurrency(value).replace(".0", "");
}

function MotionCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={cardVariants} whileHover="hover">
      <Card className={className}>{children}</Card>
    </motion.div>
  );
}

function InputSlider({
  spec,
  value,
  onChange,
  macroHint,
}: {
  spec: SliderSpec;
  value: number;
  onChange: (next: number) => void;
  macroHint?: ReactNode;
}) {
  const Icon = spec.icon;

  return (
    <motion.div
      variants={microVariants}
      className="space-y-3"
      data-testid={`control-${spec.testId}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Icon className="h-4 w-4 text-primary" />
            <span>{spec.label}</span>
            {macroHint ? <span className="text-primary/80">{macroHint}</span> : null}
          </div>
          {spec.note ? <p className="text-xs text-slate-500">{spec.note}</p> : null}
        </div>
        <span
          className="font-mono text-sm text-white"
          data-testid={`${spec.testId}-value`}
        >
          {spec.format(value)}
        </span>
      </div>
      <Slider
        data-testid={`${spec.testId}-slider`}
        value={[value]}
        max={spec.max}
        min={spec.min}
        step={spec.step}
        onValueChange={(next) => onChange(next[0] ?? value)}
      />
    </motion.div>
  );
}

function ChartPanel({
  title,
  icon: Icon,
  children,
  status,
}: {
  title: string;
  icon: typeof BarChart3;
  children: ReactNode;
  status?: string;
}) {
  return (
    <Card className="min-h-[360px] border-white/10 bg-black/40 shadow-2xl shadow-black/20 backdrop-blur transition-shadow hover:shadow-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3 text-base text-white">
          <span className="flex items-center gap-2">
            <Icon className="h-5 w-5 text-primary" />
            {title}
          </span>
          {status ? <span className="text-xs text-slate-400">{status}</span> : null}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const content = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportAmortization(scenario: ReturnType<typeof useRbfSimulator>["scenario"]) {
  if (!scenario) return;
  const headers = ["Month", "Revenue", "Payment", "Remaining Cap"];
  const rows = scenario.amortization.map((p) => [
    p.month,
    p.revenue.toFixed(2),
    p.payment.toFixed(2),
    p.remaining_cap.toFixed(2),
  ]);
  downloadCsv("rbf_repayment_plan.csv", [headers, ...rows]);
}

function downloadSampleData() {
  const headers = ["Sector", "Typical Growth (%)", "RBF Cap", "Revenue Share (%)"];
  const rows = [
    ["SaaS", "15", "1.5x", "8"],
    ["E-commerce", "25", "2.0x", "12"],
    ["DTC", "10", "1.8x", "10"],
    ["Fintech", "20", "2.5x", "6"],
  ];
  downloadCsv("rbf_sample_benchmarks.csv", [headers, ...rows]);
}

function getInsights(
  scenario: ReturnType<typeof useRbfSimulator>["scenario"],
  macro: ReturnType<typeof useRbfSimulator>["macroContext"]
) {
  if (!scenario) return [];
  const list = [];

  const apr = scenario.effective_apr_percent ?? 0;
  if (apr > (macro?.risk_free_rate.value ?? 4) + 15) {
    list.push("High capital cost relative to market benchmarks.");
  } else {
    list.push("Competitive APR for non-dilutive capital.");
  }

  if ((scenario.months_to_repay ?? 0) < 24) {
    list.push("Rapid repayment velocity detected.");
  } else {
    list.push("Extended repayment horizon provides cash-flow buffer.");
  }

  if (scenario.equity_comparison.founder_exit_cost > scenario.equity_comparison.rbf_total_cost * 3) {
    list.push("Significant ownership preservation advantage.");
  }

  return list;
}

export default function Home() {
  const [isStressTest, setIsStressTest] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMetadataOpen, setIsMetadataOpen] = useState(false);
  
  const stressOverrides = useMemo(() => (isStressTest ? { monthlyGrowthRate: -0.015 } : {}), [isStressTest]);

  const { inputs, setInputs, scenario, macroContext, isLoading, error } =
    useRbfSimulator(stressOverrides);
  const [isMounted, setIsMounted] = useState(false);

  const repaymentRows = useMemo(() => toChartRows(scenario), [scenario]);

  const equityRows = useMemo(() => {
    if (!scenario) {
      return [];
    }

    return [
      {
        name: "Cost of RBF",
        value: scenario.equity_comparison.rbf_total_cost,
      },
      {
        name: "Value of Equity Lost",
        value: scenario.equity_comparison.founder_exit_cost,
      },
    ];
  }, [scenario]);

  const rbfIsBetter =
    scenario !== null &&
    scenario.equity_comparison.founder_exit_cost >
      scenario.equity_comparison.rbf_total_cost;

  const insights = useMemo(() => getInsights(scenario, macroContext), [scenario, macroContext]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
  }, []);

  return (
    <main className="relative min-h-screen bg-transparent text-slate-100">
      {/* Pillar III: Infocreon Header */}
      <header className="fixed top-0 left-0 z-40 flex w-full items-center justify-between bg-black/20 px-6 py-4 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <span className="text-xs font-bold tracking-widest uppercase text-slate-500">Capital Formation / PoC 80</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-3 rounded-full border border-white/5 bg-white/5 px-4 py-1.5 md:flex">
            <Gauge className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {isLoading ? "Refreshing" : "System Ready"}
            </span>
          </div>
          
          <button 
            data-testid="info-modal-trigger"
            onClick={() => setIsMetadataOpen(true)}
            className="group flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all hover:bg-primary hover:border-primary"
          >
            <Info className="h-4 w-4 text-slate-400 group-hover:text-black" />
          </button>
        </div>
      </header>

      {/* Metadata Modal */}
      <AnimatePresence>
        {isMetadataOpen && (
          <motion.div 
            data-testid="metadata-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setIsMetadataOpen(false)}
          >
            <motion.div 
              data-testid="metadata-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-950 p-8 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white tracking-tight">
                  Architect Signature
                  <span className="block text-sm font-medium text-slate-400 mt-0.5">InfoCreon Internship</span>
                </h3>
                <button 
                  data-testid="close-metadata-modal"
                  onClick={() => setIsMetadataOpen(false)} 
                  className="text-slate-500 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Architect</p>
                  <p className="text-lg text-slate-200">Anirudh A. Menon</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary">GitHub</p>
                    <p className="text-sm text-slate-300">anriudh0</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Email</p>
                    <p className="text-sm text-slate-300">anriudh@zohomail.in</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Batch</p>
                  <p className="text-lg text-slate-200">Batch 4 Interns</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Stack</p>
                  <p className="text-lg text-slate-200">Next.js, FastAPI, Tailwind CSS, Recharts</p>
                </div>
              </div>
              <Button 
                className="mt-8 w-full bg-primary font-bold text-black hover:bg-primary/80"
                onClick={() => setIsMetadataOpen(false)}
              >
                Close Terminal
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto w-full px-6 pt-24 pb-12">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              InfoCreon Internship - Revenue Based Financing <span className="text-primary">Simulator</span>
            </h1>
            <p className="mt-3 max-w-2xl text-slate-400">
              The 'Cinematic' Intelligence Interface for Success-Linked Capital. 
              Real-time modeling of founder optionality and capital efficiency.
            </p>
          </div>
          
          <Button 
            onClick={() => setIsSidebarOpen(true)}
            className="h-12 gap-3 bg-white/5 px-6 font-bold text-white border border-white/10 hover:bg-primary hover:text-black hover:border-primary transition-all shadow-lg hover:shadow-primary/20"
          >
            <Settings2 className="h-5 w-5" />
            Configure Scenario
          </Button>
        </div>

        {error ? (
          <Card className="mb-6 border-rose-400/30 bg-rose-500/10">
            <CardContent className="py-4 text-sm text-rose-100">
              {error}
            </CardContent>
          </Card>
        ) : null}

        <motion.div
          className="flex flex-col gap-6"
          variants={shellVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Main Stage: Metrics Grid */}
          <motion.div
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
            variants={shellVariants}
          >
            <MotionCard className="border-white/5 bg-black/40 backdrop-blur-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Total RBF Repayment Cap
                </CardTitle>
              </CardHeader>
              <CardContent
                className="text-3xl font-bold text-white"
                data-testid="metric-total-rbf-cap"
              >
                {scenario ? formatCurrency(scenario.total_repayment_cap) : "..."}
              </CardContent>
            </MotionCard>

            <MotionCard className="border-white/5 bg-black/40 backdrop-blur-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Projected Time to Repay
                </CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold text-white">
                {scenario?.months_to_repay ? `${scenario.months_to_repay} Months` : "Open"}
              </CardContent>
            </MotionCard>

            <MotionCard className="border-white/5 bg-black/40 backdrop-blur-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Effective Cost (APR)
                </CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold text-white">
                {scenario?.effective_apr_percent
                  ? `${scenario.effective_apr_percent.toFixed(1)}%`
                  : "N/A"}
              </CardContent>
            </MotionCard>

            <MotionCard
              className={`border backdrop-blur-xl ${
                rbfIsBetter
                  ? "border-emerald-500/20 bg-emerald-500/5"
                  : "border-amber-500/20 bg-amber-500/5"
              }`}
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-300">
                  {rbfIsBetter ? (
                    <BadgeCheck className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <TriangleAlert className="h-3 w-3 text-amber-400" />
                  )}
                  Intelligence Signal
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm font-medium leading-relaxed">
                {scenario ? (
                  rbfIsBetter ? (
                    <span className="text-emerald-300">RBF offers superior ownership preservation.</span>
                  ) : (
                    <span className="text-amber-300">Traditional equity may be more cost-effective.</span>
                  )
                ) : (
                  "Analyzing data..."
                )}
              </CardContent>
            </MotionCard>
          </motion.div>

          {/* Visualization Layer */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <MotionCard>
                <ChartPanel
                  title="Amortization Velocity"
                  icon={BarChart3}
                  status={isLoading ? "processing" : "real-time"}
                >
                  <div className="h-[450px] w-full mt-4">
                    {isMounted && repaymentRows.length ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={repaymentRows}>
                          <defs>
                            <linearGradient id="primaryGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} />
                          <XAxis
                            dataKey="month"
                            tick={{ fill: "#64748b", fontSize: 10, fontWeight: 600 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: "#64748b", fontSize: 10, fontWeight: 600 }}
                            tickFormatter={compactTick}
                            axisLine={false}
                            tickLine={false}
                          />
                          <RechartsTooltip
                            contentStyle={{
                              background: "rgba(10, 10, 15, 0.95)",
                              border: "1px solid rgba(255,255,255,0.1)",
                              borderRadius: 12,
                              boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.5)",
                            }}
                            itemStyle={{ fontSize: 12, fontWeight: 600 }}
                          />
                          <Area
                            type="monotone"
                            dataKey="revenue"
                            name="Projected Revenue"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth={1}
                            fill="rgba(255,255,255,0.02)"
                            strokeDasharray="5 5"
                          />
                          <Area
                            type="monotone"
                            dataKey="payment"
                            name="RBF Payment"
                            stroke="var(--primary)"
                            strokeWidth={3}
                            fill="url(#primaryGradient)"
                            animationDuration={1500}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-500">Initializing Stage...</div>
                    )}
                  </div>
                </ChartPanel>
              </MotionCard>
            </div>

            <div>
              <MotionCard className="h-full">
                  <ChartPanel title="Equity Arbitrage" icon={Building2} status="cost analysis">
                    <div className="h-[320px] w-full mt-4">
                      {isMounted && equityRows.length ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={equityRows}>
                            <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} />
                            <XAxis
                              dataKey="name"
                              tick={{ fill: "#64748b", fontSize: 10, fontWeight: 600 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <YAxis hide />
                            <RechartsTooltip
                              cursor={{ fill: "rgba(255,255,255,0.02)" }}
                              contentStyle={{
                                background: "rgba(10, 10, 15, 0.95)",
                                border: "1px solid rgba(255,255,255,0.1)",
                                borderRadius: 12,
                              }}
                            />
                            <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                              {equityRows.map((entry, index) => (
                                <Cell
                                  key={entry.name}
                                  fill={index === 0 ? "var(--primary)" : "rgba(255,255,255,0.1)"}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-500">Loading Arbitrage...</div>
                      )}
                    </div>
                    
                    <div className="mt-8 space-y-4">
                      <div className="rounded-xl border border-white/5 bg-white/5 p-4">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">RBF Total Repayment</p>
                        <p className="text-2xl font-bold text-white">
                          {scenario ? formatCurrency(scenario.equity_comparison.rbf_total_cost) : "..."}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/5 bg-white/5 p-4">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Equivalent Equity Value Lost</p>
                        <p className="text-2xl font-bold text-white">
                          {scenario ? formatCurrency(scenario.equity_comparison.founder_exit_cost) : "..."}
                        </p>
                      </div>
                    </div>
                  </ChartPanel>
                </MotionCard>
              </div>
            </div>
          </motion.div>
        </div>

      {/* Pillar II: Dynamic Slide-over Panel (Intelligence Hub) */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 z-[60] bg-black/60"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 z-[70] h-full w-full max-w-[420px] border-l border-white/10 bg-slate-950/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex h-full flex-col">
                <header className="flex items-center justify-between border-b border-white/10 px-8 py-6">
                  <div className="flex items-center gap-2">
                    <LayoutDashboard className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-bold text-white tracking-tight">Intelligence Hub</h2>
                  </div>
                  <button 
                    onClick={() => setIsSidebarOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-slate-400 hover:bg-primary hover:text-black transition-all"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </header>

                <div className="flex-1 overflow-y-auto px-8 py-8 scrollbar-hide">
                  <div className="space-y-10">
                    {/* 1. Macro Context */}
                    <section className="space-y-6">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                        <Info className="h-3 w-3 text-primary" />
                        Market Context
                      </div>
                      <div className="grid gap-4">
                        <div className="rounded-xl border border-white/5 bg-white/5 p-4 transition-all hover:border-primary/30">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-semibold text-slate-400">Risk-Free Rate</span>
                            <span className="font-mono text-sm font-bold text-primary">
                              {macroContext ? `${macroContext.risk_free_rate.value.toFixed(2)}%` : "..."}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-600">{macroContext?.risk_free_rate.note ?? "Live FRED benchmark"}</p>
                        </div>
                        <div className="rounded-xl border border-white/5 bg-white/5 p-4 transition-all hover:border-primary/30">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-semibold text-slate-400">GDP Growth</span>
                            <span className="font-mono text-sm font-bold text-primary">
                              {macroContext ? `${macroContext.gdp_growth.value.toFixed(2)}%` : "..."}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-600">{macroContext?.gdp_growth.note ?? "World Bank data"}</p>
                        </div>
                      </div>
                    </section>

                    {/* 2. Controls */}
                    <section className="space-y-8">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                        <Settings2 className="h-3 w-3 text-primary" />
                        Contract Parameters
                      </div>
                      <div className="space-y-8">
                        {sliderSpecs.map((spec) => (
                          <InputSlider
                            key={String(spec.key)}
                            spec={spec}
                            value={inputs[spec.key]}
                            onChange={(next) =>
                              setInputs((current) => ({
                                ...current,
                                [spec.key]: next,
                              }))
                            }
                          />
                        ))}
                      </div>

                      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6 transition-colors hover:bg-rose-500/10">
                        <div className="flex items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm font-bold text-rose-300">
                              <TrendingDown className="h-4 w-4" />
                              Recession Stress Case
                            </div>
                            <p className="text-[10px] text-slate-500 italic">Simulate growth override to -1.5%</p>
                          </div>
                          <Switch 
                            checked={isStressTest} 
                            onCheckedChange={setIsStressTest}
                            className="data-[state=checked]:bg-rose-500"
                          />
                        </div>
                      </div>
                    </section>

                    {/* 3. Strategy Insights */}
                    <section className="space-y-6 pt-4 border-t border-white/10">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                        <FileSpreadsheet className="h-3 w-3 text-primary" />
                        Strategy Insights
                      </div>
                      <div className="space-y-3">
                        {insights.map((insight, i) => (
                          <div key={i} className="flex gap-4 rounded-xl border border-white/5 bg-white/5 p-4 text-[11px] leading-relaxed text-slate-300">
                            <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
                            {insight}
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* 4. Narrative Context */}
                    <section className="space-y-6 pt-4 border-t border-white/10">
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Why this matters</h4>
                        <p className="text-[11px] leading-relaxed text-slate-400">
                          RBF preserves ownership, trading short-term cash flow for long-term equity optionality. 
                          Founders use this model to find the &quot;Break-even Ownership&quot; point.
                        </p>
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Who controls this rail</h4>
                        <ul className="grid gap-2 text-[11px] text-slate-400">
                          <li className="flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-slate-600" /> Pipe: Recurring revenue underwriting.</li>
                          <li className="flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-slate-600" /> Capchase: Frictionless liquidity.</li>
                          <li className="flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-slate-600" /> Lighter Capital: The original RBF rail.</li>
                        </ul>
                      </div>
                    </section>

                    {/* 5. Actions */}
                    <section className="grid gap-3 pt-6 pb-12">
                      <Button 
                        className="h-12 w-full bg-primary font-bold text-black hover:bg-primary/80 shadow-xl shadow-primary/10"
                        onClick={() => exportAmortization(scenario)}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Export Amortization Plan
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-12 w-full border-white/10 bg-white/5 font-bold text-slate-300 hover:bg-white/10"
                        onClick={downloadSampleData}
                      >
                        <ArrowDownToLine className="mr-2 h-4 w-4" />
                        Download Market Benchmarks
                      </Button>
                    </section>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
