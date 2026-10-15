'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'public' | 'hospital' | 'donor' | 'distributor';

export interface HospitalEntity {
  id: string;
  name: string;
  shortName: string;
  city: string;
  neighborhood: string;
  coords: [number, number];
  hemalinkAgentName: string;
  inventory: Record<string, number>; // e.g. { 'O-': 4, 'O+': 12, 'B-': 0, 'A+': 8 }
}

export interface InterHospitalRequisition {
  id: string;
  code: string;
  requestingHospitalId: string;
  requestingHospitalName: string;
  bloodGroup: string;
  unitsRequested: number;
  urgencyLevel: 'Maternité' | 'Traumatisme' | 'Chirurgie Programmée';
  dropoffSAS: string;
  distanceKm: number;
  totalRideCostFCFA: number;
  riderPayFCFA: number;
  createdAt: string;
  
  // Inter-hospital routing status
  status: 'SEARCHING_STOCK' | 'APPROVED_BY_SUPPLIER' | 'RIDER_DISPATCHED' | 'IN_TRANSIT' | 'DELIVERED';
  supplierHospitalId?: string;
  supplierHospitalName?: string;
  riderName?: string;
  riderPhone?: string;
}

export interface DonorProfile {
  id: string;
  fullName: string;
  bloodGroup: string;
  phone: string;
  neighborhood: string;
  city: string;
  lastDonationDate: string;
  status: 'DISPONIBLE' | 'MOBILISÉ';
  coords: [number, number];
}

export interface DistributorProfile {
  id: string;
  fullName: string;
  phone: string;
  bikeModel: string;
  plateNumber: string;
  physicalInspectionDone: boolean;
  totalEarningsFCFA: number;
  isOnline: boolean;
  currentCoords: [number, number];
}

interface HemalinkAppContextType {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  
  // Multi-hospital network state
  hospitals: HospitalEntity[];
  activeHospitalId: string;
  setActiveHospitalId: (hospId: string) => void;
  updateStockByAgent: (hospitalId: string, bloodGroup: string, newQuantity: number) => void;

  // Inter-hospital requests
  requisitions: InterHospitalRequisition[];
  createInterHospitalRequisition: (
    reqHospitalId: string,
    bloodGroup: string,
    units: number,
    urgencyLevel: 'Maternité' | 'Traumatisme' | 'Chirurgie Programmée',
    dropoffSAS: string
  ) => void;
  approveSupplyRequest: (reqId: string, supplyingHospitalId: string) => void;
  
  // Distributor actions
  distributor: DistributorProfile;
  acceptRideByDistributor: (reqId: string) => void;
  markDelivered: (reqId: string) => void;

  // Donors
  donors: DonorProfile[];
}

const INITIAL_HOSPITALS: HospitalEntity[] = [
  {
    id: 'hosp-nkolbisson',
    name: 'Hôpital de District de Nkolbisson',
    shortName: 'HD Nkolbisson',
    city: 'Yaoundé',
    neighborhood: 'Nkolbisson',
    coords: [3.8745, 11.4552],
    hemalinkAgentName: 'Agent HemaLink : Marie Ngo (Poste Labo Nkolbisson)',
    inventory: {
      'O-': 0, // Rupture totale ici (cas typique demandeur)
      'O+': 4,
      'A+': 3,
      'A-': 0,
      'B+': 2,
      'B-': 0,
      'AB+': 1,
      'AB-': 0,
    },
  },
  {
    id: 'hosp-cnts',
    name: 'Centre National de Transfusion Sanguine (CNTS Yaoundé)',
    shortName: 'CNTS Yaoundé',
    city: 'Yaoundé',
    neighborhood: 'Centre Urbain',
    coords: [3.8631, 11.5175],
    hemalinkAgentName: 'Agent HemaLink : Dr. Serge Onana (Banque Centrale)',
    inventory: {
      'O-': 8, // A du stock !
      'O+': 28,
      'A+': 15,
      'A-': 4,
      'B+': 12,
      'B-': 3,
      'AB+': 6,
      'AB-': 2,
    },
  },
  {
    id: 'hosp-hcy',
    name: 'Hôpital Central de Yaoundé (HCY)',
    shortName: 'HCY Yaoundé',
    city: 'Yaoundé',
    neighborhood: 'Centre Administratif',
    coords: [3.8705, 11.5204],
    hemalinkAgentName: 'Agent HemaLink : Paul Kamsu (Labo Hémovigilance HCY)',
    inventory: {
      'O-': 5, // A aussi du stock O- !
      'O+': 16,
      'A+': 9,
      'A-': 2,
      'B+': 7,
      'B-': 1,
      'AB+': 4,
      'AB-': 0,
    },
  },
  {
    id: 'hosp-chu',
    name: 'Centre Hospitalier Universitaire (CHU Yaoundé)',
    shortName: 'CHU Yaoundé',
    city: 'Yaoundé',
    neighborhood: 'Melen',
    coords: [3.8612, 11.5015],
    hemalinkAgentName: 'Agent HemaLink : Sylvie Fotso (Laboratoire CHU)',
    inventory: {
      'O-': 0, // En rupture O-
      'O+': 8,
      'A+': 6,
      'A-': 1,
      'B+': 4,
      'B-': 0,
      'AB+': 2,
      'AB-': 0,
    },
  },
];

