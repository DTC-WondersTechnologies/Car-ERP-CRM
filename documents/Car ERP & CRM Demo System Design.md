# Car ERP & CRM: Demo System Design

Dec 8, 2026 · @Dino

The demo is a React web app on Supabase, with four staff roles and made-up data. It follows one car from entering stock to being sold.

## Architecture

&#91;embedded content: demo architecture\]

There is no separate backend server in the demo: access rules are enforced inside the database.

## Roles

| Role | Can do | Cannot do |
| --- | --- | --- |
| Owner | Everything, including staff accounts, costs and profit | No limits |
| Manager | Manage cars, photos, documents, customers, leads and sales | See purchase prices, expenses or profit |
| Sales | View cars, manage customers and leads, record sales | Edit cars, see costs or profit |
| Accountant | View stock and sales, manage costs, see profit | Edit cars, leads or sales |

## System flow

&#91;embedded content: system flow\]

A lead that does not buy is marked lost, and the car stays available.

## Database setup

Create a Supabase project, run the scripts below in the SQL Editor in order, then add one user per role under Authentication and a matching row in `profiles`. Purchase prices sit in their own table, because row-level security hides rows, not single columns.

### 1. Tables

```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  phone text,
  role text not null check (role in ('owner','manager','sales','accountant')),
  is_active boolean not null default true
);
create table customers (
  id bigint generated always as identity primary key,
  full_name text not null,
  phone text not null,
  address text,
  notes text,
  created_at timestamptz not null default now()
);
create table cars (
  id bigint generated always as identity primary key,
  make text not null,
  model text not null,
  year int,
  mileage_km int,
  color text,
  chassis_no text unique,
  plate_no text,
  engine_cc int,
  asking_price_tzs bigint,
  status text not null default 'available' check (status in ('available','reserved','sold')),
  source text not null default 'local' check (source in ('local','imported')),
  created_at timestamptz not null default now()
);
create table car_costs (
  car_id bigint primary key references cars on delete cascade,
  purchase_price_tzs bigint not null
);
create table car_expenses (
  id bigint generated always as identity primary key,
  car_id bigint not null references cars,
  expense_type text not null,
  amount_tzs bigint not null check (amount_tzs > 0),
  expense_date date not null default current_date,
  note text
);
create table car_photos (
  id bigint generated always as identity primary key,
  car_id bigint not null references cars on delete cascade,
  image_url text not null,
  is_main boolean not null default false
);
create table car_documents (
  id bigint generated always as identity primary key,
  car_id bigint not null references cars on delete cascade,
  doc_type text not null,
  file_url text not null,
  expiry_date date
);
create table leads (
  id bigint generated always as identity primary key,
  customer_id bigint not null references customers,
  car_id bigint references cars,
  status text not null default 'new' check (status in ('new','contacted','negotiating','won','lost')),
  next_follow_up date,
  assigned_to uuid references profiles,
  notes text
);
create table sales (
  id bigint generated always as identity primary key,
  car_id bigint not null unique references cars,
  customer_id bigint not null references customers,
  sold_by uuid not null default auth.uid() references profiles,
  sale_price_tzs bigint not null,
  payment_type text not null check (payment_type in ('cash','exchange')),
  exchange_car_id bigint references cars,
  topup_amount_tzs bigint,
  sale_date date not null default current_date,
  receipt_no bigint generated always as identity
);
```

### 2. Automation and profit

```sql
create function after_sale() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update cars set status = 'sold' where id = new.car_id;
  update leads set status = 'won'
   where car_id = new.car_id and customer_id = new.customer_id;
  return new;
end $$;

create trigger on_sale after insert on sales
for each row execute function after_sale();

create view car_profit with (security_invoker = true) as
select s.car_id, s.sale_date,
  s.sale_price_tzs - c.purchase_price_tzs
  - coalesce((select sum(e.amount_tzs) from car_expenses e
              where e.car_id = s.car_id), 0) as profit_tzs
from sales s join car_costs c on c.car_id = s.car_id;
```

### 3. Access rules

```sql
create function my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid() and is_active
$$;

do $$ declare t text; begin
  foreach t in array array['profiles','customers','cars','car_costs',
    'car_expenses','car_photos','car_documents','leads','sales'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
  foreach t in array array['profiles','customers','cars','car_photos',
    'car_documents','leads','sales'] loop
    execute format('create policy staff_read on %I for select to authenticated using (my_role() is not null)', t);
  end loop;
  foreach t in array array['cars','car_photos','car_documents'] loop
    execute format('create policy stock_write on %I for all to authenticated using (my_role() in (''owner'',''manager'')) with check (my_role() in (''owner'',''manager''))', t);
  end loop;
  foreach t in array array['customers','leads'] loop
    execute format('create policy crm_write on %I for all to authenticated using (my_role() in (''owner'',''manager'',''sales'')) with check (my_role() in (''owner'',''manager'',''sales''))', t);
  end loop;
  foreach t in array array['car_costs','car_expenses'] loop
    execute format('create policy money on %I for all to authenticated using (my_role() in (''owner'',''accountant'')) with check (my_role() in (''owner'',''accountant''))', t);
  end loop;
end $$;

create policy sale_insert on sales for insert to authenticated
  with check (my_role() in ('owner','manager','sales') and sold_by = auth.uid());
create policy owner_staff on profiles for all to authenticated
  using (my_role() = 'owner') with check (my_role() = 'owner');
```

For photos and documents, create two private Storage buckets, `car-photos` and `car-documents`, with upload rules for the owner and manager.

## Demo walkthrough

1. Owner logs in and shows the dashboard.
2. Manager adds a car, and the accountant records its purchase price and a repair.
3. Sales adds a customer lead with a follow-up date and opens WhatsApp.
4. Sales records the sale and shows the receipt.
5. Owner shows the car marked sold and its profit.
