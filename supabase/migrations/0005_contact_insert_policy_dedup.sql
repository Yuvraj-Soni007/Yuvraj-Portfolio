-- Migration: 0005_contact_insert_policy_dedup.sql
-- Consolidates contact_messages INSERT policies into a single policy to eliminate multiple_permissive_policies

DROP POLICY IF EXISTS "contact_messages_admin_insert" ON public.contact_messages;
DROP POLICY IF EXISTS "contact_messages_public_insert" ON public.contact_messages;

CREATE POLICY "contact_messages_insert"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    (SELECT private.is_admin())
    OR (
      status = 'unread'
      AND email_sent = false
      AND email_provider IS NULL
      AND email_error IS NULL
      AND char_length(trim(sender_name)) >= 2
      AND char_length(trim(subject)) >= 4
      AND char_length(trim(message)) >= 10
    )
  );
