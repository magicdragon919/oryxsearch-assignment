import { useState, useEffect, useCallback } from 'react';
import { dashboardApi } from '../services/api';
import { DashboardData } from '../types/api';

export interface DashboardState {
  data: DashboardData | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

export const useDashboard = () => {
  const [state, setState] = useState<DashboardState>({
    data: null,
    isLoading: false,
    error: null,
    lastUpdated: null
  });

  const fetchDashboardData = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const data = await dashboardApi.getDashboardData();
      setState({
        data,
        isLoading: false,
        error: null,
        lastUpdated: new Date()
      });
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.response?.data?.detail || error.message || 'Failed to load dashboard data'
      }));
    }
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Auto-fetch on mount
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return {
    ...state,
    refetch: fetchDashboardData,
    clearError
  };
};
