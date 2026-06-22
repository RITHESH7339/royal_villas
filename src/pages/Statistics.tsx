import React from 'react';
import { useRoomData } from '../hooks/useRoomData';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';
import { Info, PieChartIcon, BarChart2, TrendingUp } from 'lucide-react';

// Premium color palette for chart segments
const COLORS = [
  '#22c55e', // primary green
  '#06b6d4', // secondary cyan
  '#f59e0b', // accent amber
  '#16a34a', // deep green
  '#ec4899', // pink
  '#ef4444', // rose
  '#06b6d4', // cyan
];

export const Statistics: React.FC = () => {
  const { chartsData, isLoadingRoomData } = useRoomData();

  if (isLoadingRoomData) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading statistics...</p>
        </div>
      </div>
    );
  }

  const { pieData, weeklyBarData, cumulativeTrendData } = chartsData;

  const hasData = pieData.length > 0 || weeklyBarData.some(d => d.points !== 0);

  return (
    <div className="space-y-6 pb-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Visual Insights
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
          Analyze contributions, daily completions, and month-over-month trends.
        </p>
      </div>

      {hasData ? (
        <div className="grid lg:grid-cols-2 gap-6">
          
          {/* Card 1: Pie Chart (Contribution Share) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-850 pb-3">
              <PieChartIcon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Contribution Share
              </h3>
            </div>
            
            <div className="h-[260px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      backgroundColor: 'rgba(30, 41, 59, 0.9)', 
                      color: '#fff', 
                      border: 'none' 
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <p className="text-[11px] text-slate-400 font-medium text-center mt-2">
              Proportion of positive chore points accumulated by each roommate.
            </p>
          </div>

          {/* Card 2: Bar Chart (Weekly Points Earned) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-850 pb-3">
              <BarChart2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Weekly Performance
              </h3>
            </div>

            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      backgroundColor: 'rgba(30, 41, 59, 0.9)',
                      color: '#fff',
                      border: 'none',
                    }}
                    cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                  />
                  <Bar dataKey="points" fill="#22C55E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <p className="text-[11px] text-slate-400 font-medium text-center mt-2">
              Total points earned by the entire room daily over the last 7 days.
            </p>
          </div>

          {/* Card 3: Line Chart (Monthly Cumulative Trend) - Span full width on desktop */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-850 pb-3">
              <TrendingUp className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Monthly Cumulative Score Trend
              </h3>
            </div>

            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cumulativeTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      backgroundColor: 'rgba(30, 41, 59, 0.9)',
                      color: '#fff',
                      border: 'none',
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="points" 
                    stroke="#06B6D4"
                    strokeWidth={3} 
                    dot={false}
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <p className="text-[11px] text-slate-400 font-medium text-center mt-2">
              Accumulative growth of total chore points logged over the last 30 days.
            </p>
          </div>

        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-slate-400 dark:text-slate-500">
          <Info className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
          <p className="text-sm font-semibold">No data available for charts.</p>
          <p className="text-xs text-slate-400 mt-1">Log completions in your Tasks tab to generate analytical insights.</p>
        </div>
      )}

    </div>
  );
};
