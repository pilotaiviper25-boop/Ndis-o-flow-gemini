export interface NDISSupportItem {
  id: string;
  itemNumber: string;
  name: string;
  unit: string;
  nationalRate: number | string;
  remoteRate: number | string;
  veryRemoteRate: number | string;
}

export const NDIS_SUPPORT_ITEMS: NDISSupportItem[] = [
  // Extracted from images (partial list based on provided images)
  { id: '1', itemNumber: '01_011_0107_1_1', name: 'Assistance With Self-Care Activities - Standard - Weekday Daytime', unit: 'Hour', nationalRate: 67.56, remoteRate: 94.58, veryRemoteRate: 101.34 },
  { id: '2', itemNumber: '01_015_0107_1_1', name: 'Assistance With Self-Care Activities - Standard - Weekday Evening', unit: 'Hour', nationalRate: 74.44, remoteRate: 104.22, veryRemoteRate: 111.66 },
  // ... (I will add more as I extract)
];
