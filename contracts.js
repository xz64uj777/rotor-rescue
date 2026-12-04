export const difficulties = {
 Casual: {wind:.55, response:1.2, tolerance:1.35},
 Normal: {wind:1, response:1, tolerance:1},
 Advanced: {wind:1.3, response:.9, tolerance:.85},
 Simulation: {wind:1.55, response:.8, tolerance:.72}
};

export function flightReport(time, reserve, landingSpeed, sinkRate) {
 const smooth = landingSpeed <= 1.5 && sinkRate <= 1.8;
 const efficient = reserve >= .40;
 return {seconds:Math.round(time), fuelPercent:Math.round(reserve*100),
  smooth, efficient, stars:1+Number(smooth)+Number(efficient),
  bonus:(smooth?100:0)+(efficient?75:0)};
}
