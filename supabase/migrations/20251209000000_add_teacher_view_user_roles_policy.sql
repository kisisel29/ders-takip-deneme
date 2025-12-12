-- Allow teachers to view all user roles (needed to see parent users)
CREATE POLICY "Teachers can view all user roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'teacher'));