const INITIAL_DONORS: DonorProfile[] = [
  {
    id: 'don-1',
    fullName: 'Paul Atangana',
    bloodGroup: 'O-',
    phone: '(+237) 677 12 34 56',
    neighborhood: 'Melen (Proche HCY & CHU)',
    city: 'Yaoundé',
    lastDonationDate: 'Il y a 4 mois',
    status: 'DISPONIBLE',
    coords: [3.8655, 11.4988],
  },
  {
    id: 'don-2',
    fullName: 'Chantal Ngo Bikoi',
    bloodGroup: 'O-',
    phone: '(+237) 699 98 76 54',
    neighborhood: 'Ngoa-Ekellé',
    city: 'Yaoundé',
    lastDonationDate: 'Il y a 6 mois',
    status: 'DISPONIBLE',
    coords: [3.8624, 11.4812],
  },
  {
    id: 'don-3',
    fullName: 'Marc Fotso',
    bloodGroup: 'AB-',
    phone: '(+237) 655 45 67 89',
    neighborhood: 'Bastos',
    city: 'Yaoundé',
    lastDonationDate: 'Il y a 3 mois',
    status: 'DISPONIBLE',
    coords: [3.8762, 11.5255],
  },
];

const HemalinkAppContext = createContext<HemalinkAppContextType | undefined>(undefined);

