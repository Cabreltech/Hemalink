'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useHemalinkApp } from '../context/HemalinkAppContext';
import {
  Bike,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  ArrowRight,
  PhoneCall,
  Navigation,
  Wallet,
  AlertCircle
} from 'lucide-react';

const RealMapLeaflet = dynamic(() => import('../components/RealMapLeaflet'), {
  ssr: false,
  loading: () => <div className="h-80 bg-slate-100 flex items-center justify-center text-xs text-slate-400">Chargement de la carte...</div>,
});

export default function DistributorDashboard() {
  const {
    requisitions,
    hospitals,
    distributor,
    acceptRideByDistributor,
    markDelivered,
    setCurrentRole
  } = useHemalinkApp();

  // A ride is offered to the distributor as soon as a supplying hospital has APPROVED the supply request!
  const pendingRide = requisitions.find((r) => r.status === 'APPROVED_BY_SUPPLIER');
  const activeRide = requisitions.find((r) => r.status === 'IN_TRANSIT');

  // Find geographic coordinates of supplying and requesting hospitals
  const getHospitalCoords = (hospId?: string): [number, number] => {
    const hosp = hospitals.find((h) => h.id === hospId);
    return hosp ? hosp.coords : [3.868, 11.485];
  };

  const getHospitalNeighborhood = (hospId?: string): string => {
    const hosp = hospitals.find((h) => h.id === hospId);
    return hosp ? hosp.neighborhood : 'Yaoundé';
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans text-slate-800">
      
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-bold text-slate-900">
                  Espace Coursier & Flotte Isotherme
                </h1>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Inspection Physique Validée au Siège
                </span>
              </div>
              <p className="text-xs text-slate-500">{distributor.fullName} • {distributor.bikeModel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-slate-100 text-xs font-semibold text-slate-800">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <span>Gains Cumulés : <strong>{distributor.totalEarningsFCFA.toLocaleString('fr-FR')} FCFA</strong></span>
            </div>
            <button
              onClick={() => setCurrentRole('public')}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
            >
              Retour Accueil
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Verification Status Notification */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between text-xs text-emerald-900">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              <strong>Véhicule & Caisson Audités :</strong> Votre moto {distributor.plateNumber} et votre caisson réfrigéré (+2°C à +6°C) ont été vérifiés au siège HemaLink.
            </span>
          </div>
          <span className="font-bold text-[11px] bg-white text-emerald-800 px-2.5 py-1 rounded border border-emerald-200">
            Agréé MINSANTE
          </span>
        </div>

        {/* ========================================================================= */}
        {/* 1. NOUVELLE MISSION TRANSFUSIONNELLE APRÈS APPROBATION DE L'HÔPITAL SOURCE */}
        {/* ========================================================================= */}
        {pendingRide && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-red-500 shadow-lg space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-red-600 animate-ping" />
                <h2 className="text-xl font-bold text-slate-900">
                  Mission d'Acheminement Validée — En Attente de Récupération
                </h2>
              </div>
              <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
                {pendingRide.urgencyLevel}
              </span>
            </div>

            <p className="text-xs text-slate-600">
              L'établissement <strong>{pendingRide.supplierHospitalName}</strong> a vérifié son stock en laboratoire et validé la remise de <strong>{pendingRide.unitsRequested} poches de {pendingRide.bloodGroup}</strong>. Vous êtes désigné pour récupérer les poches et les livrer d'urgence.
            </p>

            {/* Information displayed before acceptance */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  1. Récupération (Fournisseur)
                </span>
                <strong className="text-xs text-slate-900 block">{pendingRide.supplierHospitalName}</strong>
                <span className="text-[11px] text-red-600 font-semibold">{pendingRide.unitsRequested} poches de {pendingRide.bloodGroup}</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  2. Livraison (Hôpital Demandeur)
                </span>
                <strong className="text-xs text-slate-900 block">{pendingRide.requestingHospitalName}</strong>
                <span className="text-[11px] text-slate-500">{pendingRide.dropoffSAS}</span>
              </div>

              {/* Rider pay clearly displayed (600 FCFA/km) */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                  Votre Rémunération Nette
                </span>
                <strong className="text-2xl font-black text-emerald-800 block font-mono">
                  {pendingRide.riderPayFCFA.toLocaleString('fr-FR')} FCFA
                </strong>
                <span className="text-[10px] text-emerald-600">Mobile Money / Orange Money immédiat</span>
              </div>
            </div>

            {/* Accept Button */}
            <div className="pt-2">
              <button
                onClick={() => acceptRideByDistributor(pendingRide.id)}
                className="w-full py-4 min-h-[50px] rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-600/30 transition-all flex items-center justify-center gap-2 active:scale-98"
              >
                <span>Accepter la Collecte & Démarrer le Trajet</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. MISSION EN COURS D'ACHEMINEMENT                                        */}
        {/* ========================================================================= */}
        {activeRide ? (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                  En Cours d'Acheminement Sécurisé
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Transit : {activeRide.code} — {activeRide.unitsRequested} Poches {activeRide.bloodGroup}
                </h3>
              </div>
              <span className="text-xs font-bold font-mono text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Paiement : {activeRide.riderPayFCFA.toLocaleString('fr-FR')} FCFA
              </span>
            </div>

            {/* Interactive Transit Map between the two hospitals */}
            <RealMapLeaflet
              markers={[
                {
                  id: 'pickup',
                  label: `Fournisseur : ${activeRide.supplierHospitalName || 'Hôpital Source'}`,
                  coords: getHospitalCoords(activeRide.supplierHospitalId),
                  type: 'pickup',
                  detail: `${activeRide.unitsRequested} Poches ${activeRide.bloodGroup} collectées`,
                },
                {
                  id: 'dropoff',
                  label: `Destinataire : ${activeRide.requestingHospitalName}`,
                  coords: getHospitalCoords(activeRide.requestingHospitalId),
                  type: 'dropoff',
                  detail: activeRide.dropoffSAS,
                },
                {
                  id: 'rider',
                  label: 'Votre Moto en Transit',
                  coords: distributor.currentCoords,
                  type: 'rider',
                  detail: 'Caisson Isotherme 2°C–6°C',
                },
              ]}
              routes={[
                {
                  from: getHospitalCoords(activeRide.supplierHospitalId),
                  to: getHospitalCoords(activeRide.requestingHospitalId),
                  color: '#DC2626',
                },
              ]}
              heightClass="h-80 md:h-96"
            />

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="space-y-1">
                <span className="text-xs text-slate-500 block">Dépôt prévu à l'hôpital demandeur :</span>
                <strong className="text-sm text-slate-900 block">
                  {activeRide.requestingHospitalName} ({getHospitalNeighborhood(activeRide.requestingHospitalId)})
                </strong>
                <span className="text-xs text-slate-500 block">
                  SAS de livraison : {activeRide.dropoffSAS}
                </span>
              </div>

              <button
                onClick={() => markDelivered(activeRide.id)}
                className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center justify-center gap-2 active:scale-98"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmer Dépôt au SAS & Encaisser {activeRide.riderPayFCFA.toLocaleString('fr-FR')} FCFA</span>
              </button>
            </div>
          </div>
        ) : (
          !pendingRide && (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-2">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <Bike className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Flotte HemaLink en attente de mission</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Dès qu'un hôpital de Yaoundé approuve la fourniture de poches de sang demandées par un confrère, vous recevrez l'alerte immédiate pour récupérer les poches et effectuer le transfert.
              </p>
            </div>
          )
        )}

      </main>
    </div>
  );
}
