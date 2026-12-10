-- Migration: 0004_contact_public_insert.sql
-- Allows server-side public contact submission insert (anon/authenticated) with strict defaults
-- while keeping SELECT/UPDATE/DELETE strictly admin-only.

CREATE POLICY "contact_messages_public_insert"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'unread'
    AND email_sent = false
    AND email_provider IS NULL
    AND email_error IS NULL
    AND char_length(trim(sender_name)) >= 2
    AND char_length(trim(subject)) >= 4
    AND char_length(trim(message)) >= 10
  );
