CREATE TABLE `watchlist` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`amount` real,
	`checked_month` text,
	`created_at` integer NOT NULL
);
