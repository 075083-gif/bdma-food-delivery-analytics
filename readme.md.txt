# Food Delivery SLA & Operations Analytics (MongoDB & Atlas Charts)

**Course:** Big Data Management & Analytics (BDMA)  
**Institution:** FORE School of Management, New Delhi  
**Database:** `bdma_food_delivery` (`raw_orders` → `clean_orders`, 45,593 documents)

---

## Group Members & Problem Statement Ownership

| Member Name | Roll Number | Assigned Problem Statement | Saved Compass Query |
| :--- | :--- | :--- | :--- |
| **Kartik Sagar** | 075083 | **PS-1:** Traffic Density Impact on Delivery Time & SLA Breaches | `PS1_Traffic_Impact` |
| **Ashutosh Kumar Chaudhary** | 075069 | **PS-2:** City Tier & Vehicle Fleet Delivery Efficiency | `PS2_City_Vehicle_SLA` |
| **Bhanu Pratap Singh** | 075071 | **PS-3:** Order Batching (`multiple_deliveries`) SLA Penalty | `PS3_Batching_Penalty` |
| **Saatvik Pathak** | 075101 | **PS-4:** Festival Rush & Rider Rating Impact | `PS4_Rider_Festival_Impact` |
| **Whole Group** | All | **PS-5:** Combined Congestion × Batching Bottleneck Analysis | `PS5_Shared_Bottlenecks` |

---

## Data Ingestion & Cleaning Log

Raw CSV data (45,593 records) was imported into `bdma_food_delivery.raw_orders` and transformed via a non-destructive MongoDB aggregation pipeline (`$out`) into `bdma_food_delivery.clean_orders` with 100% row retention:

1. **Missing Value Standardization:** Replaced dirty string tokens (`"NaN "`, `"NaN"`, `""`) across `traffic_density`, `weather`, `city`, `festival`, `rider_age`, `rider_rating`, and `multiple_deliveries` with native `null` values so `$avg` and `$group` stages exclude missing entries accurately.
2. **String Parsing & Type Casting:**
   * Stripped the `"(min) "` prefix from `Time_taken(min)` and cast it to integer `time_taken_min`.
   * Cast `Delivery_person_Age`, `Delivery_person_Ratings`, `Vehicle_condition`, and `multiple_deliveries` from strings to native numeric types (`int`/`double`).
   * Parsed `Order_Date` (`DD-MM-YYYY`) into ISO `Date` (`order_date`) and extracted integer `order_hour` from `Time_Orderd`.
3. **Geospatial & SLA Feature Engineering:**
   * Structured restaurant and delivery coordinates into GeoJSON `Point` objects (`restaurant_location`, `delivery_location`).
   * Created boolean SLA breach indicator `is_late` (`time_taken_min > 30`).

---

## Key Analytical Findings (PS-1 to PS-5)

### PS-1: Traffic Density Impact (`PS1_Traffic_Impact`)
* **Jam Traffic:** 14,143 orders | Avg Time: **31.18 min** | Late Rate (>30 min): **34.22%**
* **High Traffic:** 4,425 orders | Avg Time: **27.24 min** | Late Rate: **13.15%**
* **Medium Traffic:** 10,947 orders | Avg Time: **26.70 min** | Late Rate: **16.66%**
* **Low Traffic:** 15,477 orders | Avg Time: **21.27 min** | Late Rate: **4.21%**
* **Insight:** Severe traffic (`Jam`) adds nearly **+10 minutes** per delivery compared to `Low` traffic and drives an **8x jump** in SLA breaches.

### PS-2: City Tier & Vehicle Fleet Efficiency (`PS2_City_Vehicle_SLA`)
* **Metropolitian Tier:** Motorcycles average **28.50 min** (**23.38%** late), whereas scooters and electric scooters average **~25.5 min** (**~14%** late).
* **Urban Tier:** Fastest overall turnaround (**~21–24 min** avg).
* **Semi-Urban Tier:** Consistently high delivery times (**~47–50 min** avg) across all vehicle types, indicating long-distance coverage or sparse restaurant density.

### PS-3: Order Batching Penalty (`PS3_Batching_Penalty`)
* **0 Extra Deliveries (`batch_size: 0`):** Avg **22.88 min** | Late Rate: **10.67%**
* **1 Extra Delivery (`batch_size: 1`):** Avg **26.86 min** | Late Rate: **15.86%**
* **2 Extra Deliveries (`batch_size: 2`):** Avg **40.45 min** | Late Rate: **83.68%**
* **3 Extra Deliveries (`batch_size: 3`):** Avg **47.82 min** | Late Rate: **100.00%**
* **Insight:** Batching beyond 1 extra order creates a nonlinear collapse in SLA compliance—orders with 2+ extra stops breach the 30-minute threshold over 83% of the time.

### PS-4: Festival Rush & Rider Rating Impact (`PS4_Rider_Festival_Impact`)
* **Festival Days (`Yes`):** **100% late rate** across both high-rated (`4.5+`) and lower-rated (`<4.5`) riders, with average delivery times exceeding **42–46 minutes**.
* **Non-Festival Days (`No`):** Riders rated **`4.5+`** maintain a **10.01%** late rate, whereas riders rated **`<4.5`** suffer a **37.76%** late rate.

### PS-5: Shared Group Bottlenecks & Operational Decision (`PS5_Shared_Bottlenecks`)
* **Worst Bottleneck:** Combining **`Jam` traffic** with **`batch_size: 3`** results in **100% SLA failure**, and **`Jam` + `batch_size: 2`** causes **88.05% SLA failure**.
* **Recommended Operational Actions:**
  1. **Dynamic Batching Cap:** Automatically cap `multiple_deliveries` at **1** whenever real-time `traffic_density` hits `Jam` or `High`.
  2. **Fleet Reallocation:** Prioritize scooters and electric scooters for high-density `Metropolitian` zones where motorcycles suffer higher congestion delays.
  3. **Festival Surge Protocol:** Deploy pre-scheduled rider surge incentives on festival dates and restrict batching during peak festival hours.

---

## MongoDB Atlas Charts Dashboard

![BDMA Food Delivery Operations Dashboard - Top](docs/dashboard_overview.png)

![BDMA Food Delivery Operations Dashboard - Bottom](<docs/dashboard_overview(1).png>)

---

## Repository Structure

```text
bdma-food-delivery-analytics/
├── README.md
├── .gitignore
├── docs/
│   ├── dashboard_overview.png
│   └── dashboard_overview(1).png
└── Scripts/
    ├── 01_data_cleaning.js
    └── 02_analysis_queries.js