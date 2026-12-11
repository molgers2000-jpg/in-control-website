-- Run after you have logged in to the website once with your own email.
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'YOUR-EMAIL@example.com');
