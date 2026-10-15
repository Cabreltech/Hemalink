'use client';

import React from 'react';
import { HemalinkAppProvider, useHemalinkApp } from './context/HemalinkAppContext';
import LandingPage from './LandingPage';
import HospitalDashboard from './dashboard/HospitalDashboard';
import DonorDashboard from './dashboard/DonorDashboard';
import DistributorDashboard from './dashboard/DistributorDashboard';

function AppRenderer() {
  const { currentRole } = useHemalinkApp();

  switch (currentRole) {
    case 'hospital':
      return <HospitalDashboard />;
    case 'donor':
      return <DonorDashboard />;
    case 'distributor':
      return <DistributorDashboard />;
    case 'public':
    default:
      return <LandingPage />;
  }
}

export default function Page() {
  return (
    <HemalinkAppProvider>
      <AppRenderer />
    </HemalinkAppProvider>
  );
}
