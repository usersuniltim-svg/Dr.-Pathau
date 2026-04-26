/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import FirebaseSync from './components/FirebaseSync';
import OnboardingModal from './components/OnboardingModal';

// Direct imports
import HomeScreen from './features/home/HomeScreen';
import RemindersScreen from './features/reminders/RemindersScreen';
import ConsultScreen from './features/consult/ConsultScreen';
import PharmacyScreen from './features/pharmacy/PharmacyScreen';
import RecordsScreen from './features/records/RecordsScreen';
import NursingScreen from './features/nursing/NursingScreen';
import ProfileScreen from './features/profile/ProfileScreen';
import CalendarScreen from './features/profile/CalendarScreen';

export default function App() {
  return (
    <HashRouter>
      <FirebaseSync />
      <OnboardingModal />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/consult" element={<ConsultScreen />} />
          <Route path="/reminders" element={<RemindersScreen />} />
          <Route path="/pharmacy" element={<PharmacyScreen />} />
          <Route path="/records" element={<RecordsScreen />} />
          <Route path="/nursing" element={<NursingScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/profile/calendar" element={<CalendarScreen />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
