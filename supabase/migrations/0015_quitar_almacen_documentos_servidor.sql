-- F-16: los documentos se guardan solo en el teléfono desde la versión 1.x.
-- El almacén antiguo del servidor (bucket «documents» y tabla «documents») está vacío
-- (comprobado el 2/12/2026: 0 archivos, 0 filas). Se cierran sus permisos.
-- La tabla vacía se conserva (no se borra) pero nadie puede leerla ni escribirla desde la app.

drop policy if exists "documents: leer los propios" on storage.objects;
drop policy if exists "documents: subir los propios" on storage.objects;
drop policy if exists "documents: borrar los propios" on storage.objects;

-- Sin políticas, el bucket privado ya no es accesible. Se marca con límite 1 byte y sin tipos
-- permitidos por si alguna política futura lo abriera por error. (El bucket vacío se puede
-- eliminar desde el panel: Storage → documents → Delete bucket.)
update storage.buckets set file_size_limit = 1, allowed_mime_types = array['application/x-none']
 where id = 'documents' and public = false;

revoke all on table public.documents from anon, authenticated;
