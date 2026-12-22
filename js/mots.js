// Accord en nombre : pl(1, 'ligne', 'lignes') → « 1 ligne » ; pl(3, …) → « 3 lignes ».
export const pl = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
