// All heights are world metres relative to the base pad, never radar altitude.
// Set the ledge surface at 85 m. Allow an unloaded pickup hover at 89–93 m.
export const thinAirRoute = Object.freeze({highCamp: 50, ledge: 85});

// Apply after normal flight forces, before altitude integration. Multiply normal
// airborne fuel consumption by fuelMultiplier. thrust is the signed pilot input.
export function thinAirFlight({height, verticalSpeed, thrust, supplies, passenger}) {
  const ceiling = 100 - (supplies ? 22 : 0) - (passenger ? 15 : 0);
  const margin = ceiling - height;
  // Keep descent authority. The available climb rate fades continuously and
  // becomes a gentle sink above the current weight-dependent hover ceiling.
  const availableClimb = Math.max(-2, margin * 0.18);
  const effort = Math.min(1, Math.max(0, thrust));
  const thinness = Math.min(1, Math.max(0, 1 - margin / 32));
  return {
    verticalSpeed: Math.min(verticalSpeed, availableClimb),
    fuelMultiplier: 1 + 1.5 * effort * thinness,
    liftMarginMetres: margin
  };
}
