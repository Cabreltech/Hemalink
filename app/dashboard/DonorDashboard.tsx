'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useHemalinkApp } from '../context/HemalinkAppContext';
import {
  Heart,
  PhoneCall,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Users
} from 'lucide-react';

const RealMapLeaflet = dynamic(() => import('../components/RealMapLeaflet'), {
  ssr: false,
  loading: () => <div className="h-72 bg-slate-100 flex items-center justify-center text-xs text-slate-400">Chargement de la carte...</div>,
});

export default function DonorDashboard() {
  const { setCurrentRole } = useHemalinkApp();

  // Connected donor mock data (Paul Atangana)
  const donor = {
    fullName: 'Paul Atangana',
    bloodGroup: 'O-',
    status: 'DISPONIBLE (RÉSERVE ACTIVE)',
    neighborhood: 'Melen, Yaoundé',
    lastDonationDate: '14 Juin 2026 (Délai légal respecté)',
    hospitalAssignedRadius: 'Hôpital Central de Yaoundé (HCY) & CHU',
    phone: '(+237) 677 12 34 56',
  };

  const nearbyCenters = [
    {
      name: 'Hôpital Central de Yaoundé (HCY)',
      distance: '1.8 km',
      coords: [3.8705, 11.5204] as [number, number],
      type: 'dropoff' as const,
      detail: 'Centre de transfusion & Urgences',
    },
    {
      name: 'Centre Hospitalier Universitaire (CHU Yaoundé)',
      distance: '2.4 km',
      coords: [3.8612, 11.5015] as [number, number],
      type: 'dropoff' as const,
      detail: 'Laboratoire d’immuno-hématologie',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
              <Heart className="w-5 h-5 fill-red-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-bold text-slate-900">
                  Espace Donneur de Secours
                </h1>
                <span className="text-[10px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  Groupe O- (Universel)
                </span>
              </div>
              <p className="text-xs text-slate-500">{donor.fullName} • Registre de Yaoundé</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentRole('public')}
            className="text-xs text-slate-500 hover:text-slate-800 font-medium px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors self-start md:self-auto"
          >
            Retour Accueil
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Urgent Standby Status Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-block mb-2">
                Statut : Prêt pour Mobilisation Zéro-Stock
              </span>
              <h2 className="text-2xl font-bold text-slate-900">
                Vous êtes en veille active pour les urgences vitales
              </h2>
            </div>

            <div className="text-right">
              <span className="text-3xl font-extrabold text-red-600 font-mono">O-</span>
              <span className="text-xs text-slate-400 block font-semibold">Donneur Universel</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-slate-600">
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-400 block font-medium">Votre Quartier :</span>
              <strong className="text-slate-900 text-sm">{donor.neighborhood}</strong>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-400 block font-medium">Dernier Don :</span>
              <strong className="text-slate-900 text-sm">{donor.lastDonationDate}</strong>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-400 block font-medium">Téléphone Référencé :</span>
              <strong className="text-slate-900 text-sm">{donor.phone}</strong>
            </div>
          </div>
        </div>

        {/* How you will be contacted explanation card */}
        <div className="bg-red-50/70 border border-red-200 rounded-3xl p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-red-700">
            <ShieldCheck className="w-5 h-5" />
            <h3 className="font-bold text-base text-slate-900">
              Comment fonctionne votre mobilisation ?
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Vous ne recevrez aucun message publicitaire ni démarchage. Votre contact apparaît sur l'écran du médecin ou du chef de garde <strong>uniquement si le stock d'O- de l'hôpital est totalement vide</strong> lors d'une urgence obstétricale ou d'un polytraumatisme. En cas d'appel, vous êtes invité à vous présenter au laboratoire le plus proche.
          </p>
        </div>

        {/* Nearby Hospitals Map */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Centres Hospitaliers dans votre Périmètre
            </h3>
            <p className="text-xs text-slate-500">
              Établissements partenaires où vous pourriez être sollicité en cas de stock nul.
            </p>
          </div>

          <RealMapLeaflet
            markers={[
              {
                id: 'me',
                label: 'Votre Localisation (Melen)',
                coords: [3.8655, 11.4988],
                type: 'donor',
                detail: 'Donneur de secours actif',
              },
              ...nearbyCenters.map((h, i) => ({
                id: `h-${i}`,
                label: h.name,
                coords: h.coords,
                type: 'dropoff' as const,
                detail: `Distance : ${h.distance}`,
              })),
            ]}
            heightClass="h-72 md:h-80"
          />

          <div className="space-y-2 pt-2">
            {nearbyCenters.map((c, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
              >
                <div>
                  <strong className="text-slate-900 block">{c.name}</strong>
                  <span className="text-slate-500 text-[11px]">{c.detail}</span>
                </div>
                <span className="font-semibold text-slate-700 bg-white px-2 py-1 rounded border border-slate-200">
                  {c.distance}
                </span>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
