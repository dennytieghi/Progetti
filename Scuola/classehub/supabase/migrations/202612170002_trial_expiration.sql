create extension if not exists pg_cron;
select cron.schedule('classehub_trial_expire','17 * * * *',$job$delete from ch_trial.room where expires <= now()$job$);
