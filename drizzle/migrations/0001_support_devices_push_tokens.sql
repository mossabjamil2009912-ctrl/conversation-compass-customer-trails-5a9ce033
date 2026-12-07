CREATE TABLE public.support_devices (device_id text PRIMARY KEY, phone text NOT NULL, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.support_devices TO service_role;
ALTER TABLE public.support_devices ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.customer_push_tokens (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), phone text NOT NULL, token text NOT NULL UNIQUE, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.customer_push_tokens TO service_role;
ALTER TABLE public.customer_push_tokens ENABLE ROW LEVEL SECURITY;
CREATE INDEX customer_push_tokens_phone_idx ON public.customer_push_tokens (phone);