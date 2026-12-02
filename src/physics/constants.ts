/** CODATA 2018. Точные значения зафиксированы определениями СИ 2019 года. */

export const SPEED_OF_LIGHT = 299_792_458
export const PLANCK = 6.626_070_15e-34
export const HBAR = PLANCK / (2 * Math.PI)
export const ELEMENTARY_CHARGE = 1.602_176_634e-19
export const ELECTRON_MASS = 9.109_383_7015e-31
export const PROTON_MASS = 1.672_621_923_69e-27
export const NEUTRON_MASS = 1.674_927_498_04e-27
export const ATOMIC_MASS_UNIT = 1.660_539_066_60e-27
export const RYDBERG_INFINITY = 10_973_731.568_16
export const BOHR_RADIUS = 5.291_772_109_03e-11
export const FINE_STRUCTURE = 7.297_352_5693e-3

/** 1 эВ в джоулях. */
export const ELECTRON_VOLT = ELEMENTARY_CHARGE

/** Перевод кДж/моль в эВ на частицу. */
export const KJ_MOL_TO_EV = 1 / 96.485_3321

export const PROTON_MASS_MEV = 938.272_088_16
export const NEUTRON_MASS_MEV = 939.565_420_52
export const ELECTRON_MASS_MEV = 0.510_998_95

/** Постоянная Ридберга для водорода с приведённой массой протон + электрон. */
export const RYDBERG_HYDROGEN = RYDBERG_INFINITY / (1 + ELECTRON_MASS / PROTON_MASS)

/** hc в эВ·м. */
export const HC_EV_M = (PLANCK * SPEED_OF_LIGHT) / ELEMENTARY_CHARGE

export const HC_EV_NM = HC_EV_M * 1e9
