-- The script a typed signature or initials is drawn in, as the signer chose
-- it. Null means the one script there was before (Great Vibes).
--
-- An older version of the app runs on the migrated database and ignores it.

alter table public.fields
  add column if not exists signature_font text;

alter table public.fields
  drop constraint if exists fields_signature_font_only_on_typed;

alter table public.fields
  add constraint fields_signature_font_only_on_typed check (
    signature_font is null
    or (
      type in ('signature', 'initials')
      and input_method = 'typed'
      and signature_font in ('allura', 'la-belle-aurore', 'caveat')
    )
  );
