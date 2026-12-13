// Mission-relative world metres; flight ceiling is weight dependent.
export const thinAirRoute = Object.freeze({"highCamp":170,"ledge":285,"loadedCeiling":260,"emptyCeiling":300,"passengerCeiling":285,"pickupMin":289,"pickupMax":293,"summit":365});

// Apply after normal flight forces, before altitude integration. Multiply normal
// airborne fuel consumption by fuelMultiplier. thrust is the signed pilot input.
export function thinAirFlight({height, verticalSpeed, thrust, supplies, passenger}) {
  const ceiling = thinAirRoute.emptyCeiling - (supplies ? thinAirRoute.emptyCeiling-thinAirRoute.loadedCeiling : 0) - (passenger ? thinAirRoute.emptyCeiling-thinAirRoute.passengerCeiling : 0);
  const margin = ceiling - height;
  // Keep descent authority. The available climb rate fades continuously and
  // becomes a gentle sink above the current weight-dependent hover ceiling.
  const availableClimb = Math.max(-2, margin * 0.18);
  const effort = Math.min(1, Math.max(0, thrust));
  const thinness = Math.min(1, Math.max(0, 1 - margin / 55));
  return {
    verticalSpeed: Math.min(verticalSpeed, availableClimb),
    fuelMultiplier: 1 + 1.5 * effort * thinness,
    liftMarginMetres: margin
  };
}
