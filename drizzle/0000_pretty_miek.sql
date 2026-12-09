CREATE TABLE `receipts` (
	`id` text PRIMARY KEY NOT NULL,
	`merchant` text NOT NULL,
	`date` text NOT NULL,
	`total` real NOT NULL,
	`currency` text DEFAULT 'MUR' NOT NULL,
	`category` text DEFAULT 'Uncategorized' NOT NULL,
	`item_count` integer DEFAULT 0 NOT NULL,
	`raw_text` text DEFAULT '' NOT NULL,
	`image_filename` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
