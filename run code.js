use bdma_food_delivery;

db.raw_orders.aggregate([
  {
    $project: {
      order_id: { $trim: { input: { $toString: "$ID" } } },
      rider_id: { $trim: { input: { $toString: "$Delivery_person_ID" } } },
      rider_age: {
        $convert: { input: { $trim: { input: { $toString: "$Delivery_person_Age" } } }, to: "int", onError: null, onNull: null }
      },
      rider_rating: {
        $convert: { input: { $trim: { input: { $toString: "$Delivery_person_Ratings" } } }, to: "double", onError: null, onNull: null }
      },
      restaurant_location: { lat: "$Restaurant_latitude", lng: "$Restaurant_longitude" },
      delivery_location: { lat: "$Delivery_location_latitude", lng: "$Delivery_location_longitude" },
      order_date: {
        $dateFromString: { dateString: { $trim: { input: { $toString: "$Order_Date" } } }, format: "%d-%m-%Y", onError: null, onNull: null }
      },
      order_time: { $trim: { input: { $toString: "$Time_Orderd" } } },
      pickup_time: { $trim: { input: { $toString: "$Time_Order_picked" } } },
      weather: {
        $let: {
          vars: { w: { $trim: { input: { $replaceAll: { input: { $toString: "$Weatherconditions" }, find: "conditions ", replacement: "" } } } } },
          in: { $cond: [{ $eq: ["$$w", "NaN"] }, null, "$$w"] }
        }
      },
      traffic_density: {
        $let: {
          vars: { t: { $trim: { input: { $toString: "$Road_traffic_density" } } } },
          in: { $cond: [{ $eq: ["$$t", "NaN"] }, null, "$$t"] }
        }
      },
      vehicle_condition: "$Vehicle_condition",
      order_type: { $trim: { input: { $toString: "$Type_of_order" } } },
      vehicle_type: { $trim: { input: { $toString: "$Type_of_vehicle" } } },
      multiple_deliveries: {
        $convert: { input: { $trim: { input: { $toString: "$multiple_deliveries" } } }, to: "int", onError: null, onNull: null }
      },
      festival: {
        $let: {
          vars: { f: { $trim: { input: { $toString: "$Festival" } } } },
          in: { $cond: [{ $eq: ["$$f", "NaN"] }, null, "$$f"] }
        }
      },
      city: {
        $let: {
          vars: { c: { $trim: { input: { $toString: "$City" } } } },
          in: { $cond: [{ $eq: ["$$c", "NaN"] }, null, "$$c"] }
        }
      },
      time_taken_min: {
        $convert: {
          input: { $trim: { input: { $replaceAll: { input: { $toString: "$Time_taken(min)" }, find: "(min) ", replacement: "" } } } },
          to: "int", onError: null, onNull: null
        }
      }
    }
  },
  {
    $addFields: {
      is_late: { $gt: ["$time_taken_min", 35] },
      order_hour: {
        $convert: { input: { $arrayElemAt: [{ $split: ["$order_time", ":"] }, 0] }, to: "int", onError: null, onNull: null }
      }
    }
  },
  { $out: "clean_orders" }
]);