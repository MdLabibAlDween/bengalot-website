import "server-only";
import { all, get } from "./db";
import type { Subscription } from "./workflow";

/** Monthly maintenance + hosting plans of one client, running ones first. */
export const clientPlans = (clientId: number) =>
  all<Subscription>("SELECT * FROM subscriptions WHERE client_id = ? AND status != 'cancelled' ORDER BY CASE status WHEN 'active' THEN 0 ELSE 1 END, id", clientId);

/** A client login is only for clients with an active plan and at least one paid monthly bill on it. */
export const hasPaidPlan = (clientId: number) =>
  !!get(
    `SELECT s.id FROM subscriptions s JOIN invoices i ON i.subscription_id = s.id
     WHERE s.client_id = ? AND s.status = 'active' AND i.status = 'paid' LIMIT 1`,
    clientId,
  );
