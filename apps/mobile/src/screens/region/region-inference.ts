/** Coarse region guess from an already blurred grid cell. */
export function inferRegionFromLatLon(lat: number, lon: number): string {
  if (lat >= 20.5 && lon < 104.8) return 'tay_bac';
  if (lat >= 20.5 && lon >= 104.8) return 'dong_bac';
  if (lat >= 15.0 && lat < 20.5) return 'bac_trung_bo_truong_son';
  if (lat >= 11.4 && lat < 15.0 && lon >= 107.0) return 'tay_nguyen';
  if (lat >= 10.6 && lat < 11.6) return 'dong_nam_bo';
  return 'ngap_man_tram_nam_bo';
}
