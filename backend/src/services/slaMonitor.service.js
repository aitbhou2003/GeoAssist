import { SLA_CHECK_INTERVAL_MS } from "../config/slaPolicy.js";
import { runOverdueSlaCheck } from "./sla.service.js";

export function startSlaOverdueMonitor() {
  let running = false;
  const check = async () => {
    if (running) return;
    running = true;
    try {
      await runOverdueSlaCheck();
    } catch (error) {
      console.error("SLA overdue check failed", { message: error.message });
    } finally {
      running = false;
    }
  };

  check();
  const interval = setInterval(check, SLA_CHECK_INTERVAL_MS);
  interval.unref?.();
  return interval;
}
