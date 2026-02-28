CREATE TABLE IF NOT EXISTS `user_preferences` (
  `key` text PRIMARY KEY,
  `value` text NOT NULL DEFAULT '{}',
  `time_created` integer NOT NULL DEFAULT (strftime('%s', 'now') * 1000),
  `time_updated` integer NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
);

CREATE INDEX IF NOT EXISTS `user_preferences_key_idx` ON `user_preferences` (`key`);
