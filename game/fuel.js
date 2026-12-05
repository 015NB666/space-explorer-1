const BURN_PER_UNIT = 0.045;

export function createFuel(max) {
  return { max, amount: max };
}

export function burnFuel(fuel, rate, dt) {
  if (fuel.amount <= 0) return 0;
  const used = Math.min(fuel.amount, rate * dt);
  fuel.amount -= used;
  return used;
}

export function refuelAt(fuel, amount) {
  fuel.amount = Math.min(fuel.max, fuel.amount + amount);
  return fuel.amount;
}

export function canReach(fuel, distance) {
  const needed = distance * BURN_PER_UNIT;
  return { needed: Math.round(needed), reachable: needed <= fuel.amount };
}

export function fuelFraction(fuel) {
  return fuel.amount / fuel.max;
}
