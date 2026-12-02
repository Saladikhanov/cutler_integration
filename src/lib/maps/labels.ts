/** The translated strings the map needs, passed from the server panel to the client (the map reads no messages itself). */
export type MapLabels = {
  /** The accessible name of the map. */
  region: string;
  /** The accessible name of the marker. */
  marker: string;
  zoomIn: string;
  zoomOut: string;
  /** Shown over the map when one finger is used on a touch screen. */
  hintTouch: string;
  /** Shown when the wheel is used without the modifier (Windows and Linux). */
  hintScroll: string;
  /** The same, on a Mac. */
  hintScrollMac: string;
  /** The button that starts the map when the browser asks to save data. */
  show: string;
};
