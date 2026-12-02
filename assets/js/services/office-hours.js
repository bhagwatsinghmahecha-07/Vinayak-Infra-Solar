// Pure business logic: is the office open, and what should the label say?
// No DOM access, so it can be unit tested (see tests/).

/** Current weekday and minutes-since-midnight in the office's time zone. */
export function getLocalTime(timeZone, now = new Date()) {
  const local = new Date(now.toLocaleString('en-US', { timeZone }));
  return { day: local.getDay(), minutes: local.getHours() * 60 + local.getMinutes() };
}

/** @returns {{open: boolean, label: string}} */
export function getOfficeStatus(hours, time) {
  const { day, minutes } = time;
  const isOpenDay = hours.openDays.includes(day);
  const open = isOpenDay && minutes >= hours.opensAtMinutes && minutes < hours.closesAtMinutes;

  if (open) return { open, label: `Open now, until ${hours.closesAtLabel}` };

  const nextOpen = hours.opensAtLabel;
  if (isOpenDay && minutes < hours.opensAtMinutes) {
    return { open, label: `Closed now, opens today ${nextOpen}` };
  }
  // Mon to Fri evenings roll to the next day; Saturday evening and Sunday roll to Monday.
  const rollsToTomorrow = day >= 1 && day <= 5;
  return {
    open,
    label: `Closed now, ${rollsToTomorrow ? 'opens tomorrow' : 'opens Monday'} ${nextOpen}`,
  };
}
