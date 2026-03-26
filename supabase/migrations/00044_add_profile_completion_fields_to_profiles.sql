ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN DEFAULT false;

-- If existing profiles have state/city/dob, we can assume they're mostly completed if those exist
UPDATE profiles 
SET profile_completed = true 
WHERE state IS NOT NULL AND city IS NOT NULL AND dob IS NOT NULL;