export function HemalinkAppProvider({ children }: { children: ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>('public');
  const [hospitals, setHospitals] = useState<HospitalEntity[]>(INITIAL_HOSPITALS);
  const [activeHospitalId, setActiveHospitalId] = useState<string>('hosp-nkolbisson');

  const [requisitions, setRequisitions] = useState<InterHospitalRequisition[]>([
    {
      id: 'req-init-1',
      code: 'ORD-2026-089',
      requestingHospitalId: 'hosp-nkolbisson',
      requestingHospitalName: 'Hôpital de District de Nkolbisson',
      bloodGroup: 'O-',
      unitsRequested: 3,
      urgencyLevel: 'Maternité',
      dropoffSAS: 'Bloc Maternité - SAS 1',
      distanceKm: 8.2,
      totalRideCostFCFA: Math.round(8.2 * 600),
      riderPayFCFA: Math.round(8.2 * 600 * 0.70),
      createdAt: '14:20',
      status: 'SEARCHING_STOCK', // Broadcasted to CNTS and HCY (both have O-)
    },
  ]);

  const [distributor, setDistributor] = useState<DistributorProfile>({
    id: 'dist-1',
    fullName: 'M. Tagne',
    phone: '(+237) 677 44 22 11',
    bikeModel: 'Yamaha AG200 - Caisson Isotherme #04',
    plateNumber: 'LT-8492-C',
    physicalInspectionDone: true,
    totalEarningsFCFA: 34500,
    isOnline: true,
    currentCoords: [3.8680, 11.4850],
  });

  const [donors] = useState<DonorProfile[]>(INITIAL_DONORS);

  // Update real inventory recorded by physical Hemalink Agent in hospital lab
  const updateStockByAgent = (hospitalId: string, bloodGroup: string, newQuantity: number) => {
    setHospitals((prev) =>
      prev.map((h) => {
        if (h.id === hospitalId) {
          return {
            ...h,
            inventory: {
              ...h.inventory,
              [bloodGroup]: Math.max(0, newQuantity),
            },
          };
        }
        return h;
      })
    );
  };

  // Hospital creates a blood demand
  const createInterHospitalRequisition = (
    reqHospitalId: string,
    bloodGroup: string,
    units: number,
    urgencyLevel: 'Maternité' | 'Traumatisme' | 'Chirurgie Programmée',
    dropoffSAS: string
  ) => {
    const reqHosp = hospitals.find((h) => h.id === reqHospitalId) || hospitals[0];
    const estimatedDistance = 7.5; // Average city corridor
    const totalCost = Math.round(estimatedDistance * 600);
    const riderNet = Math.round(totalCost * 0.70);

    const newReq: InterHospitalRequisition = {
      id: `req-${Date.now()}`,
      code: `ORD-2026-${Math.floor(100 + Math.random() * 900)}`,
      requestingHospitalId: reqHosp.id,
      requestingHospitalName: reqHosp.name,
      bloodGroup,
      unitsRequested: units,
      urgencyLevel,
      dropoffSAS,
      distanceKm: estimatedDistance,
      totalRideCostFCFA: totalCost,
      riderPayFCFA: riderNet,
      createdAt: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      status: 'SEARCHING_STOCK',
    };

    setRequisitions((prev) => [newReq, ...prev]);
  };

  // Another hospital with available stock clicks "Approuver la Fourniture"
  const approveSupplyRequest = (reqId: string, supplyingHospitalId: string) => {
    const supplierHosp = hospitals.find((h) => h.id === supplyingHospitalId);
    if (!supplierHosp) return;

    setRequisitions((prev) =>
      prev.map((req) => {
        if (req.id === reqId) {
          // Deduct from supplier inventory
          updateStockByAgent(
            supplyingHospitalId,
            req.bloodGroup,
            Math.max(0, (supplierHosp.inventory[req.bloodGroup] || 0) - req.unitsRequested)
          );

          return {
            ...req,
            status: 'APPROVED_BY_SUPPLIER',
            supplierHospitalId: supplierHosp.id,
            supplierHospitalName: supplierHosp.name,
          };
        }
        return req;
      })
    );
  };

  // Distributor accepts ride to pick up from supplier hospital and deliver to requester
  const acceptRideByDistributor = (reqId: string) => {
    setRequisitions((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'IN_TRANSIT',
              riderName: `${distributor.fullName} (Moto #04)`,
              riderPhone: distributor.phone,
            }
          : r
      )
    );
  };

  // Distributor delivers blood sac to requesting hospital
  const markDelivered = (reqId: string) => {
    setRequisitions((prev) =>
      prev.map((r) => {
        if (r.id === reqId) {
          setDistributor((d) => ({
            ...d,
            totalEarningsFCFA: d.totalEarningsFCFA + r.riderPayFCFA,
          }));
          return { ...r, status: 'DELIVERED' };
        }
        return r;
      })
    );
  };

  return (
    <HemalinkAppContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        hospitals,
        activeHospitalId,
        setActiveHospitalId,
        updateStockByAgent,
        requisitions,
        createInterHospitalRequisition,
        approveSupplyRequest,
        distributor,
        acceptRideByDistributor,
        markDelivered,
        donors,
      }}
    >
      {children}
    </HemalinkAppContext.Provider>
  );
}

export function useHemalinkApp() {
  const context = useContext(HemalinkAppContext);
  if (!context) {
    throw new Error('useHemalinkApp must be used within HemalinkAppProvider');
  }
  return context;
}
