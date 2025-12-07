import { useCallback } from 'react';
import { apiService } from '../services/api';

type ActivityType = 'login' | 'quiz' | 'notes' | 'study_plan' | 'chatbot' | 'news' | 'profile_update';

export const useStreakActivity = () => {
  const recordActivity = useCallback(async (activityType: ActivityType) => {
    try {
      await apiService.recordActivity(activityType);
    } catch (error) {
      // Silently fail to avoid disrupting user experience
      console.debug('Failed to record activity:', error);
    }
  }, []);

  // Auto-record activity when visiting pages
  const trackPageVisit = useCallback((page: ActivityType) => {
    recordActivity(page);
  }, [recordActivity]);

  return {
    recordActivity,
    trackPageVisit
  };
};

// Activity tracking helper for different actions
export const StreakActivities = {
  LOGIN: 'login' as const,
  QUIZ: 'quiz' as const,
  NOTES: 'notes' as const,
  STUDY_PLAN: 'study_plan' as const,
  CHATBOT: 'chatbot' as const,
  NEWS: 'news' as const,
  PROFILE_UPDATE: 'profile_update' as const
};
