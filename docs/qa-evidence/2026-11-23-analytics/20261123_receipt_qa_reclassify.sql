-- Only the two QA sessions accidentally classified as production during reload testing.
-- Keep the evidence, but remove it from production metrics.
BEGIN;
UPDATE public.analytics_events SET environment='test'
WHERE environment='production' AND session_id IN ('42c8c287-4ed8-4108-aea1-3c9163c94e40'::uuid,'d437ce86-604e-4fb7-a8ee-cfc571e3724f'::uuid);
UPDATE public.drop_plan_drafts SET environment='test'
WHERE environment='production' AND session_id IN ('42c8c287-4ed8-4108-aea1-3c9163c94e40'::uuid,'d437ce86-604e-4fb7-a8ee-cfc571e3724f'::uuid);
UPDATE public.analytics_sessions SET environment='test'
WHERE environment='production' AND session_id IN ('42c8c287-4ed8-4108-aea1-3c9163c94e40'::uuid,'d437ce86-604e-4fb7-a8ee-cfc571e3724f'::uuid);
COMMIT;
SELECT environment,count(*) FROM public.analytics_events WHERE session_id IN ('42c8c287-4ed8-4108-aea1-3c9163c94e40'::uuid,'d437ce86-604e-4fb7-a8ee-cfc571e3724f'::uuid) GROUP BY environment;
