PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_receipts` (
	`id` text PRIMARY KEY NOT NULL,
	`reference_number` text NOT NULL,
	`transaction_at` text NOT NULL,
	`transaction_type` text NOT NULL,
	`amount` real NOT NULL,
	`currency` text DEFAULT 'SDG' NOT NULL,
	`from_account` text NOT NULL,
	`to_account` text NOT NULL,
	`status` text NOT NULL,
	`recipient_name` text NOT NULL,
	`comment` text,
	`raw_text` text DEFAULT '' NOT NULL,
	`image_filename` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
DROP TABLE IF EXISTS `receipts`;--> statement-breakpoint
ALTER TABLE `__new_receipts` RENAME TO `receipts`;--> statement-breakpoint
PRAGMA foreign_keys=ON;