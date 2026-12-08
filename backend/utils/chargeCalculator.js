// Charge formula (kept in one place so booking always uses the same rule).
//
//   Base charge = 50 + (20 x weightKg)
//   Express     = Base charge x 1.5
//
// Rounded to the nearest rupee.
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * Number(weightKg);
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}

module.exports = { calculateCharge };
