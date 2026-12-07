export type ParkingSpot = {
  id: string;
  lat: number;
  lng: number;
  label?: string | null;
  spots?: number | null;
};

export type MapLabels = {
  region: string;
  marker: string;
  parking: string;
  zoomIn: string;
  zoomOut: string;
  hintTouch: string;
  hintScroll: string;
  hintScrollMac: string;
  show: string;
};
