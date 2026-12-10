use bdma_food_delivery;

// PS-1 (Kartik Sagar - 075083): Traffic Density Impact
db.clean_orders.aggregate([
  { $match: { traffic_density: { $ne: null }, time_taken_min: { $ne: null } } },
  { $group: { _id: "$traffic_density", total_orders: { $sum: 1 }, avg_time_min: { $avg: "$time_taken_min" }, late_orders: { $sum: { $cond: ["$is_late", 1, 0] } } } },
  { $project: { traffic_density: "$_id", _id: 0, total_orders: 1, avg_time_min: { $round: ["$avg_time_min", 2] }, late_rate_pct: { $round: [{ $multiply: [{ $divide: ["$late_orders", "$total_orders"] }, 100] }, 2] } } },
  { $sort: { avg_time_min: -1 } }
]);

// PS-2 (Ashutosh Kumar Chaudhary - 075069): City Tier & Vehicle Efficiency
db.clean_orders.aggregate([
  { $match: { city: { $ne: null }, vehicle_type: { $ne: null }, time_taken_min: { $ne: null } } },
  { $group: { _id: { city: "$city", vehicle: "$vehicle_type" }, total_orders: { $sum: 1 }, avg_time_min: { $avg: "$time_taken_min" }, late_orders: { $sum: { $cond: ["$is_late", 1, 0] } } } },
  { $match: { total_orders: { $gte: 200 } } },
  { $project: { city: "$_id.city", vehicle: "$_id.vehicle", _id: 0, total_orders: 1, avg_time_min: { $round: ["$avg_time_min", 2] }, late_rate_pct: { $round: [{ $multiply: [{ $divide: ["$late_orders", "$total_orders"] }, 100] }, 2] } } },
  { $sort: { late_rate_pct: -1 } }
]);

// PS-3 (Bhanu Pratap Singh - 075071): Order Batching Penalty
db.clean_orders.aggregate([
  { $match: { multiple_deliveries: { $ne: null }, time_taken_min: { $ne: null } } },
  { $group: { _id: "$multiple_deliveries", total_orders: { $sum: 1 }, avg_time_min: { $avg: "$time_taken_min" }, late_orders: { $sum: { $cond: ["$is_late", 1, 0] } } } },
  { $project: { batch_size: "$_id", _id: 0, total_orders: 1, avg_time_min: { $round: ["$avg_time_min", 2] }, late_rate_pct: { $round: [{ $multiply: [{ $divide: ["$late_orders", "$total_orders"] }, 100] }, 2] } } },
  { $sort: { batch_size: 1 } }
]);

// PS-4 (Saatvik Pathak - 075101): Rider Ratings & Festival Surge
db.clean_orders.aggregate([
  { $match: { festival: { $ne: null }, rider_rating: { $ne: null }, time_taken_min: { $ne: null } } },
  { $project: { festival: 1, time_taken_min: 1, is_late: 1, rating_tier: { $cond: [{ $gte: ["$rider_rating", 4.5] }, "High (4.5+)", "Low (<4.5)"] } } },
  { $group: { _id: { festival: "$festival", rating_tier: "$rating_tier" }, total_orders: { $sum: 1 }, avg_time_min: { $avg: "$time_taken_min" }, late_orders: { $sum: { $cond: ["$is_late", 1, 0] } } } },
  { $project: { festival: "$_id.festival", rating_tier: "$_id.rating_tier", _id: 0, total_orders: 1, avg_time_min: { $round: ["$avg_time_min", 2] }, late_rate_pct: { $round: [{ $multiply: [{ $divide: ["$late_orders", "$total_orders"] }, 100] }, 2] } } },
  { $sort: { festival: -1, rating_tier: 1 } }
]);

// PS-5 (Shared Group Decision): Traffic x Batching Bottlenecks
db.clean_orders.aggregate([
  { $match: { traffic_density: { $ne: null }, multiple_deliveries: { $ne: null }, time_taken_min: { $ne: null } } },
  { $group: { _id: { traffic: "$traffic_density", batch_size: "$multiple_deliveries" }, total_orders: { $sum: 1 }, avg_time_min: { $avg: "$time_taken_min" }, late_orders: { $sum: { $cond: ["$is_late", 1, 0] } } } },
  { $match: { total_orders: { $gte: 200 } } },
  { $project: { traffic: "$_id.traffic", batch_size: "$_id.batch_size", _id: 0, total_orders: 1, avg_time_min: { $round: ["$avg_time_min", 2] }, late_rate_pct: { $round: [{ $multiply: [{ $divide: ["$late_orders", "$total_orders"] }, 100] }, 2] } } },
  { $sort: { late_rate_pct: -1 } },
  { $limit: 8 }
]);