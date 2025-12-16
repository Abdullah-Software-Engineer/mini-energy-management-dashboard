import ReactECharts from 'echarts-for-react';
import { useCallback, useEffect, useMemo } from 'react';
import { useTheme } from 'next-themes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLivePowerData, startPolling, stopPolling } from '@/store/slices/powerSlice';
import { usePolling } from '@/hooks/usePolling';
import { Button } from '@/components/ui/button';
import { Play, Square, Zap, Activity } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

export function LiveChart() {
  const dispatch = useAppDispatch();
  const { chartData, isPolling, currentPower, loading } = useAppSelector(state => state.power);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const isMobile = useIsMobile();

  const fetchData = useCallback(async () => {
    await dispatch(fetchLivePowerData());
  }, [dispatch]);

  const { startPolling: start, stopPolling: stop } = usePolling(fetchData, {
    interval: 60000,
    immediate: true,
  });

  const handleStart = useCallback(() => {
    dispatch(startPolling());
    start();
  }, [dispatch, start]);

  const handleStop = useCallback(() => {
    dispatch(stopPolling());
    stop();
  }, [dispatch, stop]);

  // Start polling automatically on mount
  useEffect(() => {
    handleStart();
    // Cleanup on unmount
    return () => {
      handleStop();
    };
  }, [handleStart, handleStop]);

  const chartOption = useMemo(() => ({
    backgroundColor: 'transparent',
    animation: true,
    animationDuration: 300,
    grid: {
      top: isMobile ? 20 : 30,
      right: isMobile ? 10 : 20,
      bottom: isMobile ? 20 : 30,
      left: isMobile ? 40 : 50,
    },
    xAxis: {
      type: 'category',
      data: chartData.map((_, i) => i),
      axisLine: { lineStyle: { color: isDark ? '#374151' : '#d1d5db' } },
      axisLabel: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: -150,
      max: 150,
      interval: 50,
      axisLine: { lineStyle: { color: isDark ? '#374151' : '#d1d5db' } },
      axisLabel: { 
        color: isDark ? '#9ca3af' : '#6b7280', 
        fontSize: isMobile ? 9 : 11 
      },
      splitLine: { lineStyle: { color: isDark ? '#374151' : '#e5e7eb', type: 'solid' } },
    },
    series: [
      {
        name: 'Active Power',
        type: 'line',
        data: chartData.map(d => d.activePower.toFixed(2)),
        smooth: true,
        showSymbol: false,
        lineStyle: {
          color: '#ef4444',
          width: 2,
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(239, 68, 68, 0.3)' },
              { offset: 1, color: 'rgba(239, 68, 68, 0)' },
            ],
          },
        },
      },
      {
        name: 'Reactive Power',
        type: 'line',
        data: chartData.map(d => d.reactivePower.toFixed(2)),
        smooth: true,
        showSymbol: false,
        lineStyle: {
          color: '#3b82f6',
          width: 2,
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.2)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0)' },
            ],
          },
        },
      },
    ],
    tooltip: {
      trigger: 'axis',
      backgroundColor: isDark ? 'rgba(17, 24, 39, 0.95)' : 'rgba(255, 255, 255, 0.95)',
      borderColor: isDark ? '#374151' : '#e5e7eb',
      textStyle: { color: isDark ? '#f9fafb' : '#111827' },
      formatter: (params: any) => {
        const active = params[0]?.value || 0;
        const reactive = params[1]?.value || 0;
        return `
          <div class="font-mono text-sm">
            <div style="color: #ef4444">Active: ${active} kW</div>
            <div style="color: #3b82f6">Reactive: ${reactive} kVAR</div>
          </div>
        `;
      },
    },
  }), [chartData, isDark, isMobile]);

  return (
    <div className="glass-panel p-3 sm:p-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <h2 className="text-base sm:text-lg font-semibold text-foreground">Live Chart</h2>
          {isPolling && (
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-chart-live/20 text-chart-live text-xs font-medium animate-pulse-glow">
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              LIVE
            </span>
          )}
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-chart-live flex-shrink-0" />
              <span className="text-muted-foreground">Active:</span>
              <span className="font-mono font-medium text-foreground">
                {currentPower.active.toFixed(2)} kW
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
              <span className="text-muted-foreground">Reactive:</span>
              <span className="font-mono font-medium text-foreground">
                {currentPower.reactive.toFixed(2)} kVAR
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="h-[200px] sm:h-[280px] md:h-[320px]">
        <ReactECharts
          option={chartOption}
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'svg' }}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            variant={isPolling ? 'secondary' : 'default'}
            size="sm"
            onClick={handleStart}
            disabled={isPolling || loading}
            className="gap-2 flex-1 sm:flex-initial"
          >
            <Play className="w-4 h-4" />
            Start
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleStop}
            disabled={!isPolling}
            className="gap-2 flex-1 sm:flex-initial"
          >
            <Square className="w-4 h-4" />
            Stop
          </Button>
        </div>
        <span className="text-xs text-muted-foreground font-mono text-center sm:text-left sm:ml-auto">
          {chartData.length}/100 points
        </span>
      </div>
    </div>
  );
}
