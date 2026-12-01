do $$
declare hat uuid;
begin
insert into public.products(name,slug,editorial_descriptor,description,base_price_cents,currency,catalog_image,active,new_drop,fit_notes,care_instructions)
values ('Custom Area Code Trucker Hat','custom-area-code-trucker-hat','Your area code, your colors','Choose your hat color, pick the rainbow Pride or trans flag, and enter three digits. We’ll make your area code in your chosen flag colors. The image shows example designs.',3700,'usd','https://bottomslineclothing.com/hats/custom-area-code.png',true,true,'One size with an adjustable snapback.','Spot clean and air dry.')
returning id into hat;
insert into public.product_variants(product_id,size,sku,active,price_cents,style,garment)
values(hat,'One Size','BLC-CUSTOM-AREA-CODE-HAT',true,3700,'Hat','yupoong6606');
insert into public.product_colors(product_id,color,style,garment,sort_order,active)
select hat,color,'Hat','yupoong6606',row_number() over(order by color),true from
(select distinct c.color from public.product_colors c join public.products p on p.id=c.product_id where p.active and c.active and c.garment='yupoong6606') colors;
insert into public.product_collections(product_id,collection_id,sort_order)
select hat,pc.collection_id,pc.sort_order from public.product_collections pc join public.products p on p.id=pc.product_id where p.slug='615-pride-trucker-hat';
end $$;
