import React, { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useReminderStore } from '../store/useReminderStore';
import { useCalendarStore } from '../store/useCalendarStore';

export default function FirebaseSync() {
  const { user } = useAuthStore();
  const subscribeReminders = useReminderStore(state => state.subscribe);
  const subscribeCalendar = useCalendarStore(state => state.subscribe);

  useEffect(() => {
    if (user) {
      const unsubReminders = subscribeReminders();
      const unsubCalendar = subscribeCalendar();

      return () => {
        unsubReminders();
        unsubCalendar();
      };
    }
  }, [user, subscribeReminders, subscribeCalendar]);

  return null;
}
