'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useHemalinkApp, InterHospitalRequisition } from '../context/HemalinkAppContext';
import {
  Building2,
  Plus,
  Clock,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  Heart,
  Droplets,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  UserCheck,
  MapPin,
  Check,
  Layers,
  Inbox,
  Send,
  Boxes,
  RefreshCw,
  Siren,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';

const RealMapLeaflet = dynamic(() => import('../components/RealMapLeaflet'), {
  ssr: false,
  loading: () => <div className="h-80 bg-slate-100 flex items-center justify-center text-xs text-slate-400">Chargement de la carte...</div>,
});

export default function HospitalDashboard() {
  const {
    hospitals,
    activeHospitalId,
    setActiveHospitalId,
    updateStockByAgent,
    requisitions,
    createInterHospitalRequisition,
    approveSupplyRequest,
    donors,
    setCurrentRole
  } = useHemalinkApp();

  const currentHospital = hospitals.find((h) => h.id === activeHospitalId) || hospitals[0];

  // Modal: New Requisition Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bloodGroup, setBloodGroup] = useState('O-');
  const [units, setUnits] = useState(2);
  const [urgencyLevel, setUrgencyLevel] = useState<'Maternité' | 'Traumatisme' | 'Chirurgie Programmée'>('Maternité');
  const [dropoffSAS, setDropoffSAS] = useState('Bloc Maternité - SAS 1');

  // Stock edit state (Agent HemaLink update)
  const [editingStockGroup, setEditingStockGroup] = useState<string | null>(null);
  const [newStockQty, setNewStockQty] = useState<number>(0);

  // Emergency Alert Pop-up state
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Play a medical emergency alert sound using Web Audio API
  const playEmergencyAlertSound = () => {
    try {
      if (!soundEnabled) return;
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = audioContextRef.current || new AudioCtx();
      audioContextRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // 3 pulses
      [0, 0.25, 0.5].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, ctx.currentTime + delay); // A5
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + delay + 0.18);

        gain.gain.setValueAtTime(0.3, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + 0.18);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.2);
      });
    } catch {
      // Audio autoplay policy fallback
    }
  };

  // 1. Requests created BY THIS hospital (Demandes Émises)
  const myOutgoingRequests = requisitions.filter(
    (r) => r.requestingHospitalId === currentHospital.id
  );

  // 2. Incoming requests from OTHER hospitals:
  // THE CRITICAL REQUIREMENT: Filter to only notify this hospital IF this hospital has the demanded blood supply!
  const incomingSupplyDemands = requisitions.filter((r) => {
    // Cannot be requested by ourselves
    if (r.requestingHospitalId === currentHospital.id) return false;
    // Must be in SEARCHING_STOCK or already approved by us
    const hasEnoughSupply = (currentHospital.inventory[r.bloodGroup] || 0) >= r.unitsRequested;
    const isApprovedByUs = r.supplierHospitalId === currentHospital.id;
    return (hasEnoughSupply && r.status === 'SEARCHING_STOCK') || isApprovedByUs;
  });

  // Urgent pending requests that this hospital has the stock for and hasn't dismissed yet
  const urgentUnapprovedRequests = incomingSupplyDemands.filter(
    (r) => r.status === 'SEARCHING_STOCK' && !dismissedAlertIds.includes(r.id)
  );
  const activeEmergencyAlert = urgentUnapprovedRequests[0] || null;

  // Trigger sound when a new emergency alert appears
  useEffect(() => {
    if (activeEmergencyAlert) {
      playEmergencyAlertSound();
    }
  }, [activeEmergencyAlert?.id, activeHospitalId]);

  const handleDismissAlert = (id: string) => {
    setDismissedAlertIds((prev) => [...prev, id]);
  };

  const handleApproveFromModal = (reqId: string) => {
    approveSupplyRequest(reqId, currentHospital.id);
    handleDismissAlert(reqId);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    createInterHospitalRequisition(
      currentHospital.id,
      bloodGroup,
      units,
      urgencyLevel,
      dropoffSAS
    );
    setIsModalOpen(false);
  };

  const handleSaveStock = (group: string) => {
    updateStockByAgent(currentHospital.id, group, newStockQty);
    setEditingStockGroup(null);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans text-slate-800">
      
      {/* Top Header with Hospital Switcher */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-400">Établissement Actif :</span>
                {/* Switcher to simulate what DIFFERENT hospitals see */}
                <select
                  value={activeHospitalId}
                  onChange={(e) => setActiveHospitalId(e.target.value)}
                  className="font-bold text-sm text-slate-900 bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 min-h-[38px] focus:outline-none"
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.neighborhood})
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                {currentHospital.hemalinkAgentName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2.5 min-h-[42px] rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-sm shadow-red-600/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Émettre une Demande de Sang</span>
            </button>
            <button
              onClick={() => setCurrentRole('public')}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium px-3.5 py-2 min-h-[42px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
            >
              Retour Accueil
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6 md:space-y-8">

        {/* 1. STOCK INVENTORY RECORDED BY PHYSICAL HEMALINK AGENT */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 md:p-7 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <Boxes className="w-5 h-5 text-red-600 shrink-0" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Inventaire du Stock Transfusionnel de l'Établissement
                </h2>
                <p className="text-xs text-slate-500">
                  Mis à jour en temps réel par l'agent HemaLink en laboratoire pour les vérifications de la plateforme
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200 self-start sm:self-auto">
              Contrôle Thermique 2°C–6°C
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {Object.entries(currentHospital.inventory).map(([group, qty]) => {
              const isZero = qty === 0;
              const isEditing = editingStockGroup === group;

              return (
                <div
                  key={group}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    isZero
                      ? 'bg-red-50/70 border-red-200 text-red-900'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="font-mono text-base font-bold">{group}</div>
                  
                  {isEditing ? (
                    <div className="mt-1 flex items-center justify-center gap-1">
                      <input
                        type="number"
                        min="0"
                        value={newStockQty}
                        onChange={(e) => setNewStockQty(parseInt(e.target.value) || 0)}
                        className="w-12 text-center text-xs font-bold py-0.5 border rounded bg-white"
                      />
                      <button
                        onClick={() => handleSaveStock(group)}
                        className="p-1 bg-emerald-600 text-white rounded text-[10px]"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => {
                        setEditingStockGroup(group);
                        setNewStockQty(qty);
                      }}
                      className="cursor-pointer group mt-0.5"
                      title="Cliquer pour ajuster le stock (Agent HemaLink)"
                    >
                      <div className="text-xl font-black font-mono">
                        {qty}{' '}
                        <span className="text-[10px] font-normal text-slate-500">
                          {qty > 1 ? 'poches' : 'poche'}
                        </span>
                      </div>
                      <span className="text-[9px] text-slate-400 group-hover:text-blue-600 block underline">
                        {isZero ? 'Rupture' : 'Modifier'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. DEMANDES ENTRANTES REÇUES DES AUTRES HÔPITAUX (FILTRÉES SELON LE STOCK !) */}
        <div className="bg-white rounded-3xl p-6 border-2 border-emerald-500/30 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <Inbox className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Demandes d'Autres Hôpitaux Adressées à Notre Établissement
                </h3>
                <p className="text-xs text-slate-500">
                  La plateforme a vérifié notre inventaire et notifié notre service car <strong className="text-emerald-700">nous disposons du groupe sanguin demandé</strong>.
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              {incomingSupplyDemands.length} Alerte{incomingSupplyDemands.length > 1 ? 's' : ''} Stock Compatible
            </span>
          </div>

          {incomingSupplyDemands.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
              Aucune réquisition externe en attente correspondant à vos stocks disponibles actuels.
            </div>
          ) : (
            <div className="space-y-3">
              {incomingSupplyDemands.map((req) => {
                const isApproved = req.status !== 'SEARCHING_STOCK';

                return (
                  <div
                    key={req.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{req.requestingHospitalName}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                          Besoin urgent : {req.unitsRequested} Poches {req.bloodGroup}
                        </span>
                        <span className="text-xs text-slate-500">• {req.urgencyLevel}</span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Destination : {req.dropoffSAS} • Heure de l'alerte : {req.createdAt}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {isApproved ? (
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Fourniture Validée par {currentHospital.shortName}
                          </span>
                          <span className="text-[10px] text-slate-500 block mt-0.5">
                            Coursier HemaLink en route pour la collecte
                          </span>
                        </div>
                      ) : (
                        <button
                          onClick={() => approveSupplyRequest(req.id, currentHospital.id)}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center gap-2 shadow-sm"
                        >
                          <Check className="w-4 h-4" />
                          <span>Approuver & Fournir les {req.unitsRequested} Poches</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. NOS PROPRES RÉQUISITIONS ÉMISES & LE PROTOCOLE ZÉRO-STOCK */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Outgoing demands */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Send className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900 text-base">
                    Nos Demandes Émises aux Autres Établissements
                  </h3>
                </div>
                <span className="text-xs text-slate-400">Temps réel</span>
              </div>

              {myOutgoingRequests.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
                  Vous n'avez émis aucune réquisition en ce moment.
                </div>
              ) : (
                <div className="space-y-3">
                  {myOutgoingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">{req.code}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                              {req.unitsRequested} Poches {req.bloodGroup}
                            </span>
                            <span className="text-xs text-slate-500">• {req.urgencyLevel}</span>
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            {req.supplierHospitalName ? (
                              <span className="text-emerald-700 font-semibold">
                                Fourni par : {req.supplierHospitalName}
                              </span>
                            ) : (
                              <span className="text-amber-700 font-medium">
                                Recherche automatique des hôpitaux ayant du stock...
                              </span>
                            )}
                          </div>
                        </div>

                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                            req.status === 'APPROVED_BY_SUPPLIER'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : req.status === 'IN_TRANSIT'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : req.status === 'SEARCHING_STOCK'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {req.status === 'APPROVED_BY_SUPPLIER'
                            ? 'Approuvé par hôpital'
                            : req.status === 'IN_TRANSIT'
                            ? 'Coursier en transit'
                            : req.status === 'SEARCHING_STOCK'
                            ? 'Vérification banques...'
                            : 'Livré au bloc'}
                        </span>
                      </div>

                      {req.riderName && (
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                          <span>Coursier assigné : <strong>{req.riderName}</strong></span>
                          <a href={`tel:${req.riderPhone}`} className="text-red-600 font-semibold hover:underline flex items-center gap-1">
                            <PhoneCall className="w-3.5 h-3.5" /> Appeler
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* PROTOCOLE ZÉRO-STOCK (UNIQUEMENT SI RUPTURE TOTALE DANS LES HÔPITAUX) */}
            <div className="bg-white rounded-3xl border border-red-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 text-red-600">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Protocole d'Urgence "Zéro-Stock" (Don Direct sur Site)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Activé si aucun hôpital n'a pu fournir le groupe demandé.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {donors.map((donor) => (
                  <div
                    key={donor.id}
                    className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 font-bold text-slate-900">
                        <span>{donor.fullName}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] bg-red-100 text-red-700">
                          {donor.bloodGroup}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {donor.neighborhood} • Dernier don : {donor.lastDonationDate}
                      </div>
                    </div>

                    <a
                      href={`tel:${donor.phone}`}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{donor.phone}</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Real-time Transit & Facilities Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Réseau des Établissements Agréés à Yaoundé
                </h3>
                <p className="text-xs text-slate-500">
                  Visualisation des hôpitaux, des stocks et des couloirs de transit
                </p>
              </div>

              <RealMapLeaflet
                markers={hospitals.map((h) => ({
                  id: h.id,
                  label: `${h.shortName} (${h.neighborhood})`,
                  coords: h.coords,
                  type: h.id === currentHospital.id ? 'dropoff' : 'pickup',
                  detail: `Stock O- : ${h.inventory['O-'] || 0} poches • Agent : ${h.hemalinkAgentName}`,
                }))}
                heightClass="h-96"
              />

              <div className="text-xs text-slate-500 space-y-1 pt-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-slate-900" />
                  <span>Votre établissement actif ({currentHospital.shortName})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-600" />
                  <span>Hôpitaux et Banques partenaires du réseau</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </main>

      {/* MODAL: NOUVELLE RÉQUISITION */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto scroll-ios p-6 sm:p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-bold text-slate-900 mb-1">
              Émettre une Réquisition Hospitalière
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              La plateforme va automatiquement interroger la base de données des hôpitaux connectés et avertir ceux disposant de poches compatibles.
            </p>

            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Groupe Sanguin Requis
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[42px] text-xs rounded-xl border border-slate-200 bg-white font-bold"
                  >
                    <option value="O-">O Négatif (O-)</option>
                    <option value="O+">O Positif (O+)</option>
                    <option value="A-">A Négatif (A-)</option>
                    <option value="A+">A Positif (A+)</option>
                    <option value="B-">B Négatif (B-)</option>
                    <option value="B+">B Positif (B+)</option>
                    <option value="AB-">AB Négatif (AB-)</option>
                    <option value="AB+">AB Positif (AB+)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre de Poches
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={units}
                    onChange={(e) => setUnits(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2.5 min-h-[42px] text-xs rounded-xl border border-slate-200 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Degré d'Urgence Clinique
                </label>
                <select
                  value={urgencyLevel}
                  onChange={(e) => setUrgencyLevel(e.target.value as any)}
                  className="w-full px-3 py-2.5 min-h-[42px] text-xs rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Maternité">Hémorragie Maternelle / Post-Partum</option>
                  <option value="Traumatisme">Polytraumatisme Vital / Réanimation</option>
                  <option value="Chirurgie Programmée">Chirurgie Programmée</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  SAS de Réception dans votre Établissement
                </label>
                <input
                  type="text"
                  required
                  value={dropoffSAS}
                  onChange={(e) => setDropoffSAS(e.target.value)}
                  placeholder="Ex: Bloc Maternité - SAS 1"
                  className="w-full px-3 py-2.5 min-h-[42px] text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 py-3 min-h-[44px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-sm"
                >
                  Diffuser au Réseau
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. POP-UP D'ALERTE TRÈS URGENT : RÉQUISITION DÉTECTÉE AVEC STOCK DISPONIBLE */}
      {/* ========================================================================= */}
      {activeEmergencyAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-xl max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl border-4 border-red-600 overflow-hidden relative">
            
            {/* Top High-Urgency Header */}
            <div className="shrink-0 bg-red-600 text-white p-4 sm:p-5 flex items-center justify-between relative overflow-hidden">
              {/* Subtle emergency background glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-red-500 to-red-700 animate-pulse opacity-90" />
              
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white text-red-600 flex items-center justify-center shadow-lg animate-bounce shrink-0">
                  <Siren className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded text-white">
                      Alerte Rouge Transfusionnelle
                    </span>
                    <span className="text-[10px] sm:text-[11px] bg-red-800 text-white font-bold px-2 py-0.5 rounded">
                      {activeEmergencyAlert.urgencyLevel}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-white mt-0.5">
                    Besoin Vital Immédiat en Sang !
                  </h3>
                </div>
              </div>

              {/* Sound & Dismiss controls */}
              <div className="relative z-10 flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  title={soundEnabled ? 'Désactiver la sirène sonore' : 'Activer la sirène sonore'}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleDismissAlert(activeEmergencyAlert.id)}
                  title="Fermer cette alerte"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body with internal scroll on iPad / mobile */}
            <div className="p-5 sm:p-7 space-y-5 sm:space-y-6 overflow-y-auto scroll-ios">
              
              {/* Context Explanation */}
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-950 space-y-1">
                <div className="flex items-center gap-2 font-black text-sm text-red-800">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Votre établissement a été ciblé par la plateforme</span>
                </div>
                <p className="text-xs text-red-900 leading-relaxed">
                  L'hôpital <strong>{activeEmergencyAlert.requestingHospitalName}</strong> est en situation critique. La plateforme HemaLink a vérifié les bases de données en direct et <strong>a identifié que votre laboratoire détient le stock de {activeEmergencyAlert.bloodGroup}</strong> nécessaire pour sauver ce patient.
                </p>
              </div>

              {/* Key Vital Demand Cards */}
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Groupe Exigé & Quantité
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-red-600 font-mono mt-1">
                    {activeEmergencyAlert.unitsRequested} <span className="text-sm font-semibold">Poches</span>
                  </div>
                  <span className="inline-block mt-1 font-mono font-black text-xs sm:text-sm bg-red-100 text-red-800 px-2.5 py-0.5 rounded-md">
                    Groupe {activeEmergencyAlert.bloodGroup}
                  </span>
                </div>

                <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Votre Réserve Actuelle
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-emerald-700 font-mono mt-1">
                    {currentHospital.inventory[activeEmergencyAlert.bloodGroup] || 0} <span className="text-sm font-semibold">Poches</span>
                  </div>
                  <span className="inline-block mt-1 text-[10px] sm:text-[11px] font-medium text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                    Disponibilité Confirmée
                  </span>
                </div>
              </div>

              {/* Hospital Location & Delivery Point Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Établissement Demandeur :</span>
                  <strong className="text-slate-900 font-bold">{activeEmergencyAlert.requestingHospitalName}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Destination finale :</span>
                  <strong className="text-slate-900">{activeEmergencyAlert.dropoffSAS}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Heure de diffusion de l'urgence :</span>
                  <span className="font-mono text-slate-700 font-semibold">{activeEmergencyAlert.createdAt}</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                  <span className="text-slate-500">Logistique d'acheminement :</span>
                  <span className="text-emerald-700 font-bold">Moto avec caisson agréé (dépêchée dès votre accord)</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleDismissAlert(activeEmergencyAlert.id)}
                  className="sm:w-1/3 py-3.5 px-4 min-h-[48px] rounded-2xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Gérer plus tard
                </button>
                <button
                  type="button"
                  onClick={() => handleApproveFromModal(activeEmergencyAlert.id)}
                  className="sm:w-2/3 py-3.5 px-6 min-h-[48px] rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-red-600/30 transition-all flex items-center justify-center gap-2 animate-pulse hover:animate-none"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Valider la Fourniture ({activeEmergencyAlert.unitsRequested} Poches)</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
