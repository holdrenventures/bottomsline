update public.product_colors custom
set active = false
from public.products hat
where custom.product_id = hat.id
  and hat.slug = 'custom-area-code-trucker-hat'
  and custom.active
  and not exists (
    select 1 from public.product_colors other
    join public.products p on p.id = other.product_id
    where p.id <> hat.id and p.active and other.active
      and other.style = custom.style and other.garment = custom.garment
      and other.color = custom.color
  );
