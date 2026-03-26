export default function normalizeCron(cron) {
  if (!cron) return cron;
  return cron.split(' ').length === 5 ? `0 ${cron}` : cron;
}
