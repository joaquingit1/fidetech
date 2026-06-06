-- The recommender no longer uses this view; scoring lives in TypeScript so we
-- can control policy without DDL changes.
drop view if exists v_recommender_candidates;
