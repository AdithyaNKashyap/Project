-- Add priority column with ENUM type and default value
ALTER TABLE tasks 
ADD COLUMN priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium'
AFTER status;

-- Add due_date column that can be NULL
ALTER TABLE tasks
ADD COLUMN due_date DATE NULL
AFTER priority;
