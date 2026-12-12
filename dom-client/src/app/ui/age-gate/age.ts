const ADULT_AGE = 18;

/** Today's calendar date where the player is, at midnight UTC like the age selector's value. */
export function todayUtc(now = new Date()): Date {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/** Whether someone born on `birthdate` (midnight UTC) is 18 or older today. */
export function isAdult(birthdate: Date, now = new Date()): boolean {
  // Someone born on 29 February comes of age on 1 March: Date rolls the birthday over.
  const birthday = Date.UTC(
    birthdate.getUTCFullYear() + ADULT_AGE,
    birthdate.getUTCMonth(),
    birthdate.getUTCDate(),
  );
  return birthday <= todayUtc(now).getTime();
}
