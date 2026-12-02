-- Only the three synthetic records from the page-count verification run.
-- Run with a DB role that can DELETE page_view_counts.
begin;
delete from public.page_view_counts
where page = '/busandrop/login'
  and utm_source = 'pagecount_verification'
  and utm_content = 'qa_pagecount_1795398331400'
  and date = date '2026-11-23'
  and platform in ('web', 'ios', 'android')
returning page, platform, count;
commit;
