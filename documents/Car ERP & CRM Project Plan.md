# Car ERP & CRM: Project Plan

Prepared by Dino · 8 December 2026 · Draft

## Overview

A web system, usable on phones, for Bingwa Wa Magari Used Company Ltd to manage car stock, costs, customers and sales in one place. Screens are in Swahili and money is in TZS.

The features below are assumptions until confirmed in a requirements meeting with the company.

## What ERP and CRM mean

ERP organises how a business runs inside, while CRM organises how it deals with customers. This system combines both for a car yard.

**ERP (Enterprise Resource Planning)** is software that keeps a company's internal resources and operations in one system: stock, money, documents, staff and reports. For Bingwa wa Magari it covers cars in stock, purchase and repair costs, profit per car, sales records and receipts. Its purpose is one shared, accurate record instead of notebooks, WhatsApp messages and scattered files.

**CRM (Customer Relationship Management)** is software that records every customer and every conversation with them. For a car yard it covers leads, the car each person wants, follow-up dates, and past buyers. Its purpose is to make sure no interested customer is forgotten, and to turn enquiries into sales.

|  | ERP | CRM |
| --- | --- | --- |
| Long form | Enterprise Resource Planning | Customer Relationship Management |
| Focus | Inside the business | Customers |
| Car yard example | Stock, costs, profit, receipts | Leads, follow-ups, buyer history |
| Main purpose | One accurate record of operations | More sales and better customer service |

## Database design

The system uses one PostgreSQL database on Supabase, with eight main tables. ERP and CRM share the same customers and cars, so a lead becomes a buyer without retyping anything.

| Table | Purpose | Key columns |
| --- | --- | --- |
| users | Staff who log in | id, full\_name, phone, role (owner, manager, sales, accountant), is\_active |
| customers | Everyone who enquires or buys | id, full\_name, phone, whatsapp, address, notes, created\_at |
| cars | Every car in stock or sold | id, make, model, year, mileage\_km, color, chassis\_no, plate\_no, engine\_cc, purchase\_price\_tzs, asking\_price\_tzs, status (available, reserved, sold), source (local, imported), created\_at |
| car\_photos | Pictures of each car | id, car\_id, image\_url, is\_main |
| car\_documents | Card, insurance, tax and other papers | id, car\_id, doc\_type, file\_url, expiry\_date |
| car\_expenses | Repairs, transport and other costs per car | id, car\_id, expense\_type, amount\_tzs, expense\_date, note, recorded\_by |
| leads | CRM enquiries and follow-ups | id, customer\_id, car\_id (optional), status (new, contacted, negotiating, won, lost), next\_follow\_up, assigned\_to, notes |
| sales | Completed deals | id, car\_id, customer\_id, sold\_by, sale\_price\_tzs, payment\_type (cash, exchange, instalment), exchange\_car\_id (optional), topup\_amount\_tzs, sale\_date, receipt\_no |

Key rules:

- Each lead, sale, expense and document points to its car and customer by id, so nothing is duplicated.
- Profit per car = sale price minus purchase price minus the sum of its expenses. It is calculated, not stored.
- A sale automatically changes the car's status to sold and the lead's status to won.
- Exchange deals link the car taken in part-payment through exchange\_car\_id, so it joins stock as a new car.
- Amounts are stored as whole numbers in TZS, with no decimals.
- Row-level security by role: sales staff see cars and leads, only the owner and accountant see purchase prices and profit.

Later phases add instalment\_payments (sale\_id, amount\_tzs, due\_date, paid\_date), suppliers and import\_orders, and branches.

## Objectives

- Know every car’s status, documents and total cost
- See profit on each car sold
- Follow up every customer lead on time
- Give the owner a clear monthly view of sales and stock

## Scope

| Release | Includes |
| --- | --- |
| Demo | Car stock, cost and profit per car, leads, sale and receipt, dashboard, using made-up data |
| Version 1 | Demo features made production ready, plus login, staff roles, document uploads, exchange and top-up deals, reports and backups |
| Later phases | Import order tracking, instalments, M-Pesa, accounting, payroll, multiple branches |

## Timeline

Durations are estimates for one developer and should be revised after the requirements meeting.

| Phase | Duration | Output | Done when |
| --- | --- | --- | --- |
| 1. Demo | 1 week | Working demo | Company has seen it and given feedback |
| 2. Requirements and agreement | 1 week | Written scope, price, contract | Both sides sign and deposit is paid |
| 3. Design | 1 week | Screens and database design | Company approves them |
| 4. Stock and costs | 2 weeks | Cars, documents, expenses, roles | Staff can record real cars |
| 5. CRM and sales | 2 weeks | Leads, follow-ups, sales, receipts | A full sale can be recorded |
| 6. Reports and testing | 1 week | Dashboard, reports, fixes | Company accepts the system |
| 7. Launch and training | 1 week | Live system, trained staff | Staff use it for daily work |

Total: about 9 weeks. Holidays and slow feedback can extend this.

## Technology

- Frontend: React
- Backend and database: Supabase (PostgreSQL, login, file storage)
- Add Spring Boot only if business rules outgrow Supabase
- Hosting: to be chosen, with its running cost stated in the quote

## Payment milestones

Suggested split, to be negotiated.

| Milestone | Share | Amount (TZS) |
| --- | --- | --- |
| Signing | 40% | To be agreed |
| Stock, costs, CRM and sales delivered | 30% | To be agreed |
| Launch and acceptance | 30% | To be agreed |

Hosting and support after launch are quoted separately.

## Risks

| Risk | Response |
| --- | --- |
| Features keep being added | Written scope; new requests are quoted as changes |
| Staff do not use the system | Simple Swahili screens, involve staff early, train them |
| Slow feedback | Name one contact person and agree a weekly review |
| Data loss or leaks | Role-based access, backups, and a check of data protection duties for customer records |
| Developer time clashes with studies | Agree realistic dates and keep buffer time |

## Questions for the company

1. How do you record cars, costs and sales today?
2. How many staff will use the system, and in what roles?
3. Do you offer instalments, and how do imports work?
4. What is your budget and target launch date?
5. Who approves each phase?
